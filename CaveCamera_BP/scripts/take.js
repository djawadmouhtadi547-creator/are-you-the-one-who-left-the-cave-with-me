// Take / preview / replay orchestration: countdown, HUD hiding, running the
// camera shot and the shadow replay on the same tick, and restoring everything
// at the end, on cancel, on death, on leaving or when the script reloads.

import { HudElement, system } from "@minecraft/server";
import { COUNTDOWN_TICKS } from "./config.js";
import { t } from "./i18n.js";
import { dropState, getState, peekState } from "./state.js";
import * as store from "./store.js";
import { Shot, buildShotSpec } from "./camera_rig.js";
import {
  decodeFrames,
  makeReplay,
  resetReplay,
  startRecording,
  stepReplay,
  stopRecording,
} from "./performer.js";
import { ensureShadowAt, idleShadow, shadowPos } from "./shadow.js";
import { applyInvisibility, freezeAt, restorePlayer, sendChat } from "./playerctl.js";
import { fmtDur, isPlayerValid } from "./util.js";

function cloneScene(scene) {
  return JSON.parse(JSON.stringify(scene));
}

// ----------------------------------------------------------------- take
export function startShot(player, scene, mode) {
  const st = getState(player);
  if (st.active) return { ok: false, errorKey: "take.busy" };
  let points = [];
  try {
    points = store.loadPoints(player);
  } catch (e) {
    points = [];
  }
  let frames = null;
  if (scene.perfId) {
    const perfs = store.loadPerfs(player);
    let perf = null;
    for (let i = 0; i < perfs.length; i++) {
      if (perfs[i].id === scene.perfId) {
        perf = perfs[i];
        break;
      }
    }
    if (perf) {
      const text = store.loadPerfText(player, perf.id);
      const dec = decodeFrames(text);
      if (dec.length > 0) frames = dec;
    }
  }
  let loc;
  let rot;
  try {
    loc = player.location;
    rot = player.getRotation();
  } catch (e) {
    return { ok: false, errorKey: "take.error" };
  }
  const startFrame = frames ? frames[0] : { x: loc.x, y: loc.y, z: loc.z, yaw: rot.y, pitch: rot.x, flags: 0 };
  const shadow = ensureShadowAt(player, startFrame);
  if (!shadow) return { ok: false, errorKey: "take.error" };

  const a = {
    mode,
    kind: "shot",
    phase: mode === "take" ? "count" : "play",
    tick: 0,
    shownN: 0,
    frames,
    replay: null,
    targetFrame: null,
    shadow,
    freeze: { x: loc.x, y: loc.y, z: loc.z },
    shot: null,
    runId: undefined,
    scene: cloneScene(scene),
  };
  a.target = () => {
    if (a.targetFrame) return a.targetFrame;
    const sp = shadowPos(a.shadow);
    return sp || startFrame;
  };
  const spec = buildShotSpec(player, a.scene, points, a.target, frames);
  if (spec.error) {
    idleShadow(shadow);
    return { ok: false, errorKey: spec.error };
  }
  a.shot = new Shot(player, spec, a.target);
  if (frames && frames.length > 0) {
    a.replay = makeReplay(shadow, frames);
    resetReplay(a.replay);
  }

  applyInvisibility(player);
  store.markBusy(player, true);
  try {
    player.onScreenDisplay.hideAllExcept([HudElement.TouchControls]);
  } catch (e) {}
  try {
    player.onScreenDisplay.setActionBar("");
  } catch (e) {}
  st.active = a;
  if (mode === "take") {
    // Shown only on the countdown title, never as chat, so nothing is on
    // screen once the take itself starts.
    a.subtitle = t(
      store.getLang(player) || "en",
      "take.subtitle",
      a.scene.name,
      fmtDur(a.scene.duration)
    );
  }
  a.runId = system.runInterval(() => shotTick(player), 1);
  return { ok: true };
}

function shotTick(player) {
  const st = getState(player);
  const a = st.active;
  if (!a || a.kind !== "shot") return;
  if (!isPlayerValid(player)) {
    abortQuietly(player);
    return;
  }
  if (a.phase === "count") {
    freezeAt(player, a.freeze);
    const n = a.tick < 20 ? 3 : a.tick < 40 ? 2 : a.tick < 60 ? 1 : 0;
    if (n > 0 && n !== a.shownN) {
      a.shownN = n;
      try {
        player.onScreenDisplay.setTitle("§f§l" + n, {
          fadeInDuration: 0,
          stayDuration: 15,
          fadeOutDuration: 5,
          subtitle: "§7" + (a.subtitle || ""),
        });
      } catch (e) {}
    }
    a.tick++;
    if (a.tick < COUNTDOWN_TICKS) return;
    // countdown finished: clear the title and immediately start shot + replay
    a.phase = "play";
    a.tick = 0;
    try {
      player.onScreenDisplay.setTitle("");
    } catch (e) {}
  }

  freezeAt(player, a.freeze);

  // The shadow replay and the camera shot advance in this same tick.
  if (a.replay && !a.replay.done) {
    const f = stepReplay(a.replay);
    if (f) a.targetFrame = f;
  }
  const done = a.shot.step();
  if (done) finishShot(player, "end");
}

export function finishShot(player, reason) {
  const st = getState(player);
  const a = st.active;
  if (!a || a.kind !== "shot") return;
  if (a.runId !== undefined) {
    try {
      system.clearRun(a.runId);
    } catch (e) {}
  }
  try {
    a.shot.end();
  } catch (e) {}
  st.active = null;
  restorePlayer(player);
  idleShadow(a.shadow);
  const lang = store.getLang(player) || "en";
  if (a.mode === "take") {
    if (reason === "end") {
      const n = store.bumpTake(player);
      store.pushLog(player, { n, name: a.scene.name, dur: a.scene.duration });
      sendChat(player, t(lang, "take.done", n, a.scene.name, fmtDur(a.scene.duration)));
    } else if (reason !== "left") {
      sendChat(player, t(lang, "take.canceled"));
    }
  } else if (a.mode === "preview") {
    if (reason === "end") sendChat(player, t(lang, "take.previewDone"));
    else if (reason !== "left") sendChat(player, t(lang, "take.previewCanceled"));
  }
}

/** Drops the running operation without touching the player (they left). */
function abortQuietly(player) {
  const st = getState(player);
  const a = st.active;
  if (!a) return;
  if (a.runId !== undefined) {
    try {
      system.clearRun(a.runId);
    } catch (e) {}
  }
  st.active = null;
}

// ------------------------------------------------------------ record toggle
export function toggleRecording(player) {
  const st = getState(player);
  if (st.active && st.active.mode === "record") {
    stopRecording(player, "user");
    return { ok: true, stopped: true };
  }
  if (st.active) return { ok: false, errorKey: "rec.busy" };
  return startRecording(player);
}

// ----------------------------------------------------------- replay preview
export function startReplayPreview(player, perf) {
  const st = getState(player);
  if (st.active) return { ok: false, errorKey: "rec.busy" };
  const text = store.loadPerfText(player, perf.id);
  const frames = decodeFrames(text);
  if (!frames.length) return { ok: false, errorKey: "perf.notfound" };
  const shadow = ensureShadowAt(player, frames[0]);
  if (!shadow) return { ok: false, errorKey: "take.error" };
  const a = {
    mode: "replay",
    kind: "replay",
    frames,
    replay: makeReplay(shadow, frames),
    shadow,
    runId: undefined,
  };
  st.active = a;
  sendChat(player, t(store.getLang(player) || "en", "perf.replaying", perf.name));
  a.runId = system.runInterval(() => {
    const s = getState(player);
    const act = s.active;
    if (!act || act.kind !== "replay") return;
    if (!isPlayerValid(player)) {
      if (act.runId !== undefined) {
        try {
          system.clearRun(act.runId);
        } catch (e) {}
      }
      s.active = null;
      return;
    }
    if (act.replay.done) {
      if (act.runId !== undefined) {
        try {
          system.clearRun(act.runId);
        } catch (e) {}
      }
      s.active = null;
      idleShadow(act.shadow);
      sendChat(player, t(store.getLang(player) || "en", "perf.replayDone"));
      return;
    }
    stepReplay(act.replay);
  }, 1);
  return { ok: true };
}

// ---------------------------------------------------------------- stopping
export function forceStop(player) {
  const st = getState(player);
  const a = st.active;
  if (!a) return { stopped: false };
  if (a.kind === "shot") {
    finishShot(player, "cancel");
    return { stopped: true };
  }
  if (a.mode === "record") {
    stopRecording(player, "user");
    return { stopped: true };
  }
  if (a.kind === "replay") {
    if (a.runId !== undefined) {
      try {
        system.clearRun(a.runId);
      } catch (e) {}
    }
    st.active = null;
    idleShadow(a.shadow);
    return { stopped: true };
  }
  if (a.runId !== undefined) {
    try {
      system.clearRun(a.runId);
    } catch (e) {}
  }
  st.active = null;
  return { stopped: true };
}

// --------------------------------------------------------- external events
export function onPlayerSneakButton(player) {
  const st = getState(player);
  const a = st.active;
  if (!a || a.kind !== "shot") return;
  finishShot(player, "cancel");
}

export function onPlayerDied(player) {
  const st = getState(player);
  const a = st.active;
  if (!a) return;
  if (a.kind === "shot") finishShot(player, "death");
  else if (a.mode === "record") stopRecording(player, "death");
  else if (a.kind === "replay") forceStop(player);
}

export function onPlayerLeft(playerId) {
  const st = peekState(playerId);
  if (!st) return;
  const a = st.active;
  if (a && a.runId !== undefined) {
    try {
      system.clearRun(a.runId);
    } catch (e) {}
  }
  st.active = null;
  if (st.viewTimer !== undefined) {
    try {
      system.clearRun(st.viewTimer);
    } catch (e) {}
  }
  dropState(playerId);
}

/** Cleans up whatever a crashed/reloaded script left behind on a player. */
export function cleanupPlayer(player) {
  const st = getState(player);
  if (st.active) {
    if (st.active.runId !== undefined) {
      try {
        system.clearRun(st.active.runId);
      } catch (e) {}
    }
    st.active = null;
  }
  const dirty = store.isBusyMarked(player) || store.wasInvisMarked(player);
  if (dirty) {
    restorePlayer(player);
    return true;
  }
  return false;
}
