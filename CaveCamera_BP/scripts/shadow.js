// The black "shadow" entity: spawning, posing and clean-up.
// Every visual state is pushed into client-synced entity properties that the
// resource-pack animation reads with query.property('cave:...').

import { world } from "@minecraft/server";
import { ENTITY_SHADOW, TAG_SHADOW } from "./config.js";
import { markShadowOwner, getShadowOwner } from "./store.js";
import { clamp, isPlayerValid } from "./util.js";

function dims() {
  const out = [];
  const names = ["overworld", "nether", "the_end"];
  for (let i = 0; i < names.length; i++) {
    try {
      out.push(world.getDimension(names[i]));
    } catch (e) {}
  }
  return out;
}

export function listShadows() {
  const out = [];
  const ds = dims();
  for (let i = 0; i < ds.length; i++) {
    try {
      const list = ds[i].getEntities({ type: ENTITY_SHADOW });
      for (let k = 0; k < list.length; k++) out.push(list[k]);
    } catch (e) {}
  }
  return out;
}

export function findShadow(player) {
  if (!isPlayerValid(player)) return undefined;
  let list = [];
  try {
    list = player.dimension.getEntities({ type: ENTITY_SHADOW });
  } catch (e) {
    return undefined;
  }
  for (let i = 0; i < list.length; i++) {
    if (getShadowOwner(list[i]) === player.id) return list[i];
  }
  return undefined;
}

/**
 * Returns the player's shadow, spawning it at `frame` if needed, and moves it
 * there (including crossing dimensions when the player changed dimension).
 */
export function ensureShadowAt(player, frame) {
  if (!isPlayerValid(player)) return undefined;
  const loc = { x: frame.x, y: frame.y, z: frame.z };
  const rotation = { x: 0, y: typeof frame.yaw === "number" ? frame.yaw : 0 };
  let sh = findShadow(player);
  if (sh) {
    try {
      let inSame = true;
      try {
        inSame = sh.dimension.id === player.dimension.id;
      } catch (e) {
        inSame = false;
      }
      if (inSame) sh.teleport(loc, { rotation, keepVelocity: false });
      else sh.teleport(loc, { dimension: player.dimension, rotation, keepVelocity: false });
      return sh;
    } catch (e) {
      try {
        sh.remove();
      } catch (e2) {}
      sh = undefined;
    }
  }
  const spots = [loc, { x: player.location.x, y: player.location.y, z: player.location.z }];
  for (let i = 0; i < spots.length; i++) {
    try {
      sh = player.dimension.spawnEntity(ENTITY_SHADOW, spots[i]);
      break;
    } catch (e) {
      sh = undefined;
    }
  }
  if (!sh) return undefined;
  try {
    sh.addTag(TAG_SHADOW);
  } catch (e) {}
  markShadowOwner(sh, player.id);
  setShadowPose(sh, {
    x: spots[0].x,
    y: spots[0].y,
    z: spots[0].z,
    yaw: typeof frame.yaw === "number" ? frame.yaw : 0,
    pitch: typeof frame.pitch === "number" ? frame.pitch : 0,
    moving: 0,
    sneak: 0,
    air: 0,
    swing: 0,
  });
  return sh;
}

function setProp(sh, name, value) {
  try {
    sh.setProperty(name, value);
  } catch (e) {}
}

/** Moves the shadow and pushes the full pose into the synced properties. */
export function setShadowPose(sh, p) {
  if (!sh) return;
  try {
    sh.teleport(
      { x: p.x, y: p.y, z: p.z },
      { rotation: { x: p.pitch, y: p.yaw }, keepVelocity: false }
    );
  } catch (e) {
    return;
  }
  setProp(sh, "cave:moving", clamp(p.moving, 0, 1));
  setProp(sh, "cave:sneak", p.sneak ? 1 : 0);
  setProp(sh, "cave:air", p.air ? 1 : 0);
  setProp(sh, "cave:swing", clamp(p.swing, 0, 1));
  setProp(sh, "cave:pitch", clamp(p.pitch, -90, 90));
}

/** Neutral pose: standing still at the current spot. */
export function idleShadow(sh) {
  if (!sh) return;
  setProp(sh, "cave:moving", 0);
  setProp(sh, "cave:sneak", 0);
  setProp(sh, "cave:air", 0);
  setProp(sh, "cave:swing", 0);
}

export function despawnShadow(sh) {
  if (!sh) return;
  try {
    if (sh.isValid !== false) sh.remove();
  } catch (e) {}
}

export function despawnShadowOf(player) {
  if (!player) return;
  const id = player.id;
  const list = listShadows();
  for (let i = 0; i < list.length; i++) {
    if (getShadowOwner(list[i]) === id) despawnShadow(list[i]);
  }
}

export function despawnShadowsById(playerId) {
  const list = listShadows();
  for (let i = 0; i < list.length; i++) {
    if (getShadowOwner(list[i]) === playerId) despawnShadow(list[i]);
  }
}

export function despawnAllShadows() {
  const list = listShadows();
  for (let i = 0; i < list.length; i++) despawnShadow(list[i]);
}

/** Snapshot of the shadow's current transform, used by camera targets. */
export function shadowPos(sh) {
  try {
    const l = sh.location;
    const r = sh.getRotation();
    return { x: l.x, y: l.y, z: l.z, yaw: r.y, pitch: r.x };
  } catch (e) {
    return null;
  }
}
