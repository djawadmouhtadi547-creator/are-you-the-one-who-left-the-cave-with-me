// Dynamic-property persistence: camera points, scenes, performances (chunked),
// the take log and small flags. Everything is stored on the player entity so
// each player keeps their own director data, and it survives world reloads.

import { PROPS, CHUNK_SIZE, MAX_LOG, chunkKey, chunkCountKey } from "./config.js";

export function loadJSON(player, key, fallback) {
  let raw;
  try {
    raw = player.getDynamicProperty(key);
  } catch (e) {
    return fallback;
  }
  if (typeof raw !== "string" || raw.length === 0) return fallback;
  try {
    const v = JSON.parse(raw);
    return v === null || v === undefined ? fallback : v;
  } catch (e) {
    return fallback;
  }
}

export function saveJSON(player, key, value) {
  try {
    player.setDynamicProperty(key, JSON.stringify(value));
  } catch (e) {
    // ignore quota errors — the caller reports limits separately
  }
}

// ------------------------------------------------------------------ settings
export function getLang(player) {
  try {
    const l = player.getDynamicProperty(PROPS.lang);
    if (l === "ar" || l === "en") return l;
  } catch (e) {}
  return "";
}

export function setLang(player, lang) {
  try {
    player.setDynamicProperty(PROPS.lang, lang === "ar" ? "ar" : "en");
  } catch (e) {}
}

export function nextSeq(player) {
  let n = 0;
  try {
    n = Number(player.getDynamicProperty(PROPS.seq) || 0);
  } catch (e) {
    n = 0;
  }
  n = n + 1;
  try {
    player.setDynamicProperty(PROPS.seq, n);
  } catch (e) {}
  return n;
}

// -------------------------------------------------------------------- points
export function loadPoints(player) {
  const arr = loadJSON(player, PROPS.points, []);
  return Array.isArray(arr) ? arr : [];
}

export function savePoints(player, points) {
  saveJSON(player, PROPS.points, points);
}

// -------------------------------------------------------------------- scenes
export function loadScenes(player) {
  const arr = loadJSON(player, PROPS.scenes, []);
  return Array.isArray(arr) ? arr : [];
}

export function saveScenes(player, scenes) {
  saveJSON(player, PROPS.scenes, scenes);
}

// ------------------------------------------------------------ performance meta
export function loadPerfs(player) {
  const arr = loadJSON(player, PROPS.perfs, []);
  return Array.isArray(arr) ? arr : [];
}

export function savePerfs(player, perfs) {
  saveJSON(player, PROPS.perfs, perfs);
}

function getChunkCount(player, perfId) {
  try {
    const n = Number(player.getDynamicProperty(chunkCountKey(perfId)));
    return isFinite(n) && n > 0 ? Math.floor(n) : 0;
  } catch (e) {
    return 0;
  }
}

/** Splits `text` into chunks that stay far below the 32,767-byte property cap. */
export function savePerfText(player, perfId, text) {
  const chunks = Math.max(1, Math.ceil(text.length / CHUNK_SIZE));
  const previous = getChunkCount(player, perfId);
  for (let i = 0; i < chunks; i++) {
    const part = text.slice(i * CHUNK_SIZE, (i + 1) * CHUNK_SIZE);
    try {
      player.setDynamicProperty(chunkKey(perfId, i), part);
    } catch (e) {}
  }
  for (let i = chunks; i < previous; i++) {
    try {
      player.setDynamicProperty(chunkKey(perfId, i), undefined);
    } catch (e) {}
  }
  try {
    player.setDynamicProperty(chunkCountKey(perfId), chunks);
  } catch (e) {}
  return chunks;
}

export function loadPerfText(player, perfId) {
  const chunks = getChunkCount(player, perfId);
  let out = "";
  for (let i = 0; i < chunks; i++) {
    let part = "";
    try {
      const v = player.getDynamicProperty(chunkKey(perfId, i));
      if (typeof v === "string") part = v;
    } catch (e) {}
    out += part;
  }
  return out;
}

export function deletePerfStorage(player, perfId) {
  const chunks = getChunkCount(player, perfId);
  for (let i = 0; i < chunks; i++) {
    try {
      player.setDynamicProperty(chunkKey(perfId, i), undefined);
    } catch (e) {}
  }
  try {
    player.setDynamicProperty(chunkCountKey(perfId), undefined);
  } catch (e) {}
}

// ----------------------------------------------------------------- take log
export function loadLog(player) {
  const arr = loadJSON(player, PROPS.log, []);
  return Array.isArray(arr) ? arr : [];
}

export function pushLog(player, entry) {
  let log = loadLog(player);
  log.push(entry);
  if (log.length > MAX_LOG) log = log.slice(log.length - MAX_LOG);
  saveJSON(player, PROPS.log, log);
}

export function clearLog(player) {
  saveJSON(player, PROPS.log, []);
}

export function getTakeCount(player) {
  try {
    const n = Number(player.getDynamicProperty(PROPS.take) || 0);
    return isFinite(n) ? n : 0;
  } catch (e) {
    return 0;
  }
}

export function bumpTake(player) {
  const n = getTakeCount(player) + 1;
  try {
    player.setDynamicProperty(PROPS.take, n);
  } catch (e) {}
  return n;
}

// ------------------------------------------------------- busy / invisibility
export function markBusy(player, busy) {
  try {
    player.setDynamicProperty(PROPS.busy, busy ? 1 : undefined);
  } catch (e) {}
}

export function isBusyMarked(player) {
  try {
    return !!player.getDynamicProperty(PROPS.busy);
  } catch (e) {
    return false;
  }
}

export function markInvis(player, on) {
  try {
    player.setDynamicProperty(PROPS.invis, on ? 1 : undefined);
  } catch (e) {}
}

export function wasInvisMarked(player) {
  try {
    return !!player.getDynamicProperty(PROPS.invis);
  } catch (e) {
    return false;
  }
}

// ----------------------------------------------------------- shadow ownership
export function markShadowOwner(shadow, playerId) {
  try {
    shadow.setDynamicProperty(PROPS.owner, playerId);
  } catch (e) {}
}

export function getShadowOwner(shadow) {
  try {
    const v = shadow.getDynamicProperty(PROPS.owner);
    return typeof v === "string" ? v : "";
  } catch (e) {
    return "";
  }
}
