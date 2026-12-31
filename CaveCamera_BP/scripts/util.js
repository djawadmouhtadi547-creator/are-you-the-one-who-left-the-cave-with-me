// Small math / validation helpers shared by every module.

export function clamp(v, a, b) {
  return v < a ? a : v > b ? b : v;
}

export function isNum(v) {
  return typeof v === "number" && !isNaN(v) && isFinite(v);
}

export function num(v, fallback) {
  const n = Number(v);
  return isNum(n) ? n : fallback;
}

/** Look-at: returns [pitch, yaw] in degrees for a camera at `from` facing `to`. */
export function lookAt(from, to) {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const dz = to.z - from.z;
  const horiz = Math.sqrt(dx * dx + dz * dz);
  const pitch = (-Math.atan2(dy, horiz) * 180) / Math.PI;
  const yaw = (Math.atan2(-dx, dz) * 180) / Math.PI;
  return [pitch, yaw];
}

export function horizDist(a, b) {
  const dx = a.x - b.x;
  const dz = a.z - b.z;
  return Math.sqrt(dx * dx + dz * dz);
}

/** Returns yaw made equivalent to `yaw` but within 180 degrees of `prev`. */
export function unwrapYaw(prev, yaw) {
  let y = yaw;
  while (y - prev > 180) y -= 360;
  while (y - prev < -180) y += 360;
  return y;
}

/** Converts [{x:pitch,y:yaw}] into rotation keyframe objects with continuous yaw. */
export function unwrapRotations(list) {
  const out = [];
  let prevYaw = 0;
  for (let i = 0; i < list.length; i++) {
    const r = list[i];
    const y = i === 0 ? r.y : unwrapYaw(prevYaw, r.y);
    out.push({ x: r.x, y: y, z: 0 });
    prevYaw = y;
  }
  return out;
}

export function fmt(n, digits) {
  const d = digits === undefined ? 2 : digits;
  const v = Number(n);
  if (!isNum(v)) return "0";
  return v.toFixed(d);
}

export function fmtDur(seconds) {
  const s = Number(seconds);
  if (!isNum(s)) return "0";
  return (Math.round(s * 10) / 10).toString();
}

export function copyLoc(l) {
  return { x: l.x, y: l.y, z: l.z };
}

export function isPlayerValid(player) {
  try {
    return !!player && player.isValid === true;
  } catch (e) {
    return false;
  }
}

export function safeCall(fn, fallback) {
  try {
    return fn();
  } catch (e) {
    return fallback;
  }
}

// ------------------------------------------------------------------- easing
// Easing curves matching the EasingType names, used only to place orbit
// rotation keyframes at the moment the camera really reaches each angle.
function c1() {
  return 1.70158;
}

export function easeValue(name, t) {
  const x = clamp(t, 0, 1);
  switch (name) {
    case "Linear": return x;
    case "InSine": return 1 - Math.cos((x * Math.PI) / 2);
    case "OutSine": return Math.sin((x * Math.PI) / 2);
    case "InOutSine": return -(Math.cos(Math.PI * x) - 1) / 2;
    case "InQuad": return x * x;
    case "OutQuad": return 1 - (1 - x) * (1 - x);
    case "InOutQuad": return x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
    case "InCubic": return x * x * x;
    case "OutCubic": return 1 - Math.pow(1 - x, 3);
    case "InOutCubic": return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
    case "InQuart": return x * x * x * x;
    case "OutQuart": return 1 - Math.pow(1 - x, 4);
    case "InOutQuart": return x < 0.5 ? 8 * x * x * x * x : 1 - Math.pow(-2 * x + 2, 4) / 2;
    case "InExpo": return x === 0 ? 0 : Math.pow(2, 10 * x - 10);
    case "OutExpo": return x === 1 ? 1 : 1 - Math.pow(2, -10 * x);
    case "InOutExpo":
      if (x === 0) return 0;
      if (x === 1) return 1;
      return x < 0.5 ? Math.pow(2, 20 * x - 10) / 2 : (2 - Math.pow(2, -20 * x + 10)) / 2;
    case "InCirc": return 1 - Math.sqrt(1 - Math.pow(x, 2));
    case "OutCirc": return Math.sqrt(1 - Math.pow(x - 1, 2));
    case "InOutCirc":
      return x < 0.5
        ? (1 - Math.sqrt(1 - Math.pow(2 * x, 2))) / 2
        : (Math.sqrt(1 - Math.pow(-2 * x + 2, 2)) + 1) / 2;
    case "InBack": {
      const k = c1();
      return (k + 1) * x * x * x - k * x * x;
    }
    case "OutBack": {
      const k = c1();
      return 1 + (k + 1) * Math.pow(x - 1, 3) + k * Math.pow(x - 1, 2);
    }
    case "InOutBack": {
      const k = c1() * 1.525;
      return x < 0.5
        ? (Math.pow(2 * x, 2) * ((k + 1) * 2 * x - k)) / 2
        : (Math.pow(2 * x - 2, 2) * ((k + 1) * (2 * x - 2) + k) + 2) / 2;
    }
    case "InBounce": return 1 - easeValue("OutBounce", 1 - x);
    case "OutBounce": {
      const n = 7.5625;
      const d = 2.75;
      if (x < 1 / d) return n * x * x;
      if (x < 2 / d) return n * (x -= 1.5 / d) * x + 0.75;
      if (x < 2.5 / d) return n * (x -= 2.25 / d) * x + 0.9375;
      return n * (x -= 2.625 / d) * x + 0.984375;
    }
    case "InOutBounce":
      return x < 0.5
        ? (1 - easeValue("OutBounce", 1 - 2 * x)) / 2
        : (1 + easeValue("OutBounce", 2 * x - 1)) / 2;
    case "InElastic":
      if (x === 0) return 0;
      if (x === 1) return 1;
      return -Math.pow(2, 10 * x - 10) * Math.sin((x * 10 - 10.75) * ((2 * Math.PI) / 3));
    case "OutElastic":
      if (x === 0) return 0;
      if (x === 1) return 1;
      return Math.pow(2, -10 * x) * Math.sin((x * 10 - 0.75) * ((2 * Math.PI) / 3)) + 1;
    case "InOutElastic":
      if (x === 0) return 0;
      if (x === 1) return 1;
      return x < 0.5
        ? -(Math.pow(2, 20 * x - 10) * Math.sin((20 * x - 11.125) * ((2 * Math.PI) / 4.5))) / 2
        : (Math.pow(2, -20 * x + 10) * Math.sin((20 * x - 11.125) * ((2 * Math.PI) / 4.5))) / 2 + 1;
    case "Spring": {
      // damped spring settling on 1
      return 1 - Math.exp(-6 * x) * Math.cos(8 * x);
    }
    default: return x;
  }
}

/** Time fraction t in [0,1] at which easing curve `name` reaches `alpha`. */
export function alphaToTime(name, alpha) {
  if (name === "Linear" || alpha <= 0) return clamp(alpha, 0, 1);
  if (alpha >= 1) return 1;
  const steps = 240;
  let lo = 0;
  let hi = 1;
  let found = false;
  let prev = easeValue(name, 0);
  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    const v = easeValue(name, t);
    if (prev < alpha && v >= alpha) {
      lo = (i - 1) / steps;
      hi = t;
      found = true;
    }
    prev = v;
  }
  if (!found) return alpha;
  for (let i = 0; i < 24; i++) {
    const mid = (lo + hi) / 2;
    if (easeValue(name, mid) < alpha) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}
