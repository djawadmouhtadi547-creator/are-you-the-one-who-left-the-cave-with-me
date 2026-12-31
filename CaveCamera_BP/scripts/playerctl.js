// Player control helpers shared by the recording and take engines.

import { InputPermissionCategory } from "@minecraft/server";
import * as store from "./store.js";
import { isPlayerValid } from "./util.js";

export function sendChat(player, text) {
  if (!isPlayerValid(player)) return;
  try {
    player.sendMessage(text);
  } catch (e) {}
}

/** Adds the invisibility effect only when the player does not already have it. */
export function applyInvisibility(player) {
  let had = false;
  try {
    had = !!player.getEffect("invisibility");
  } catch (e) {
    had = false;
  }
  if (had) {
    // The player was already invisible before we touched them: leave it alone,
    // but remember it so restore does not strip a potion effect.
    store.markInvis(player, false);
    return false;
  }
  try {
    player.addEffect("invisibility", 1000000, { amplifier: 0, showParticles: false });
  } catch (e) {
    return false;
  }
  store.markInvis(player, true);
  return true;
}

export function clearInvisibility(player) {
  if (!store.wasInvisMarked(player)) return;
  try {
    player.removeEffect("invisibility");
  } catch (e) {}
  store.markInvis(player, false);
}

export function freezeAt(player, loc) {
  try {
    player.teleport({ x: loc.x, y: loc.y, z: loc.z }, { keepVelocity: false });
  } catch (e) {}
}

/** Restores camera, FOV, HUD, invisibility, input permissions and flags. */
export function restorePlayer(player) {
  if (!isPlayerValid(player)) return;
  try {
    player.camera.clear();
  } catch (e) {}
  try {
    player.camera.stopShaking();
  } catch (e) {}
  try {
    player.camera.setFov();
  } catch (e) {
    try {
      player.camera.setFov({});
    } catch (e2) {}
  }
  try {
    player.onScreenDisplay.resetHudElementsVisibility();
  } catch (e) {}
  try {
    player.onScreenDisplay.setTitle("");
  } catch (e) {}
  try {
    player.onScreenDisplay.setActionBar("");
  } catch (e) {}
  clearInvisibility(player);
  const cats = [
    InputPermissionCategory.Movement,
    InputPermissionCategory.Camera,
    InputPermissionCategory.LateralMovement,
    InputPermissionCategory.Jump,
    InputPermissionCategory.Sneak,
  ];
  for (let i = 0; i < cats.length; i++) {
    try {
      player.inputPermissions.setPermissionCategory(cats[i], true);
    } catch (e) {}
  }
  store.markBusy(player, false);
}
