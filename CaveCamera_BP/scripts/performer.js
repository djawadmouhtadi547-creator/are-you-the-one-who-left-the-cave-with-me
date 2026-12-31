// Shadow performance recording + replay.
// One frame is sampled every tick: position, rotation and a small flag mask.
// Frames are delta-encoded into an ASCII string, then split into chunks that
// are stored in the player's dynamic properties (one property per chunk).

import { system } from "@minecraft/server";
import { MAX_RECORD_FRAMES, MAX_RECORD_SECONDS, MAX_PERFS, TPS } from "./config.js";
import { t } from "./i18n.js";
import { getState } from "./state.js";
import * as store from "./store.js";
import { ensureShadowAt, idleShadow, setShadowPose } from "./shadow.js";
import { applyInvisibility, restorePlayer, sendChat } from "./playerctl.js";
import { isPlayerValid } from "./util.js";

export const FL_SNEAK = 1;
export const FL_SWING = 2;
export const FL_AIR = 4;
export const FL_SPRINT = 8;

// ---------------------------------------------------------------- encoding
// Frame 0 is absolute:   x,y,z,yaw,pitch,flags   (x/y/z *100, yaw/pitch *10)
// Every next frame is a delta against the previous one in the same units.
export function encodeFrames(frames) {
  const parts = [];
  let px = 0;
  let py = 0;
  let pz = 0;
  let pyaw = 0;
  let ppitch = 0;
  for (let i = 0; i < frames.length; i++) {
    const f = frames[i];
    const X = Math.round(f.x * 100);
    const Y = Math.round(f.y * 100);
    const Z = Math.round(f.z * 100);
    const YAW = Math.round(f.yaw * 10);
    const PITCH = Math.round(f.pitch * 10);
    const flags = f.flags | 0;
    if (i === 0) parts.push(X + "," + Y + "," + Z + "," + YAW + "," + PITCH + "," + flags);
    else parts.push(X - px + "," + Y - py + "," + Z - pz + "," + YAW - pyaw + "," + PITCH - ppitch + "," + flags);
    px = X;
    py = Y;
    pz = Z;
    pyaw = YAW;
    ppitch = PITCH;
  }
  return parts.join(";");
}

export function decodeFrames(text) {
  const out = [];
  if (typeof text !== "string" || text.length === 0) return out;
  const parts = text.split(";");
  let px = 0;
  let py = 0;
  let pz = 0;
  let pyaw = 0;
  let ppitch = 0;
  for (let i = 0; i < parts.length; i++) {
    const c = parts[i].split(",");
    if (c.length < 6) continue;
    const dx = Number(c[0]);
    const dy = Number(c[1]);
    const dz = Number(c[2]);
    const dyaw = Number(c[3]);
    const dpitch = Number(c[4]);
    if (!isFinite(dx) || !isFinite(dy) || !isFinite(dz) || !isFinite(dyaw) || !isFinite(dpitch)) continue;
    const X = (i === 0 ? 0 : px) + dx;
    const Y = (i === 0 ? 0 : py) + dy;
    const Z = (i === 0 ? 0 : pz) + dz;
    const YAW = (i === 0 ? 0 : pyaw) + dyaw;
    const PITCH = (i === 0 ? 0 : ppitch) + dpitch;
    out.push({
      x: X / 100,
      y: Y / 100,
      z: Z / 100,
      yaw: YAW / 10,
      pitch: PITCH / 10,
      flags: Number(c[5]) | 0,
    });
    px = X;
    py = Y;
    pz = Z;
    pyaw = YAW;
    ppitch = PITCH;
  }
  return out;
}

// ------------------------------------------------------------------ puppet
/** Drives the shadow entity from recorded frames (live mirror + replay). */
export class ShadowPuppet {
  constructor(shadow) {
    this.shadow = shadow;
    this.prev = null;
    this.moving = 0;
    this.swingTicks = 0;
  }

  apply(f) {
    let speed = 0;
    if (this.prev) {
      const dx = f.x - this.prev.x;
      const dz = f.z - this.prev.z;
      speed = Math.sqrt(dx * dx + dz * dz) / 0.22;
    }
    const target = speed > 1 ? 1 : speed;
    this.moving = this.moving * 0.45 + target * 0.55;
    if ((f.flags & FL_SWING) !== 0) this.swingTicks = 6;
    else if (this.swingTicks > 0) this.swingTicks--;
    const air = (f.flags & FL_AIR) !== 0;
    const sneak = (f.flags & FL_SNEAK) !== 0;
    setShadowPose(this.shadow, {
      x: f.x,
      y: f.y,
      z: f.z,
      yaw: f.yaw,
      pitch: f.pitch,
      moving: air ? this.moving * 0.25 : this.moving,
      sneak: sneak ? 1 : 0,
      air: air ? 1 : 0,
      swing: this.swingTicks / 6,
    });
    this.prev = f;
  }
}

// --------------------------------------------------------------- recording
export function startRecording(player) {
  const st = getState(player);
  if (st.active) return { ok: false, errorKey: "rec.busy" };
  const perfs = store.loadPerfs(player);
  if (perfs.length >= MAX_PERFS) return { ok: false, errorKey: "perfs.full", args: [MAX_PERFS] };
  let loc;
  let rot;
  try {
    loc = player.location;
    rot = player.getRotation();
  } catch (e) {
    return { ok: false, errorKey: "rec.cannot" };
  }
  const frame0 = { x: loc.x, y: loc.y, z: loc.z, yaw: rot.y, pitch: rot.x, flags: 0 };
  const sh = ensureShadowAt(player, frame0);
  if (!sh) return { ok: false, errorKey: "rec.cannot" };
  applyInvisibility(player);
  store.markBusy(player, true);
  const puppet = new ShadowPuppet(sh);
  puppet.apply(frame0);
  st.swingTicks = 0;
  const a = {
    mode: "record",
    kind: "record",
    frames: [],
    puppet,
    shadow: sh,
    runId: undefined,
    lastDimId: undefined,
  };
  st.active = a;
  a.runId = system.runInterval(() => recordingTick(player), 1);
  sendChat(player, t(store.getLang(player) || "en", "rec.started"));
  return { ok: true };
}

export function recordingTick(player) {
  const st = getState(player);
  const a = st.active;
  if (!a || a.mode !== "record") return;
  if (!isPlayerValid(player)) {
    stopRecording(player, "left");
    return;
  }
  let loc;
  let rot;
  try {
    loc = player.location;
    rot = player.getRotation();
  } catch (e) {
    stopRecording(player, "left");
    return;
  }
  try {
    const dimId = player.dimension.id;
    if (a.lastDimId === undefined) a.lastDimId = dimId;
    else if (a.lastDimId !== dimId) {
      a.lastDimId = dimId;
      const moved = ensureShadowAt(player, { x: loc.x, y: loc.y, z: loc.z, yaw: rot.y, pitch: rot.x });
      if (moved) {
        a.shadow = moved;
        a.puppet = new ShadowPuppet(moved);
      }
    }
  } catch (e) {}
  let flags = 0;
  try {
    if (player.isSneaking) flags |= FL_SNEAK;
  } catch (e) {}
  try {
    if (player.isOnGround === false) flags |= FL_AIR;
  } catch (e) {}
  try {
    if (player.isSprinting) flags |= FL_SPRINT;
  } catch (e) {}
  if (st.swingTicks > 0) {
    flags |= FL_SWING;
    st.swingTicks--;
  }
  const frame = { x: loc.x, y: loc.y, z: loc.z, yaw: rot.y, pitch: rot.x, flags };
  a.frames.push(frame);
  a.puppet.apply(frame);
  if (a.frames.length >= MAX_RECORD_FRAMES) stopRecording(player, "max");
}

export function stopRecording(player, reason) {
  const st = getState(player);
  const a = st.active;
  if (!a || a.mode !== "record") return;
  if (a.runId !== undefined) {
    try {
      system.clearRun(a.runId);
    } catch (e) {}
  }
  st.active = null;
  restorePlayer(player);
  idleShadow(a.shadow);
  const meta = savePerformance(player, a.frames);
  const lang = store.getLang(player) || "en";
  if (reason === "max") sendChat(player, t(lang, "rec.max", MAX_RECORD_SECONDS, meta.name));
  else sendChat(player, t(lang, "rec.stopped", meta.name, meta.seconds.toFixed(1), meta.frames));
  return meta;
}

/** Stores frames on the player and returns the performance meta entry. */
export function savePerformance(player, frames) {
  const text = encodeFrames(frames);
  const seq = store.nextSeq(player);
  const id = "pf" + seq;
  const chunks = store.savePerfText(player, id, text);
  const lang = store.getLang(player) || "en";
  const meta = {
    id,
    name: t(lang, "perf.default", seq),
    frames: frames.length,
    seconds: Math.round((frames.length / TPS) * 10) / 10,
    chunks,
    chars: text.length,
  };
  const perfs = store.loadPerfs(player);
  perfs.push(meta);
  store.savePerfs(player, perfs);
  return meta;
}

export function deletePerf(player, perfId) {
  store.deletePerfStorage(player, perfId);
  const perfs = store.loadPerfs(player).filter((p) => p.id !== perfId);
  store.savePerfs(player, perfs);
  // detach from scenes
  const scenes = store.loadScenes(player);
  let touched = false;
  for (let i = 0; i < scenes.length; i++) {
    if (scenes[i].perfId === perfId) {
      scenes[i].perfId = "";
      touched = true;
    }
  }
  if (touched) store.saveScenes(player, scenes);
}

// ------------------------------------------------------------------ replay
/**
 * Plays a performance on the shadow without a camera (used by
 * "Replay on the shadow" and by take/preview, which call `stepReplay` from
 * their own master tick loop).
 */
export function makeReplay(shadow, frames) {
  return { shadow, frames, index: 0, puppet: new ShadowPuppet(shadow), done: false };
}

export function resetReplay(replay) {
  replay.index = 0;
  replay.done = false;
  replay.puppet = new ShadowPuppet(replay.shadow);
}

/** Applies the next frame; returns the frame that was applied (or null). */
export function stepReplay(replay) {
  if (!replay.frames || replay.frames.length === 0) return null;
  if (replay.index >= replay.frames.length) {
    replay.done = true;
    return null;
  }
  const f = replay.frames[replay.index];
  replay.puppet.apply(f);
  replay.index++;
  if (replay.index >= replay.frames.length) replay.done = true;
  return f;
}

export function currentReplayFrame(replay) {
  if (!replay.frames || replay.frames.length === 0) return null;
  const i = replay.index < replay.frames.length ? replay.index : replay.frames.length - 1;
  return replay.frames[i];
}
