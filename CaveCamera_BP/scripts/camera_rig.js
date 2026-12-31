// Camera shots: spline paths through the camera points (playAnimation with
// CatmullRomSpline / LinearSpline on the minecraft:free preset) and per-tick
// shots for orbit / follow / look-at / static.

import { CameraShakeType, CatmullRomSpline, EasingType, LinearSpline } from "@minecraft/server";
import { EASINGS, FREE_CAMERA, SHOT_TYPES, TPS } from "./config.js";
import { alphaToTime, clamp, copyLoc, fmt, isPlayerValid, lookAt, num, unwrapRotations } from "./util.js";

export function enumEase(name) {
  const v = EasingType[name];
  return typeof v === "string" ? v : EasingType.Linear;
}

const ZERO_COLOR = { red: 0, green: 0, blue: 0 };

function asPoint(p) {
  return { x: Number(p.pos[0]) || 0, y: Number(p.pos[1]) || 0, z: Number(p.pos[2]) || 0 };
}

/**
 * Turns a scene into a playable shot description.
 * Returns { error } when the scene cannot be played (e.g. a path without points).
 */
export function buildShotSpec(player, scene, points, getTarget, frames) {
  const dur = clamp(num(scene.duration, 8), 0.5, 120);
  const durTicks = Math.max(1, Math.round(dur * TPS));
  const easeName = EASINGS.indexOf(scene.easing) >= 0 ? scene.easing : "InOutCubic";
  const ease = enumEase(easeName);
  const type = SHOT_TYPES.indexOf(scene.type) >= 0 ? scene.type : "path";
  const fov = clamp(num(scene.fov, 70), 10, 120);
  const shake = clamp(num(scene.shake, 0), 0, 4);
  const fadeIn = !!scene.fadeIn;
  const fadeOut = !!scene.fadeOut;
  const selected = [];
  const ids = Array.isArray(scene.points) ? scene.points : [];
  for (let i = 0; i < ids.length; i++) {
    for (let k = 0; k < points.length; k++) {
      if (points[k].id === ids[i]) {
        selected.push(points[k]);
        break;
      }
    }
  }

  const base = {
    type,
    dur,
    durTicks,
    easeName,
    ease,
    fov,
    shake,
    fadeIn,
    fadeOut,
    kind: "pertick",
    sub: "",
  };

  if (type === "path") {
    if (selected.length < 2) return { error: "take.need2" };
    const cps = selected.map(asPoint);
    const rots = unwrapRotations(
      selected.map((p) => ({ x: Number(p.rot[0]) || 0, y: Number(p.rot[1]) || 0 }))
    );
    const n = selected.length;
    const rotKf = [];
    for (let i = 0; i < n; i++) {
      rotKf.push({ timeSeconds: (dur * i) / (n - 1), rotation: rots[i], easingFunc: ease });
    }
    const progKf = [
      { timeSeconds: 0, alpha: 0, easingFunc: ease },
      { timeSeconds: dur, alpha: 1, easingFunc: ease },
    ];
    return Object.assign(base, {
      kind: "spline",
      splineKind: scene.path === "linear" ? "linear" : "smooth",
      cps,
      rotKf,
      progKf,
      startLoc: cps[0],
      startRot: [rots[0].x, rots[0].y],
    });
  }

  if (type === "orbit") {
    const o = scene.orbit || {};
    const radius = clamp(num(o.radius, 6), 1, 64);
    const height = clamp(num(o.height, 1.5), -32, 64);
    const turns = clamp(num(o.turns, 1), 0.25, 8);
    const startA = num(o.startAngle, 0);
    let center;
    if (frames && frames.length > 0) {
      let sx = 0;
      let sy = 0;
      let sz = 0;
      for (let i = 0; i < frames.length; i++) {
        sx += frames[i].x;
        sy += frames[i].y;
        sz += frames[i].z;
      }
      center = { x: sx / frames.length, y: sy / frames.length + 1.0, z: sz / frames.length };
    } else {
      const t0 = getTarget();
      center = { x: t0.x, y: t0.y + 1.0, z: t0.z };
    }
    const samples = Math.max(6, Math.ceil(turns * 8));
    const cps = [];
    const rawRot = [];
    for (let k = 0; k <= samples; k++) {
      const alpha = k / samples;
      const a = ((startA + 360 * turns * alpha) * Math.PI) / 180;
      const p = {
        x: center.x + Math.cos(a) * radius,
        y: center.y + height,
        z: center.z + Math.sin(a) * radius,
      };
      cps.push(p);
      const r = lookAt(p, center);
      rawRot.push({ x: r[0], y: r[1] });
    }
    const rots = unwrapRotations(rawRot);
    const rotKf = [];
    for (let k = 0; k <= samples; k++) {
      const t = dur * alphaToTime(easeName, k / samples);
      rotKf.push({ timeSeconds: Math.min(dur, Math.max(k === 0 ? 0 : rotKf[k - 1].timeSeconds + 0.001, t)), rotation: rots[k], easingFunc: enumEase("Linear") });
    }
    // keep the last rotation key exactly at the end of the shot
    rotKf[rotKf.length - 1].timeSeconds = dur;
    const progKf = [
      { timeSeconds: 0, alpha: 0, easingFunc: ease },
      { timeSeconds: dur, alpha: 1, easingFunc: ease },
    ];
    return Object.assign(base, {
      kind: "spline",
      splineKind: scene.path === "linear" ? "linear" : "smooth",
      cps,
      rotKf,
      progKf,
      startLoc: cps[0],
      startRot: [rots[0].x, rots[0].y],
    });
  }

  if (type === "follow") {
    const f = scene.follow || {};
    base.sub = "follow";
    base.dist = clamp(num(f.distance, 5), 1, 32);
    base.height = clamp(num(f.height, 2.2), -16, 48);
    base.side = clamp(num(f.side, 0), -24, 24);
    return base;
  }

  if (type === "lookat") {
    base.sub = "lookat";
    base.fixedLoc = selected.length > 0 ? asPoint(selected[0]) : copyLoc(player.getHeadLocation());
    return base;
  }

  // static
  base.sub = "static";
  if (selected.length > 0) {
    const p = selected[0];
    base.fixedLoc = asPoint(p);
    base.fixedRot = [Number(p.rot[0]) || 0, Number(p.rot[1]) || 0];
  } else {
    const rot = player.getRotation();
    base.fixedLoc = copyLoc(player.getHeadLocation());
    base.fixedRot = [rot.x, rot.y];
  }
  return base;
}

export class Shot {
  constructor(player, spec, getTarget) {
    this.player = player;
    this.spec = spec;
    this.getTarget = getTarget;
    this.t = 0;
    this.started = false;
    this.camPos = null;
    this.staticSet = false;
    this.fadeOutDone = false;
    this.fadeOutAt = Math.max(0, spec.durTicks - 24);
    this.aborted = false;
  }

  begin() {
    const s = this.spec;
    const p = this.player;
    try {
      p.camera.setFov({ fov: s.fov, easeOptions: { easeTime: 0.35, easeType: enumEase("InOutSine") } });
    } catch (e) {}
    if (s.shake > 0) {
      try {
        p.camera.addShake({ duration: s.dur, intensity: s.shake, type: CameraShakeType.Rotational });
      } catch (e) {}
    }
    if (s.fadeIn) {
      try {
        p.camera.fade({
          fadeColor: ZERO_COLOR,
          fadeTime: { fadeInTime: 1.0, holdTime: 0.1, fadeOutTime: 0.2 },
        });
      } catch (e) {}
    }
    if (s.kind === "spline") {
      this.setCam(s.startLoc, { x: s.startRot[0], y: s.startRot[1] });
    } else {
      this.update();
    }
  }

  setCam(loc, rot) {
    try {
      this.player.camera.setCamera(FREE_CAMERA, { location: loc, rotation: rot });
    } catch (e) {}
  }

  update() {
    const s = this.spec;
    const target = this.getTarget ? this.getTarget() : null;
    if (!target) return;
    if (s.sub === "static") {
      if (!this.staticSet) {
        this.staticSet = true;
        this.setCam(s.fixedLoc, { x: s.fixedRot[0], y: s.fixedRot[1] });
      }
      return;
    }
    if (s.sub === "lookat") {
      const r = lookAt(s.fixedLoc, { x: target.x, y: target.y + 1.2, z: target.z });
      this.setCam(s.fixedLoc, { x: r[0], y: r[1] });
      return;
    }
    if (s.sub === "follow") {
      const yaw = ((Number(target.yaw) || 0) * Math.PI) / 180;
      const fx = -Math.sin(yaw);
      const fz = Math.cos(yaw);
      const rx = -Math.cos(yaw);
      const rz = -Math.sin(yaw);
      const want = {
        x: target.x - fx * s.dist + rx * s.side,
        y: target.y + s.height,
        z: target.z - fz * s.dist + rz * s.side,
      };
      if (!this.camPos) this.camPos = { x: want.x, y: want.y, z: want.z };
      else {
        const k = 0.22;
        this.camPos = {
          x: this.camPos.x + (want.x - this.camPos.x) * k,
          y: this.camPos.y + (want.y - this.camPos.y) * k,
          z: this.camPos.z + (want.z - this.camPos.z) * k,
        };
      }
      const r = lookAt(this.camPos, { x: target.x, y: target.y + 1.1, z: target.z });
      this.setCam(this.camPos, { x: r[0], y: r[1] });
    }
  }

  playSpline() {
    const s = this.spec;
    let spline;
    try {
      spline = s.splineKind === "linear" ? new LinearSpline() : new CatmullRomSpline();
      spline.controlPoints = s.cps;
    } catch (e) {
      return;
    }
    try {
      this.player.camera.playAnimation(spline, {
        animation: {
          progressKeyFrames: s.progKf,
          rotationKeyFrames: s.rotKf,
        },
        totalTimeSeconds: s.dur,
      });
    } catch (e) {}
  }

  /** Drives the shot one tick. Returns true once the shot time is over. */
  step() {
    const s = this.spec;
    if (this.aborted) return true;
    if (!this.started) {
      this.started = true;
      this.begin();
    } else if (s.kind === "spline") {
      if (this.t === 2) this.playSpline();
    } else {
      this.update();
    }
    if (!isPlayerValid(this.player)) {
      this.aborted = true;
      return true;
    }
    if (s.fadeOut && !this.fadeOutDone && this.t >= this.fadeOutAt) {
      this.fadeOutDone = true;
      try {
        this.player.camera.fade({
          fadeColor: ZERO_COLOR,
          fadeTime: { fadeInTime: 0.05, holdTime: 0.25, fadeOutTime: 1.0 },
        });
      } catch (e) {}
    }
    this.t++;
    return this.t > s.durTicks;
  }

  end() {
    this.aborted = true;
    try {
      this.player.camera.stopShaking();
    } catch (e) {}
  }

  describe() {
    const s = this.spec;
    return s.type + " " + fmt(s.dur, 1) + "s";
  }
}

/** Camera-only "view from this point" helper used by the points menu. */
export function viewFromPoint(player, point) {
  try {
    player.camera.setCamera(FREE_CAMERA, {
      location: { x: point.pos[0], y: point.pos[1], z: point.pos[2] },
      rotation: { x: point.rot[0], y: point.rot[1] },
    });
    return true;
  } catch (e) {
    return false;
  }
}
