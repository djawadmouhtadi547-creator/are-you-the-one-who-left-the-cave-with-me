// Shared constants for the "Are You the One Who Left the Cave With Me?" camera add-on.

export const NS = "cave";
export const ITEM_CAMERA = "cave:directors_camera";
export const ITEM_MASK = "cave:shadow_mask";
export const ENTITY_SHADOW = "cave:shadow";
export const TAG_SHADOW = "cave:shadow_actor";
export const FREE_CAMERA = "minecraft:free";

export const TPS = 20;

// Shadow performance limits (1 tick = one recorded frame).
export const MAX_RECORD_SECONDS = 60;
export const MAX_RECORD_FRAMES = MAX_RECORD_SECONDS * TPS;
export const MAX_PERFS = 5;

// Scenes and camera points.
export const MAX_POINTS = 24;
export const MAX_SCENES = 12;
export const MAX_LOG = 20;

// Dynamic property payloads are stored as strings; Bedrock caps a single string
// dynamic property at 32,767 bytes, so recordings are split into safe chunks.
export const CHUNK_SIZE = 16000;

export const COUNTDOWN_TICKS = 3 * TPS;

export const SHOT_TYPES = ["path", "orbit", "follow", "lookat", "static"];

// A curated list of the stable EasingType values offered in the menus.
export const EASINGS = [
  "Linear",
  "InSine",
  "OutSine",
  "InOutSine",
  "InQuad",
  "OutQuad",
  "InOutQuad",
  "InCubic",
  "OutCubic",
  "InOutCubic",
  "InQuart",
  "OutQuart",
  "InOutQuart",
  "InExpo",
  "OutExpo",
  "InOutExpo",
  "InCirc",
  "OutCirc",
  "InOutCirc",
  "InBack",
  "OutBack",
  "InOutBack",
  "InBounce",
  "OutBounce",
  "InOutBounce",
  "InElastic",
  "OutElastic",
  "InOutElastic",
  "Spring",
];

export const DEFAULT_SCENE = {
  type: "path",
  duration: 8,
  path: "smooth",
  easing: "InOutCubic",
  fov: 70,
  shake: 0,
  fadeIn: true,
  fadeOut: true,
  orbit: { radius: 6, height: 1.5, turns: 1, startAngle: 0 },
  follow: { distance: 5, height: 2.2, side: 0 },
};

// Dynamic property keys stored on the player entity.
export const PROPS = {
  points: "cc.pts",
  scenes: "cc.scn",
  perfs: "cc.perfs",
  log: "cc.log",
  take: "cc.take",
  lang: "cc.lang",
  seq: "cc.seq",
  busy: "cc.busy",
  invis: "cc.invis",
  owner: "cc.owner",
};

export function chunkKey(perfId, index) {
  return "cc.p." + perfId + "." + index;
}

export function chunkCountKey(perfId) {
  return "cc.pc." + perfId;
}
