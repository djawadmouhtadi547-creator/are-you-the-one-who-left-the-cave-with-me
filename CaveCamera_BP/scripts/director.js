// The Director's Camera menu: every form, sub-menu and editor.
// Opened by using the "Director's Camera" item.

import { ActionFormData, FormCancelationReason, ModalFormData } from "@minecraft/server-ui";
import { system } from "@minecraft/server";
import {
  DEFAULT_SCENE,
  EASINGS,
  MAX_POINTS,
  MAX_SCENES,
  MAX_PERFS,
  MAX_RECORD_SECONDS,
  SHOT_TYPES,
} from "./config.js";
import { t } from "./i18n.js";
import { getState } from "./state.js";
import * as store from "./store.js";
import { forceStop, startReplayPreview, startShot, toggleRecording } from "./take.js";
import { deletePerf } from "./performer.js";
import { viewFromPoint } from "./camera_rig.js";
import { fmt, fmtDur, num } from "./util.js";

// ------------------------------------------------------------------ helpers
function langOf(player) {
  const l = store.getLang(player);
  return l === "ar" ? "ar" : "en";
}

function tr(player, key, ...args) {
  return t(langOf(player), key, ...args);
}

async function showForm(player, form) {
  for (let tries = 0; tries < 8; tries++) {
    try {
      const res = await form.show(player);
      if (res.canceled && res.cancelationReason === FormCancelationReason.UserBusy) {
        await system.waitTicks(10);
        continue;
      }
      return res;
    } catch (e) {
      await system.waitTicks(5);
    }
  }
  return { canceled: true };
}

async function notice(player, title, body) {
  const f = new ActionFormData().title(title).body(body).button(tr(player, "common.ok"));
  await showForm(player, f);
}

async function confirmAction(player, title, body, yesLabel) {
  const f = new ActionFormData()
    .title(title)
    .body(body)
    .button(yesLabel)
    .button(tr(player, "common.no"));
  const res = await showForm(player, f);
  return !res.canceled && res.selection === 0;
}

async function notifyResult(player, res) {
  if (!res || res.ok) return;
  const key = res.errorKey || "take.error";
  const args = res.args || [];
  await notice(player, tr(player, "menu.title"), tr(player, key, ...args));
}

function findById(list, id) {
  for (let i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
  return null;
}

function clampDur(v) {
  const n = num(v, 8);
  return Math.min(60, Math.max(1, Math.round(n * 2) / 2));
}

// ------------------------------------------------------------------ entry
export async function openCameraMenu(player) {
  const st = getState(player);
  if (st.menuOpen) return;
  st.menuOpen = true;
  try {
    let lang = store.getLang(player);
    if (lang !== "ar" && lang !== "en") {
      lang = await pickLanguage(player);
      if (!lang) return;
      store.setLang(player, lang);
    }
    while (true) {
      const sel = await mainMenu(player);
      if (sel < 0) break;
      if (sel === 0) await pickSceneForTake(player);
      else if (sel === 1) await scenesMenu(player);
      else if (sel === 2) await pointsMenu(player);
      else if (sel === 3) await perfsMenu(player);
      else if (sel === 4) await logMenu(player);
      else if (sel === 5) store.setLang(player, langOf(player) === "ar" ? "en" : "ar");
      else if (sel === 6) await helpMenu(player);
      else if (sel === 7) {
        const r = forceStop(player);
        if (!r.stopped) await notice(player, tr(player, "menu.title"), tr(player, "stop.none"));
      }
      if (getState(player).active) break;
    }
  } finally {
    st.menuOpen = false;
  }
}

async function pickLanguage(player) {
  const f = new ActionFormData()
    .title(t("en", "lang.picker.title"))
    .body(t("en", "lang.picker.body") + "\n§7— — —§r\n" + t("ar", "lang.picker.body"))
    .button(t("en", "lang.btn.en"))
    .button(t("en", "lang.btn.ar"));
  const res = await showForm(player, f);
  if (res.canceled || res.selection === undefined) return "";
  return res.selection === 1 ? "ar" : "en";
}

async function mainMenu(player) {
  const scenes = store.loadScenes(player);
  const points = store.loadPoints(player);
  const perfs = store.loadPerfs(player);
  const f = new ActionFormData()
    .title(tr(player, "menu.title"))
    .body(tr(player, "menu.body", scenes.length, points.length, perfs.length))
    .button(tr(player, "menu.take"))
    .button(tr(player, "menu.scenes"))
    .button(tr(player, "menu.points"))
    .button(tr(player, "menu.perfs"))
    .button(tr(player, "menu.log"))
    .button(tr(player, "menu.lang", langOf(player) === "ar" ? "English" : "العربية"))
    .button(tr(player, "menu.help"))
    .button(tr(player, "menu.stop"));
  const res = await showForm(player, f);
  if (res.canceled || res.selection === undefined) return -1;
  return res.selection;
}

// ------------------------------------------------------------------- take
async function pickSceneForTake(player) {
  const scenes = store.loadScenes(player);
  if (scenes.length === 0) {
    await notice(player, tr(player, "menu.pick.take"), tr(player, "scenes.empty"));
    return;
  }
  const f = new ActionFormData().title(tr(player, "menu.pick.take"));
  for (let i = 0; i < scenes.length; i++) {
    const s = scenes[i];
    f.button(tr(player, "scenes.entry", s.name, tr(player, "scene.type." + s.type), fmtDur(s.duration)));
  }
  f.button(tr(player, "common.back"));
  const res = await showForm(player, f);
  if (res.canceled || res.selection === undefined || res.selection >= scenes.length) return;
  const r = startShot(player, scenes[res.selection], "take");
  await notifyResult(player, r);
}

// ----------------------------------------------------------------- scenes
async function scenesMenu(player) {
  while (true) {
    const scenes = store.loadScenes(player);
    const f = new ActionFormData()
      .title(tr(player, "scenes.title"))
      .body(scenes.length ? tr(player, "scenes.body", scenes.length, MAX_SCENES) : tr(player, "scenes.empty"));
    for (let i = 0; i < scenes.length; i++) {
      const s = scenes[i];
      f.button(tr(player, "scenes.entry", s.name, tr(player, "scene.type." + s.type), fmtDur(s.duration)));
    }
    f.button(tr(player, "scenes.new"));
    f.button(tr(player, "common.back"));
    const res = await showForm(player, f);
    if (res.canceled || res.selection === undefined) return;
    const sel = res.selection;
    if (sel === scenes.length) {
      await createScene(player);
      continue;
    }
    if (sel > scenes.length) return;
    await sceneMenu(player, scenes[sel].id);
    if (getState(player).active) return;
  }
}

async function createScene(player) {
  const scenes = store.loadScenes(player);
  if (scenes.length >= MAX_SCENES) {
    await notice(player, tr(player, "scenes.title"), tr(player, "scenes.full", MAX_SCENES));
    return;
  }
  const seq = store.nextSeq(player);
  const draft = {
    id: "s" + seq,
    name: tr(player, "scene.name.default", scenes.length + 1),
    points: [],
    perfId: "",
    type: DEFAULT_SCENE.type,
    duration: DEFAULT_SCENE.duration,
    path: DEFAULT_SCENE.path,
    easing: DEFAULT_SCENE.easing,
    fov: DEFAULT_SCENE.fov,
    shake: DEFAULT_SCENE.shake,
    fadeIn: true,
    fadeOut: true,
    orbit: Object.assign({}, DEFAULT_SCENE.orbit),
    follow: Object.assign({}, DEFAULT_SCENE.follow),
  };
  const values = await sceneValuesModal(player, draft, true);
  if (!values) return;
  Object.assign(draft, values);
  scenes.push(draft);
  store.saveScenes(player, scenes);
  await notice(player, tr(player, "scenes.title"), tr(player, "scene.created", draft.name));
}

async function sceneValuesModal(player, scene, isNew) {
  const typeIdx = Math.max(0, SHOT_TYPES.indexOf(scene.type));
  const pathIdx = scene.path === "linear" ? 1 : 0;
  const easeIdx = Math.max(0, EASINGS.indexOf(scene.easing));
  const f = new ModalFormData()
    .title(tr(player, isNew ? "scene.new.title" : "scene.edit.title"))
    .textField(tr(player, "scene.name"), "", { defaultValue: String(scene.name) })
    .dropdown(
      tr(player, "scene.type"),
      SHOT_TYPES.map((k) => tr(player, "scene.type." + k)),
      { defaultValueIndex: typeIdx }
    )
    .slider(tr(player, "scene.duration"), 1, 60, { defaultValue: clampDur(scene.duration), valueStep: 0.5 })
    .dropdown(
      tr(player, "scene.path"),
      [tr(player, "scene.path.smooth"), tr(player, "scene.path.linear")],
      { defaultValueIndex: pathIdx }
    )
    .dropdown(tr(player, "scene.easing"), EASINGS, { defaultValueIndex: easeIdx })
    .slider(tr(player, "scene.fov"), 20, 120, {
      defaultValue: Math.min(120, Math.max(20, Math.round(num(scene.fov, 70)))),
      valueStep: 1,
    })
    .slider(tr(player, "scene.shake"), 0, 4, {
      defaultValue: Math.min(4, Math.max(0, Math.round(num(scene.shake, 0) * 4) / 4)),
      valueStep: 0.25,
    })
    .toggle(tr(player, "scene.fadein"), { defaultValue: scene.fadeIn !== false })
    .toggle(tr(player, "scene.fadeout"), { defaultValue: scene.fadeOut !== false });
  const res = await showForm(player, f);
  if (res.canceled || !res.formValues) return null;
  const v = res.formValues;
  const rawName = typeof v[0] === "string" ? v[0].trim() : "";
  return {
    name: (rawName.length ? rawName : String(scene.name)).slice(0, 40),
    type: SHOT_TYPES[num(v[1], 0)] || "path",
    duration: clampDur(v[2]),
    path: num(v[3], 0) === 1 ? "linear" : "smooth",
    easing: EASINGS[num(v[4], 0)] || "InOutCubic",
    fov: Math.min(120, Math.max(20, Math.round(num(v[5], 70)))),
    shake: Math.min(4, Math.max(0, num(v[6], 0))),
    fadeIn: v[7] !== false,
    fadeOut: v[8] !== false,
  };
}

async function editScene(player, sceneId) {
  const scenes = store.loadScenes(player);
  const scene = findById(scenes, sceneId);
  if (!scene) return;
  const values = await sceneValuesModal(player, scene, false);
  if (!values) return;
  Object.assign(scene, values);
  store.saveScenes(player, scenes);
  await notice(player, tr(player, "scene.edit.title"), tr(player, "scene.saved", scene.name));
}

async function sceneMenu(player, sceneId) {
  while (true) {
    const scenes = store.loadScenes(player);
    const scene = findById(scenes, sceneId);
    if (!scene) return;
    const perfs = store.loadPerfs(player);
    const perf = findById(perfs, scene.perfId);
    const f = new ActionFormData()
      .title(tr(player, "scene.title", scene.name))
      .body(
        tr(
          player,
          "scene.body",
          tr(player, "scene.type." + scene.type),
          fmtDur(scene.duration),
          tr(player, "scene.path." + (scene.path === "linear" ? "linear" : "smooth")),
          scene.easing,
          Math.round(num(scene.fov, 70)),
          fmt(num(scene.shake, 0), 2),
          scene.fadeIn ? tr(player, "common.yes") : tr(player, "common.no"),
          scene.fadeOut ? tr(player, "common.yes") : tr(player, "common.no"),
          (scene.points || []).length,
          perf ? perf.name : tr(player, "common.none")
        )
      );
    const acts = [];
    const add = (label, act) => {
      f.button(label);
      acts.push(act);
    };
    add(tr(player, "scene.take"), "take");
    add(tr(player, "scene.preview"), "preview");
    add(tr(player, "scene.edit"), "edit");
    add(tr(player, "scene.points", (scene.points || []).length), "points");
    add(tr(player, "scene.perf", perf ? perf.name : tr(player, "common.none")), "perf");
    if (scene.type === "orbit" || scene.type === "follow") add(tr(player, "scene.motion"), "motion");
    add(tr(player, "scene.delete"), "delete");
    add(tr(player, "common.back"), "back");

    const res = await showForm(player, f);
    if (res.canceled || res.selection === undefined) return;
    const act = acts[res.selection];
    if (!act || act === "back") return;
    if (act === "take" || act === "preview") {
      const r = startShot(player, scene, act);
      await notifyResult(player, r);
      if (getState(player).active) return;
    } else if (act === "edit") {
      await editScene(player, sceneId);
    } else if (act === "points") {
      await scenePointsMenu(player, sceneId);
    } else if (act === "perf") {
      await perfPicker(player, sceneId);
    } else if (act === "motion") {
      await motionEditor(player, sceneId);
    } else if (act === "delete") {
      const ok = await confirmAction(
        player,
        tr(player, "scene.delete.title"),
        tr(player, "scene.delete.body", scene.name),
        tr(player, "common.yes")
      );
      if (!ok) continue;
      const list = store.loadScenes(player);
      const idx = list.findIndex((s) => s.id === sceneId);
      if (idx >= 0) list.splice(idx, 1);
      store.saveScenes(player, list);
      await notice(player, tr(player, "scenes.title"), tr(player, "scene.deleted", scene.name));
      return;
    }
  }
}

// ------------------------------------------------------- scene points order
async function scenePointsMenu(player, sceneId) {
  while (true) {
    const scenes = store.loadScenes(player);
    const scene = findById(scenes, sceneId);
    if (!scene) return;
    const points = store.loadPoints(player);
    const selected = [];
    const ids = scene.points || [];
    for (let i = 0; i < ids.length; i++) {
      const p = findById(points, ids[i]);
      if (p) selected.push(p);
    }
    const order = selected.length
      ? selected.map((p, i) => i + 1 + ". " + p.name).join(" ← ")
      : tr(player, "sp.none");
    const f = new ActionFormData()
      .title(tr(player, "sp.title", scene.name))
      .body(tr(player, "sp.body", order));
    const acts = [];
    for (let i = 0; i < selected.length; i++) {
      f.button(tr(player, "sp.item", i + 1, selected[i].name));
      acts.push("pt:" + selected[i].id);
    }
    f.button(tr(player, "sp.add"));
    acts.push("add");
    f.button(tr(player, "common.back"));
    acts.push("back");
    const res = await showForm(player, f);
    if (res.canceled || res.selection === undefined) return;
    const act = acts[res.selection];
    if (!act || act === "back") return;
    if (act === "add") {
      const fresh = store.loadPoints(player);
      const cur = store.loadScenes(player).find((s) => s.id === sceneId);
      if (!cur) return;
      cur.points = cur.points || [];
      const unused = fresh.filter((p) => cur.points.indexOf(p.id) < 0);
      if (unused.length === 0) {
        await notice(player, tr(player, "sp.add.title"), tr(player, "sp.noUnused"));
        continue;
      }
      const pick = new ActionFormData().title(tr(player, "sp.add.title"));
      for (let i = 0; i < unused.length; i++) pick.button("📍 " + unused[i].name);
      pick.button(tr(player, "common.back"));
      const r2 = await showForm(player, pick);
      if (r2.canceled || r2.selection === undefined || r2.selection >= unused.length) continue;
      const list = store.loadScenes(player);
      const sc = findById(list, sceneId);
      sc.points = sc.points || [];
      sc.points.push(unused[r2.selection].id);
      store.saveScenes(player, list);
      continue;
    }
    if (act.indexOf("pt:") === 0) {
      const pointId = act.slice(3);
      await sceneOrderItemMenu(player, sceneId, pointId);
    }
  }
}

async function sceneOrderItemMenu(player, sceneId, pointId) {
  while (true) {
    const scenes = store.loadScenes(player);
    const scene = findById(scenes, sceneId);
    if (!scene) return;
    const points = store.loadPoints(player);
    const point = findById(points, pointId);
    if (!point) return;
    const f = new ActionFormData()
      .title(tr(player, "sp.ptitle", point.name))
      .button(tr(player, "sp.up"))
      .button(tr(player, "sp.down"))
      .button(tr(player, "sp.remove"))
      .button(tr(player, "common.back"));
    const res = await showForm(player, f);
    if (res.canceled || res.selection === undefined) return;
    const sel = res.selection;
    if (sel === 3) return;
    const list = store.loadScenes(player);
    const sc = findById(list, sceneId);
    const arr = sc.points || [];
    const i = arr.indexOf(pointId);
    if (i < 0) return;
    if (sel === 0 && i > 0) {
      arr.splice(i, 1);
      arr.splice(i - 1, 0, pointId);
      store.saveScenes(player, list);
    } else if (sel === 1 && i < arr.length - 1) {
      arr.splice(i, 1);
      arr.splice(i + 1, 0, pointId);
      store.saveScenes(player, list);
    } else if (sel === 2) {
      arr.splice(i, 1);
      store.saveScenes(player, list);
      return;
    }
  }
}

// ---------------------------------------------------------------- perf pick
async function perfPicker(player, sceneId) {
  const scenes = store.loadScenes(player);
  const scene = findById(scenes, sceneId);
  if (!scene) return;
  const perfs = store.loadPerfs(player);
  const f = new ActionFormData().title(tr(player, "scene.perfPicker.title", scene.name));
  if (perfs.length === 0) f.body(tr(player, "perfs.empty"));
  for (let i = 0; i < perfs.length; i++) f.button("🎭 " + perfs[i].name);
  f.button(tr(player, "scene.perfPicker.none"));
  f.button(tr(player, "common.back"));
  const res = await showForm(player, f);
  if (res.canceled || res.selection === undefined) return;
  const sel = res.selection;
  const list = store.loadScenes(player);
  const sc = findById(list, sceneId);
  if (!sc) return;
  if (sel < perfs.length) {
    sc.perfId = perfs[sel].id;
    store.saveScenes(player, list);
    await notice(player, tr(player, "scene.perfPicker.title", sc.name), tr(player, "scene.perfPicked"));
  } else if (sel === perfs.length) {
    sc.perfId = "";
    store.saveScenes(player, list);
  }
}

// ------------------------------------------------------------ motion editor
async function motionEditor(player, sceneId) {
  const scenes = store.loadScenes(player);
  const scene = findById(scenes, sceneId);
  if (!scene) return;
  if (scene.type === "orbit") {
    const o = scene.orbit || {};
    const f = new ModalFormData()
      .title(tr(player, "motion.orbit.title"))
      .slider(tr(player, "motion.orbit.radius"), 1, 32, {
        defaultValue: Math.min(32, Math.max(1, Math.round(num(o.radius, 6) * 2) / 2)),
        valueStep: 0.5,
      })
      .slider(tr(player, "motion.orbit.height"), -8, 32, {
        defaultValue: Math.min(32, Math.max(-8, Math.round(num(o.height, 1.5) * 2) / 2)),
        valueStep: 0.5,
      })
      .slider(tr(player, "motion.orbit.turns"), 0.25, 8, {
        defaultValue: Math.min(8, Math.max(0.25, Math.round(num(o.turns, 1) * 4) / 4)),
        valueStep: 0.25,
      })
      .slider(tr(player, "motion.orbit.start"), 0, 355, {
        defaultValue: Math.min(355, Math.max(0, Math.round(num(o.startAngle, 0) / 5) * 5)),
        valueStep: 5,
      });
    const res = await showForm(player, f);
    if (res.canceled || !res.formValues) return;
    const v = res.formValues;
    const list = store.loadScenes(player);
    const sc = findById(list, sceneId);
    sc.orbit = {
      radius: num(v[0], 6),
      height: num(v[1], 1.5),
      turns: num(v[2], 1),
      startAngle: num(v[3], 0),
    };
    store.saveScenes(player, list);
    await notice(player, tr(player, "motion.orbit.title"), tr(player, "motion.saved"));
    return;
  }
  if (scene.type === "follow") {
    const fo = scene.follow || {};
    const f = new ModalFormData()
      .title(tr(player, "motion.follow.title"))
      .slider(tr(player, "motion.follow.distance"), 1, 32, {
        defaultValue: Math.min(32, Math.max(1, Math.round(num(fo.distance, 5) * 2) / 2)),
        valueStep: 0.5,
      })
      .slider(tr(player, "motion.follow.height"), -8, 32, {
        defaultValue: Math.min(32, Math.max(-8, Math.round(num(fo.height, 2.2) * 2) / 2)),
        valueStep: 0.5,
      })
      .slider(tr(player, "motion.follow.side"), -16, 16, {
        defaultValue: Math.min(16, Math.max(-16, Math.round(num(fo.side, 0) * 2) / 2)),
        valueStep: 0.5,
      });
    const res = await showForm(player, f);
    if (res.canceled || !res.formValues) return;
    const v = res.formValues;
    const list = store.loadScenes(player);
    const sc = findById(list, sceneId);
    sc.follow = {
      distance: num(v[0], 5),
      height: num(v[1], 2.2),
      side: num(v[2], 0),
    };
    store.saveScenes(player, list);
    await notice(player, tr(player, "motion.follow.title"), tr(player, "motion.saved"));
  }
}

// ----------------------------------------------------------------- points
async function pointsMenu(player) {
  while (true) {
    const points = store.loadPoints(player);
    const f = new ActionFormData()
      .title(tr(player, "points.title"))
      .body(points.length ? tr(player, "points.body", points.length, MAX_POINTS) : tr(player, "points.empty"));
    const acts = [];
    for (let i = 0; i < points.length; i++) {
      const p = points[i];
      f.button(tr(player, "points.entry", p.name, fmt(p.pos[0], 1), fmt(p.pos[1], 1), fmt(p.pos[2], 1)));
      acts.push("p:" + p.id);
    }
    f.button(tr(player, "points.add"));
    acts.push("add");
    f.button(tr(player, "common.back"));
    acts.push("back");
    const res = await showForm(player, f);
    if (res.canceled || res.selection === undefined) return;
    const act = acts[res.selection];
    if (!act || act === "back") return;
    if (act === "add") {
      await addPointHere(player);
    } else if (act.indexOf("p:") === 0) {
      await pointMenu(player, act.slice(2));
    }
  }
}

async function addPointHere(player) {
  const points = store.loadPoints(player);
  if (points.length >= MAX_POINTS) {
    await notice(player, tr(player, "points.title"), tr(player, "points.full", MAX_POINTS));
    return;
  }
  let head;
  let rot;
  try {
    head = player.getHeadLocation();
    rot = player.getRotation();
  } catch (e) {
    return;
  }
  const seq = store.nextSeq(player);
  const p = {
    id: "p" + seq,
    name: "P" + seq,
    pos: [head.x, head.y, head.z],
    rot: [rot.x, rot.y],
  };
  points.push(p);
  store.savePoints(player, points);
  await notice(player, tr(player, "points.title"), tr(player, "points.added", p.name));
}

async function pointMenu(player, pointId) {
  while (true) {
    const points = store.loadPoints(player);
    const p = findById(points, pointId);
    if (!p) {
      await notice(player, tr(player, "points.title"), tr(player, "point.notfound"));
      return;
    }
    const f = new ActionFormData()
      .title(tr(player, "point.title", p.name))
      .body(
        tr(
          player,
          "point.body",
          fmt(p.pos[0], 2),
          fmt(p.pos[1], 2),
          fmt(p.pos[2], 2),
          fmt(p.rot[0], 1),
          fmt(p.rot[1], 1)
        )
      );
    const acts = ["view", "rename", "redefine", "coords", "delete", "back"];
    f.button(tr(player, "point.view"));
    f.button(tr(player, "point.rename"));
    f.button(tr(player, "point.redefine"));
    f.button(tr(player, "point.coords"));
    f.button(tr(player, "point.delete"));
    f.button(tr(player, "common.back"));
    const res = await showForm(player, f);
    if (res.canceled || res.selection === undefined) return;
    const act = acts[res.selection];
    if (!act || act === "back") return;
    if (act === "view") {
      const st = getState(player);
      if (st.viewTimer !== undefined) {
        try {
          system.clearRun(st.viewTimer);
        } catch (e) {}
      }
      viewFromPoint(player, p);
      await notice(player, tr(player, "point.title", p.name), tr(player, "point.viewing", p.name));
      st.viewTimer = system.runTimeout(() => {
        const st2 = getState(player);
        st2.viewTimer = undefined;
        if (!st2.active) {
          try {
            player.camera.clear();
          } catch (e) {}
        }
      }, 60);
    } else if (act === "rename") {
      const fm = new ModalFormData()
        .title(tr(player, "point.rename"))
        .textField(tr(player, "point.name"), "", { defaultValue: String(p.name) });
      const r = await showForm(player, fm);
      if (r.canceled || !r.formValues) continue;
      const nm = typeof r.formValues[0] === "string" ? r.formValues[0].trim() : "";
      if (!nm.length) continue;
      const list = store.loadPoints(player);
      const pp = findById(list, pointId);
      if (pp) pp.name = nm.slice(0, 24);
      store.savePoints(player, list);
      await notice(player, tr(player, "point.title", nm), tr(player, "point.renamed"));
    } else if (act === "redefine") {
      let head;
      let rot;
      try {
        head = player.getHeadLocation();
        rot = player.getRotation();
      } catch (e) {
        return;
      }
      const list = store.loadPoints(player);
      const pp = findById(list, pointId);
      if (!pp) continue;
      pp.pos = [head.x, head.y, head.z];
      pp.rot = [rot.x, rot.y];
      store.savePoints(player, list);
      await notice(player, tr(player, "point.title", pp.name), tr(player, "point.redefined", pp.name));
    } else if (act === "coords") {
      const fm = new ModalFormData()
        .title(tr(player, "point.coords"))
        .textField(tr(player, "point.x"), "", { defaultValue: fmt(p.pos[0], 2) })
        .textField(tr(player, "point.y"), "", { defaultValue: fmt(p.pos[1], 2) })
        .textField(tr(player, "point.z"), "", { defaultValue: fmt(p.pos[2], 2) })
        .textField(tr(player, "point.pitch"), "", { defaultValue: fmt(p.rot[0], 1) })
        .textField(tr(player, "point.yaw"), "", { defaultValue: fmt(p.rot[1], 1) });
      const r = await showForm(player, fm);
      if (r.canceled || !r.formValues) continue;
      const v = r.formValues;
      const nx = Number(v[0]);
      const ny = Number(v[1]);
      const nz = Number(v[2]);
      const np = Number(v[3]);
      const nyaw = Number(v[4]);
      if (![nx, ny, nz, np, nyaw].every((q) => typeof q === "number" && isFinite(q))) {
        await notice(player, tr(player, "point.coords"), tr(player, "point.bad"));
        continue;
      }
      const list = store.loadPoints(player);
      const pp = findById(list, pointId);
      if (!pp) continue;
      pp.pos = [nx, ny, nz];
      pp.rot = [np, nyaw];
      store.savePoints(player, list);
      await notice(player, tr(player, "point.title", pp.name), tr(player, "point.saved", pp.name));
    } else if (act === "delete") {
      const ok = await confirmAction(
        player,
        tr(player, "point.delete.title"),
        tr(player, "point.delete.body", p.name),
        tr(player, "common.yes")
      );
      if (!ok) continue;
      const list = store.loadPoints(player).filter((q) => q.id !== pointId);
      store.savePoints(player, list);
      const scenes = store.loadScenes(player);
      for (let i = 0; i < scenes.length; i++) {
        const arr = scenes[i].points || [];
        const k = arr.indexOf(pointId);
        if (k >= 0) arr.splice(k, 1);
      }
      store.saveScenes(player, scenes);
      await notice(player, tr(player, "points.title"), tr(player, "point.deleted", p.name));
      return;
    }
  }
}

// ------------------------------------------------------------ performances
async function perfsMenu(player) {
  while (true) {
    const perfs = store.loadPerfs(player);
    const f = new ActionFormData()
      .title(tr(player, "perfs.title"))
      .body(
        perfs.length
          ? tr(player, "perfs.body", perfs.length, MAX_PERFS, MAX_RECORD_SECONDS)
          : tr(player, "perfs.empty")
      );
    const acts = [];
    for (let i = 0; i < perfs.length; i++) {
      f.button(tr(player, "perfs.entry", perfs[i].name, fmtDur(perfs[i].seconds)));
      acts.push("p:" + perfs[i].id);
    }
    f.button(tr(player, "perfs.record"));
    acts.push("record");
    f.button(tr(player, "common.back"));
    acts.push("back");
    const res = await showForm(player, f);
    if (res.canceled || res.selection === undefined) return;
    const act = acts[res.selection];
    if (!act || act === "back") return;
    if (act === "record") {
      const r = toggleRecording(player);
      await notifyResult(player, r);
      if (getState(player).active) return;
    } else if (act.indexOf("p:") === 0) {
      await perfMenu(player, act.slice(2));
    }
  }
}

async function perfMenu(player, perfId) {
  while (true) {
    const perfs = store.loadPerfs(player);
    const perf = findById(perfs, perfId);
    if (!perf) {
      await notice(player, tr(player, "perfs.title"), tr(player, "perf.notfound"));
      return;
    }
    const f = new ActionFormData()
      .title(tr(player, "perf.title", perf.name))
      .body(tr(player, "perf.info.body", perf.frames, fmtDur(perf.seconds), perf.chunks, perf.chars, MAX_RECORD_SECONDS));
    const acts = ["replay", "rename", "info", "delete", "back"];
    f.button(tr(player, "perf.replay"));
    f.button(tr(player, "perf.rename"));
    f.button(tr(player, "perf.info"));
    f.button(tr(player, "perf.delete"));
    f.button(tr(player, "common.back"));
    const res = await showForm(player, f);
    if (res.canceled || res.selection === undefined) return;
    const act = acts[res.selection];
    if (!act || act === "back") return;
    if (act === "replay") {
      const r = startReplayPreview(player, perf);
      await notifyResult(player, r);
      if (getState(player).active) return;
    } else if (act === "rename") {
      const fm = new ModalFormData()
        .title(tr(player, "perf.rename"))
        .textField(tr(player, "perf.name"), "", { defaultValue: String(perf.name) });
      const r = await showForm(player, fm);
      if (r.canceled || !r.formValues) continue;
      const nm = typeof r.formValues[0] === "string" ? r.formValues[0].trim() : "";
      if (!nm.length) continue;
      const list = store.loadPerfs(player);
      const pp = findById(list, perfId);
      if (pp) pp.name = nm.slice(0, 40);
      store.savePerfs(player, list);
      await notice(player, tr(player, "perf.title", nm), tr(player, "perf.renamed"));
    } else if (act === "info") {
      await notice(
        player,
        tr(player, "perf.info.title", perf.name),
        tr(player, "perf.info.body", perf.frames, fmtDur(perf.seconds), perf.chunks, perf.chars, MAX_RECORD_SECONDS)
      );
    } else if (act === "delete") {
      const ok = await confirmAction(
        player,
        tr(player, "perf.delete.title"),
        tr(player, "perf.delete.body", perf.name),
        tr(player, "common.yes")
      );
      if (!ok) continue;
      deletePerf(player, perfId);
      await notice(player, tr(player, "perfs.title"), tr(player, "perf.deleted", perf.name));
      return;
    }
  }
}

// ---------------------------------------------------------------- take log
async function logMenu(player) {
  while (true) {
    const log = store.loadLog(player);
    const f = new ActionFormData().title(tr(player, "log.title"));
    if (log.length === 0) {
      f.body(tr(player, "log.empty"));
      f.button(tr(player, "common.back"));
      const res = await showForm(player, f);
      if (res.canceled || res.selection === undefined) return;
      return;
    }
    f.body(tr(player, "log.body", log.length));
    for (let i = log.length - 1; i >= 0; i--) {
      const e = log[i];
      f.label(tr(player, "log.entry", e.n, e.name, fmtDur(e.dur)));
    }
    f.button(tr(player, "log.clear"));
    f.button(tr(player, "common.back"));
    const res = await showForm(player, f);
    if (res.canceled || res.selection === undefined) return;
    if (res.selection === 0) {
      store.clearLog(player);
      await notice(player, tr(player, "log.title"), tr(player, "log.cleared"));
      continue;
    }
    return;
  }
}

// -------------------------------------------------------------------- help
async function helpMenu(player) {
  const f = new ActionFormData().title(tr(player, "help.title")).body(tr(player, "help.body")).button(tr(player, "common.ok"));
  await showForm(player, f);
}
