// Entry point: wires the two items, the shadow-mask toggle, arm-swing
// detection for the performance recorder, and every safety restore
// (death, respawn, leaving, script reload).

import { ButtonState, InputButton, system, world } from "@minecraft/server";
import { ITEM_CAMERA, ITEM_MASK } from "./config.js";
import { t } from "./i18n.js";
import { openCameraMenu } from "./director.js";
import { getState } from "./state.js";
import * as store from "./store.js";
import {
  cleanupPlayer,
  finishShot,
  onPlayerDied,
  onPlayerLeft,
  onPlayerSneakButton,
  toggleRecording,
} from "./take.js";
import { despawnAllShadows, despawnShadowsById } from "./shadow.js";
import { isPlayerValid } from "./util.js";

// ------------------------------------------------------------ startup reset
function startupReset() {
  try {
    despawnAllShadows();
  } catch (e) {}
  let players = [];
  try {
    players = world.getAllPlayers();
  } catch (e) {
    players = [];
  }
  for (let i = 0; i < players.length; i++) {
    try {
      cleanupPlayer(players[i]);
    } catch (e) {}
  }
}

startupReset();
try {
  world.afterEvents.worldLoad.subscribe(() => startupReset());
} catch (e) {}

// ------------------------------------------------------------------- items
function handleItemUse(player, itemStack) {
  if (!isPlayerValid(player) || !itemStack) return;
  const typeId = itemStack.typeId;
  if (typeId !== ITEM_CAMERA && typeId !== ITEM_MASK) return;
  const st = getState(player);
  const now = system.currentTick;
  if (st.lastUseTick >= 0 && now - st.lastUseTick < 5) return;
  st.lastUseTick = now;

  if (st.active) {
    if (st.active.kind === "shot") {
      finishShot(player, "cancel");
      return;
    }
    if (typeId === ITEM_MASK && st.active.mode === "record") {
      toggleRecording(player);
      return;
    }
    return;
  }

  if (typeId === ITEM_CAMERA) {
    openCameraMenu(player);
    return;
  }

  // Shadow Mask: start/stop recording the shadow performance
  const r = toggleRecording(player);
  if (!r.ok) {
    const lang = store.getLang(player) || "en";
    try {
      player.sendMessage(t(lang, r.errorKey || "rec.cannot", ...(r.args || [])));
    } catch (e) {}
  }
}

world.afterEvents.itemUse.subscribe((ev) => {
  handleItemUse(ev.source, ev.itemStack);
});

world.afterEvents.playerInteractWithBlock.subscribe((ev) => {
  if (!ev.isFirstEvent) return;
  if (!ev.itemStack) return;
  handleItemUse(ev.player, ev.itemStack);
});

// ------------------------------------------------- arm-swing detection (record)
function markSwing(entity) {
  if (!entity) return;
  if (entity.typeId !== "minecraft:player") return;
  const st = getState(entity);
  if (st.active && st.active.mode === "record") st.swingTicks = 6;
}

world.afterEvents.itemUse.subscribe((ev) => markSwing(ev.source));
world.afterEvents.itemStartUse.subscribe((ev) => markSwing(ev.source));
world.afterEvents.itemReleaseUse.subscribe((ev) => markSwing(ev.source));
world.afterEvents.entityHitEntity.subscribe((ev) => markSwing(ev.damagingEntity));
world.afterEvents.playerBreakBlock.subscribe((ev) => markSwing(ev.player));
world.afterEvents.playerPlaceBlock.subscribe((ev) => markSwing(ev.player));
world.afterEvents.playerInteractWithBlock.subscribe((ev) => markSwing(ev.player));

// ------------------------------------------------------------- cancel button
world.afterEvents.playerButtonInput.subscribe((ev) => {
  if (ev.button === InputButton.Sneak && ev.newButtonState === ButtonState.Pressed) {
    onPlayerSneakButton(ev.player);
  }
});

// -------------------------------------------------- death / respawn / leave
world.afterEvents.entityDie.subscribe((ev) => {
  const e = ev.deadEntity;
  if (!e) return;
  try {
    if (e.typeId === "minecraft:player") onPlayerDied(e);
  } catch (err) {}
});

world.afterEvents.playerSpawn.subscribe((ev) => {
  try {
    cleanupPlayer(ev.player);
  } catch (e) {}
});

world.afterEvents.playerLeave.subscribe((ev) => {
  try {
    onPlayerLeft(ev.playerId);
  } catch (e) {}
  try {
    despawnShadowsById(ev.playerId);
  } catch (e) {}
});
