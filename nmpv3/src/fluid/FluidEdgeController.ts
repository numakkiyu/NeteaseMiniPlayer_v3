import { supportsFollowLyrics } from "../config/normalizeConfig";
import { classNames as c, stateClassNames as sc } from "../ui/classNames";
import type { NMPv3RenderedElements } from "../ui/render";
import type { DerivedPalette, RgbTriplet } from "../theme/derive";
import type { NMPv3Config, NMPv3LyricLine, NMPv3Position } from "../types";
import { getDocument, getWindow } from "../utils/env";

export type FluidEdgeSide = "top" | "right" | "bottom" | "left";

export type FluidCorner =
  "top-left" | "top-right" | "bottom-left" | "bottom-right";

export function isFluidCorner(
  value: FluidEdgeSide | FluidCorner | null | undefined,
): value is FluidCorner {
  return (
    value === "top-left" ||
    value === "top-right" ||
    value === "bottom-left" ||
    value === "bottom-right"
  );
}

const clamp = (v: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, v));
const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;
const smoothstep = (e0: number, e1: number, x: number): number => {
  const t = clamp((x - e0) / Math.max(1e-5, e1 - e0), 0, 1);
  return t * t * (3 - 2 * t);
};

/** 贴边遮罩向外扩展的距离，与 .nmpv3-shell-bg 和 .nmpv3-shell-stroke 的偏移量对应 */
const SHELL_PAD = 56;
/** 卡片压入边缘超过此距离后才开始变形 */
export const WALL_RESIST_PX = 14;
/** 跑马灯填满视口周长后的基础亮度比例 */
export const STEADY_MARQUEE_LEVEL = 0.5;

/** 根据压向边缘的速度计算跑马灯填充参数，填充速率的单位为圈/秒 */
export function computeEmbedWrapDynamics(rawSpeedPx: number): {
  spd: number;
  u: number;
  curved: number;
  wrapFillRate: number;
  stiffness: number;
  damping: number;
  impulse: number;
  mistBoost: number;
} {
  const spd = clamp(rawSpeedPx || 140, 40, 2200);
  const u = clamp((spd - 45) / 735, 0, 1);
  const curved = Math.pow(u, 1.15);
  const wrapFillRate = lerp(0.34, 3.4, curved);
  const stiffness = lerp(16, 220, curved);
  const damping = 2 * Math.sqrt(stiffness) * 0.96;
  const impulse = lerp(0.04, 0.95, curved);
  const mistBoost = lerp(0.68, 0.96, curved);
  return {
    spd,
    u,
    curved,
    wrapFillRate,
    stiffness,
    damping,
    impulse,
    mistBoost,
  };
}

function getViewportSize(): { W: number; H: number } {
  const doc = getDocument();
  const win = getWindow();
  const docEl = doc?.documentElement;
  return {
    W: Math.max(320, (docEl && docEl.clientWidth) || win?.innerWidth || 1280),
    H: Math.max(240, (docEl && docEl.clientHeight) || win?.innerHeight || 720),
  };
}

function samplePaletteRgb(
  rgbStops: readonly RgbTriplet[],
  t: number,
): RgbTriplet {
  const n = rgbStops.length;
  const u = (((t % 1) + 1) % 1) * n;
  const i = Math.floor(u) % n;
  const j = (i + 1) % n;
  const f = u - Math.floor(u);
  const s = f * f * (3 - 2 * f);
  return [
    Math.round(lerp(rgbStops[i][0], rgbStops[j][0], s)),
    Math.round(lerp(rgbStops[i][1], rgbStops[j][1], s)),
    Math.round(lerp(rgbStops[i][2], rgbStops[j][2], s)),
  ];
}

/** 将流光颜色与当前明暗模式的中性色混合 */
function softenLiquidRgb(rgb: RgbTriplet, hostLight: boolean): RgbTriplet {
  const neutral: RgbTriplet = hostLight ? [252, 246, 242] : [232, 226, 222];
  const mix = hostLight ? 0.16 : 0.14;
  return [
    Math.round(lerp(rgb[0], neutral[0], mix)),
    Math.round(lerp(rgb[1], neutral[1], mix)),
    Math.round(lerp(rgb[2], neutral[2], mix)),
  ];
}

export function buildRoundedRectPath(
  x0: number,
  y0: number,
  w: number,
  h: number,
  r: number,
): string {
  const rx = Math.min(r, w * 0.5, h * 0.5);
  const x1 = x0 + w;
  const y1 = y0 + h;
  const k = 0.55228475 * rx;
  return [
    `M ${(x0 + rx).toFixed(2)} ${y0.toFixed(2)}`,
    `L ${(x1 - rx).toFixed(2)} ${y0.toFixed(2)}`,
    `C ${(x1 - rx + k).toFixed(2)} ${y0.toFixed(2)} ${x1.toFixed(2)} ${(y0 + rx - k).toFixed(2)} ${x1.toFixed(2)} ${(y0 + rx).toFixed(2)}`,
    `L ${x1.toFixed(2)} ${(y1 - rx).toFixed(2)}`,
    `C ${x1.toFixed(2)} ${(y1 - rx + k).toFixed(2)} ${(x1 - rx + k).toFixed(2)} ${y1.toFixed(2)} ${(x1 - rx).toFixed(2)} ${y1.toFixed(2)}`,
    `L ${(x0 + rx).toFixed(2)} ${y1.toFixed(2)}`,
    `C ${(x0 + rx - k).toFixed(2)} ${y1.toFixed(2)} ${x0.toFixed(2)} ${(y1 - rx + k).toFixed(2)} ${x0.toFixed(2)} ${(y1 - rx).toFixed(2)}`,
    `L ${x0.toFixed(2)} ${(y0 + rx).toFixed(2)}`,
    `C ${x0.toFixed(2)} ${(y0 + rx - k).toFixed(2)} ${(x0 + rx - k).toFixed(2)} ${y0.toFixed(2)} ${(x0 + rx).toFixed(2)} ${y0.toFixed(2)}`,
    "Z",
  ].join(" ");
}

/**
 * 生成卡片接触单边时的裁剪路径
 * earStrength 为 0 时保留普通圆角。大于 0 时压平接触边，并在两端加入内凹弧
 */
export function buildPressedTensionPath(
  effW: number,
  effH: number,
  pad: number,
  left: number,
  top: number,
  viewW: number,
  viewH: number,
  edge: FluidEdgeSide,
  earStrength: number,
  baseRadius: number,
): string {
  const earT = clamp(earStrength, 0, 1);
  if (earT <= 0.01) {
    return buildRoundedRectPath(pad, pad, effW, effH, baseRadius);
  }

  let wallCoord = 0;
  let H = 0;
  let uCenter = 0;
  let B = 0;
  let mapPt: (u: number, v: number) => string;

  if (edge === "top") {
    wallCoord = pad - top;
    H = top + effH;
    uCenter = pad + effW * 0.5;
    B = effW * 0.5;
    mapPt = (u, v) =>
      `${(uCenter + u).toFixed(2)} ${(wallCoord + v).toFixed(2)}`;
  } else if (edge === "bottom") {
    wallCoord = viewH - top + pad;
    H = viewH - top;
    uCenter = pad + effW * 0.5;
    B = effW * 0.5;
    mapPt = (u, v) =>
      `${(uCenter + u).toFixed(2)} ${(wallCoord - v).toFixed(2)}`;
  } else if (edge === "right") {
    wallCoord = viewW - left + pad;
    H = viewW - left;
    uCenter = pad + effH * 0.5;
    B = effH * 0.5;
    mapPt = (u, v) =>
      `${(wallCoord - v).toFixed(2)} ${(uCenter + u).toFixed(2)}`;
  } else {
    wallCoord = pad - left;
    H = left + effW;
    uCenter = pad + effH * 0.5;
    B = effH * 0.5;
    mapPt = (u, v) =>
      `${(wallCoord + v).toFixed(2)} ${(uCenter + u).toFixed(2)}`;
  }

  if (H <= 0.5) {
    return "";
  }

  const rInY = Math.min(baseRadius, B * 0.88, Math.max(0.5, H * 0.54));
  const domeSoft = 1 - smoothstep(8, 38, H);
  const rInX = Math.min(
    B * 0.92,
    lerp(rInY, Math.max(rInY, B * 0.62), domeSoft),
  );

  const maxEarV = 19 * earT;
  const eV = Math.min(maxEarV, Math.max(0, H - rInY));
  const eU = eV * 1.12;

  const kCircle = 0.55228475;
  const kTension = 0.66;
  const steep = smoothstep(8, 36, H);
  const tiltU = (1 - steep) * Math.min(eU * 0.42, rInX * 0.42);
  const vOut = -2.5;

  return [
    `M ${mapPt(-(B + eU), vOut)}`,
    `L ${mapPt(-(B + eU), 0)}`,
    `C ${mapPt(-B - eU * (1 - kTension), 0)} ${mapPt(-B - tiltU, eV * (1 - kTension * steep))} ${mapPt(-B, eV)}`,
    `L ${mapPt(-B, H - rInY)}`,
    `C ${mapPt(-B + tiltU, H - rInY * (1 - kCircle * steep))} ${mapPt(-B + rInX * (1 - kCircle), H)} ${mapPt(-B + rInX, H)}`,
    `L ${mapPt(B - rInX, H)}`,
    `C ${mapPt(B - rInX * (1 - kCircle), H)} ${mapPt(B - tiltU, H - rInY * (1 - kCircle * steep))} ${mapPt(B, H - rInY)}`,
    `L ${mapPt(B, eV)}`,
    `C ${mapPt(B + tiltU, eV * (1 - kTension * steep))} ${mapPt(B + eU * (1 - kTension), 0)} ${mapPt(B + eU, 0)}`,
    `L ${mapPt(B + eU, vOut)}`,
    "Z",
  ].join(" ");
}

/**
 * 生成卡片同时接触水平边和垂直边时的裁剪路径
 * earStrength 为 0 时使用圆角矩形。大于 0 时在两条接触边加入内凹弧
 */
export function buildCornerTensionPath(
  effW: number,
  effH: number,
  pad: number,
  left: number,
  top: number,
  viewW: number,
  viewH: number,
  corner: FluidCorner,
  earStrength: number,
  baseRadius: number,
): string {
  const earT = clamp(earStrength, 0, 1);
  if (earT <= 0.01) {
    return buildRoundedRectPath(pad, pad, effW, effH, baseRadius);
  }

  const isRight = corner === "top-right" || corner === "bottom-right";
  const isBottom = corner === "bottom-left" || corner === "bottom-right";

  const xWall = isRight ? viewW - left + pad : pad - left;
  const yWall = isBottom ? viewH - top + pad : pad - top;
  const visW = isRight ? viewW - left : left + effW;
  const visH = isBottom ? viewH - top : top + effH;

  if (visW <= 0.5 || visH <= 0.5) {
    return "";
  }

  const signX = isRight ? -1 : 1;
  const signY = isBottom ? -1 : 1;
  const mapPt = (u: number, v: number): string =>
    `${(xWall + signX * u).toFixed(2)} ${(yWall + signY * v).toFixed(2)}`;

  const minVis = Math.min(visW, visH);
  const domeSoft = 1 - smoothstep(10, 44, minVis);
  const rInXBase = Math.min(baseRadius, visW * 0.86);
  const rInYBase = Math.min(baseRadius, visH * 0.86);
  const rInX = Math.min(
    visW * 0.92,
    lerp(rInXBase, Math.max(rInXBase, visW * 0.78), domeSoft),
  );
  const rInY = Math.min(
    visH * 0.92,
    lerp(rInYBase, Math.max(rInYBase, visH * 0.78), domeSoft),
  );

  const maxEar = 19 * earT;
  const maxFlange = Math.max(0, pad - 4);
  const eVh = Math.min(maxEar, Math.max(0, visH - rInY));
  const eUh = Math.min(maxFlange, eVh * 1.12);
  const eUv = Math.min(maxEar, Math.max(0, visW - rInX));
  const eVv = Math.min(maxFlange, eUv * 1.12);

  const kCircle = 0.55228475;
  const kTension = 0.66;
  const steepH = smoothstep(8, 36, visH);
  const steepV = smoothstep(8, 36, visW);
  const tiltUh = (1 - steepH) * Math.min(eUh * 0.36, rInX * 0.36);
  const tiltVv = (1 - steepV) * Math.min(eVv * 0.36, rInY * 0.36);
  const out = 2.5;

  return [
    `M ${mapPt(visW + eUh, -out)}`,
    `L ${mapPt(visW + eUh, 0)}`,
    `C ${mapPt(visW + eUh * (1 - kTension), 0)} ${mapPt(visW + tiltUh, eVh * (1 - kTension * steepH))} ${mapPt(visW, eVh)}`,
    `L ${mapPt(visW, visH - rInY)}`,
    `C ${mapPt(visW - tiltUh * 0.5, visH - rInY * (1 - kCircle * steepH))} ${mapPt(visW - rInX * (1 - kCircle * steepV), visH - tiltVv * 0.5)} ${mapPt(visW - rInX, visH)}`,
    `L ${mapPt(eUv, visH)}`,
    `C ${mapPt(eUv * (1 - kTension * steepV), visH + tiltVv)} ${mapPt(0, visH + eVv * (1 - kTension))} ${mapPt(0, visH + eVv)}`,
    `L ${mapPt(-out, visH + eVv)}`,
    `L ${mapPt(-out, -out)}`,
    `L ${mapPt(visW + eUh, -out)}`,
    "Z",
  ].join(" ");
}

export class Spring1D {
  x: number;
  v = 0;
  _target: number;
  stiffness: number;
  damping: number;

  constructor(initial = 0, stiffness = 280, damping = 26) {
    this.x = initial;
    this._target = initial;
    this.stiffness = stiffness;
    this.damping = damping;
  }

  get target(): number {
    return this._target;
  }

  set target(val: number) {
    if (!Number.isFinite(val)) return;
    this._target = val;
  }

  step(dt: number): number {
    if (!Number.isFinite(dt) || dt <= 0) return this.x;
    const f = -this.stiffness * (this.x - this._target) - this.damping * this.v;
    this.v += f * dt;
    this.x += this.v * dt;
    return this.x;
  }

  setImmediate(val: number): void {
    if (!Number.isFinite(val)) return;
    this.x = val;
    this._target = val;
    this.v = 0;
  }

  isSettled(posEps = 0.08, velEps = 0.2): boolean {
    return (
      Math.abs(this.x - this._target) <= posEps && Math.abs(this.v) <= velEps
    );
  }
}

export interface PerimeterPoint {
  x: number;
  y: number;
  nx: number;
  ny: number;
  tx: number;
  ty: number;
  edge: FluidEdgeSide;
  isCorner: boolean;
}

export interface WallInfo {
  edge: FluidEdgeSide;
  dist?: number;
  x: number;
  y: number;
  nx: number;
  ny: number;
  tx: number;
  ty: number;
  s: number;
}

export interface CornerInfo {
  corner: FluidCorner;
  hEdge: "top" | "bottom";
  vEdge: "left" | "right";
  x: number;
  y: number;
  nx: number;
  ny: number;
  dnx: number;
  dny: number;
  s: number;
}

/** 计算圆角视口边框上的位置和周长，用于绘制跑马灯 */
export class RoundedPerimeter {
  W = 1280;
  H = 720;
  R = 28;
  topLen = 0;
  rightLen = 0;
  bottomLen = 0;
  leftLen = 0;
  arcLen = 0;
  seg: number[] = [];
  cum: number[] = [];
  total = 1;

  constructor(W?: number, H?: number) {
    const vp = W && H ? { W, H } : getViewportSize();
    this.update(vp.W, vp.H);
  }

  update(W: number, H: number): void {
    this.W = Math.max(320, W);
    this.H = Math.max(240, H);
    this.R = Math.min(28, this.W * 0.045, this.H * 0.045);

    this.topLen = this.W - 2 * this.R;
    this.rightLen = this.H - 2 * this.R;
    this.bottomLen = this.topLen;
    this.leftLen = this.rightLen;
    this.arcLen = 0.5 * Math.PI * this.R;

    this.seg = [
      this.topLen,
      this.arcLen,
      this.rightLen,
      this.arcLen,
      this.bottomLen,
      this.arcLen,
      this.leftLen,
      this.arcLen,
    ];
    this.cum = [0];
    for (let i = 0; i < 8; i++) {
      this.cum.push(this.cum[i] + this.seg[i]);
    }
    this.total = this.cum[8];
  }

  wrapS(s: number): number {
    return ((s % this.total) + this.total) % this.total;
  }

  signedDiff(s1: number, s2: number): number {
    let d = this.wrapS(s1 - s2);
    if (d > this.total * 0.5) d -= this.total;
    return d;
  }

  pointAt(rawS: number): PerimeterPoint {
    const s = this.wrapS(rawS);
    const R = this.R;
    const x0 = R;
    const x1 = this.W - R;
    const y0 = R;
    const y1 = this.H - R;
    const c = this.cum;

    if (s < c[1]) {
      const u = s - c[0];
      return {
        x: x0 + u,
        y: 0,
        nx: 0,
        ny: 1,
        tx: 1,
        ty: 0,
        edge: "top",
        isCorner: false,
      };
    }
    if (s < c[2]) {
      const a = -Math.PI * 0.5 + (s - c[1]) / R;
      return {
        x: x1 + Math.cos(a) * R,
        y: y0 + Math.sin(a) * R,
        nx: -Math.cos(a),
        ny: -Math.sin(a),
        tx: -Math.sin(a),
        ty: Math.cos(a),
        edge: "right",
        isCorner: true,
      };
    }
    if (s < c[3]) {
      const u = s - c[2];
      return {
        x: this.W,
        y: y0 + u,
        nx: -1,
        ny: 0,
        tx: 0,
        ty: 1,
        edge: "right",
        isCorner: false,
      };
    }
    if (s < c[4]) {
      const a = (s - c[3]) / R;
      return {
        x: x1 + Math.cos(a) * R,
        y: y1 + Math.sin(a) * R,
        nx: -Math.cos(a),
        ny: -Math.sin(a),
        tx: -Math.sin(a),
        ty: Math.cos(a),
        edge: "bottom",
        isCorner: true,
      };
    }
    if (s < c[5]) {
      const u = s - c[4];
      return {
        x: x1 - u,
        y: this.H,
        nx: 0,
        ny: -1,
        tx: -1,
        ty: 0,
        edge: "bottom",
        isCorner: false,
      };
    }
    if (s < c[6]) {
      const a = Math.PI * 0.5 + (s - c[5]) / R;
      return {
        x: x0 + Math.cos(a) * R,
        y: y1 + Math.sin(a) * R,
        nx: -Math.cos(a),
        ny: -Math.sin(a),
        tx: -Math.sin(a),
        ty: Math.cos(a),
        edge: "left",
        isCorner: true,
      };
    }
    if (s < c[7]) {
      const u = s - c[6];
      return {
        x: 0,
        y: y1 - u,
        nx: 1,
        ny: 0,
        tx: 0,
        ty: -1,
        edge: "left",
        isCorner: false,
      };
    }
    const a = Math.PI + (s - c[7]) / R;
    return {
      x: x0 + Math.cos(a) * R,
      y: y0 + Math.sin(a) * R,
      nx: -Math.cos(a),
      ny: -Math.sin(a),
      tx: -Math.sin(a),
      ty: Math.cos(a),
      edge: "top",
      isCorner: true,
    };
  }

  nearestExactWall(px: number, py: number): WallInfo & { dist: number } {
    const cx = clamp(px, 0, this.W);
    const cy = clamp(py, 0, this.H);
    const candidates: Array<{
      edge: FluidEdgeSide;
      dist: number;
      x: number;
      y: number;
      nx: number;
      ny: number;
      tx: number;
      ty: number;
    }> = [
      { edge: "top", dist: cy, x: cx, y: 0, nx: 0, ny: 1, tx: 1, ty: 0 },
      {
        edge: "right",
        dist: this.W - cx,
        x: this.W,
        y: cy,
        nx: -1,
        ny: 0,
        tx: 0,
        ty: 1,
      },
      {
        edge: "bottom",
        dist: this.H - cy,
        x: cx,
        y: this.H,
        nx: 0,
        ny: -1,
        tx: -1,
        ty: 0,
      },
      { edge: "left", dist: cx, x: 0, y: cy, nx: 1, ny: 0, tx: 0, ty: -1 },
    ];
    let best = candidates[0];
    for (let i = 1; i < 4; i++) {
      if (candidates[i].dist < best.dist) best = candidates[i];
    }
    return {
      ...best,
      s: this.sFromWallCoord(best.edge, best.x, best.y),
    };
  }

  wallInfoForEdge(edge: FluidEdgeSide, px: number, py: number): WallInfo {
    const cx = clamp(px, 0, this.W);
    const cy = clamp(py, 0, this.H);
    if (edge === "top") {
      return {
        edge: "top",
        x: cx,
        y: 0,
        nx: 0,
        ny: 1,
        tx: 1,
        ty: 0,
        s: this.sFromWallCoord("top", cx, 0),
      };
    }
    if (edge === "right") {
      return {
        edge: "right",
        x: this.W,
        y: cy,
        nx: -1,
        ny: 0,
        tx: 0,
        ty: 1,
        s: this.sFromWallCoord("right", this.W, cy),
      };
    }
    if (edge === "bottom") {
      return {
        edge: "bottom",
        x: cx,
        y: this.H,
        nx: 0,
        ny: -1,
        tx: -1,
        ty: 0,
        s: this.sFromWallCoord("bottom", cx, this.H),
      };
    }
    return {
      edge: "left",
      x: 0,
      y: cy,
      nx: 1,
      ny: 0,
      tx: 0,
      ty: -1,
      s: this.sFromWallCoord("left", 0, cy),
    };
  }

  sFromWallCoord(edge: FluidEdgeSide, x: number, y: number): number {
    const R = this.R;
    const c = this.cum;
    if (edge === "top") {
      if (x < R)
        return this.wrapS(
          c[7] + this.arcLen * 0.5 + (x / Math.max(1, R)) * this.arcLen * 0.5,
        );
      if (x > this.W - R)
        return this.wrapS(
          c[1] + ((x - (this.W - R)) / Math.max(1, R)) * this.arcLen * 0.5,
        );
      return this.wrapS(c[0] + (x - R));
    }
    if (edge === "right") {
      if (y < R)
        return this.wrapS(
          c[1] + this.arcLen * 0.5 + (y / Math.max(1, R)) * this.arcLen * 0.5,
        );
      if (y > this.H - R)
        return this.wrapS(
          c[3] + ((y - (this.H - R)) / Math.max(1, R)) * this.arcLen * 0.5,
        );
      return this.wrapS(c[2] + (y - R));
    }
    if (edge === "bottom") {
      if (x > this.W - R)
        return this.wrapS(
          c[3] +
            this.arcLen * 0.5 +
            ((this.W - x) / Math.max(1, R)) * this.arcLen * 0.5,
        );
      if (x < R)
        return this.wrapS(
          c[5] + ((R - x) / Math.max(1, R)) * this.arcLen * 0.5,
        );
      return this.wrapS(c[4] + (this.W - R - x));
    }
    if (y > this.H - R)
      return this.wrapS(
        c[5] +
          this.arcLen * 0.5 +
          ((this.H - y) / Math.max(1, R)) * this.arcLen * 0.5,
      );
    if (y < R)
      return this.wrapS(c[7] + ((R - y) / Math.max(1, R)) * this.arcLen * 0.5);
    return this.wrapS(c[6] + (this.H - R - y));
  }

  cornerInfo(corner: FluidCorner): CornerInfo {
    const c = this.cum;
    const halfArc = this.arcLen * 0.5;
    switch (corner) {
      case "top-left":
        return {
          corner,
          hEdge: "top",
          vEdge: "left",
          x: 0,
          y: 0,
          nx: 1,
          ny: 1,
          dnx: Math.SQRT1_2,
          dny: Math.SQRT1_2,
          s: this.wrapS(c[7] + halfArc),
        };
      case "top-right":
        return {
          corner,
          hEdge: "top",
          vEdge: "right",
          x: this.W,
          y: 0,
          nx: -1,
          ny: 1,
          dnx: -Math.SQRT1_2,
          dny: Math.SQRT1_2,
          s: this.wrapS(c[1] + halfArc),
        };
      case "bottom-left":
        return {
          corner,
          hEdge: "bottom",
          vEdge: "left",
          x: 0,
          y: this.H,
          nx: 1,
          ny: -1,
          dnx: Math.SQRT1_2,
          dny: -Math.SQRT1_2,
          s: this.wrapS(c[5] + halfArc),
        };
      case "bottom-right":
        return {
          corner,
          hEdge: "bottom",
          vEdge: "right",
          x: this.W,
          y: this.H,
          nx: -1,
          ny: -1,
          dnx: -Math.SQRT1_2,
          dny: -Math.SQRT1_2,
          s: this.wrapS(c[3] + halfArc),
        };
    }
  }

  nearestCorner(
    px: number,
    py: number,
  ): CornerInfo & { dist: number; distX: number; distY: number } {
    const cx = clamp(px, 0, this.W);
    const cy = clamp(py, 0, this.H);
    const corners: FluidCorner[] = [
      "top-left",
      "top-right",
      "bottom-left",
      "bottom-right",
    ];
    let best = this.cornerInfo(corners[0]);
    let bestDx = Math.abs(cx - best.x);
    let bestDy = Math.abs(cy - best.y);
    let bestDist = Math.hypot(bestDx, bestDy);
    for (let i = 1; i < corners.length; i++) {
      const info = this.cornerInfo(corners[i]);
      const dx = Math.abs(cx - info.x);
      const dy = Math.abs(cy - info.y);
      const dist = Math.hypot(dx, dy);
      if (dist < bestDist) {
        best = info;
        bestDx = dx;
        bestDy = dy;
        bestDist = dist;
      }
    }
    return {
      ...best,
      dist: bestDist,
      distX: bestDx,
      distY: bestDy,
    };
  }
}

export interface FluidEdgeCallbacks {
  onPositionPersist: () => void;
  onCoverActivate: () => void;
  onExpandMinimized: () => void;
  onLyricSeek: (time: number) => void;
  isPlaylistOpen: () => boolean;
  isMinimized: () => boolean;
}

/** 管理悬浮卡片的边缘碰撞、停靠、展开动画和外置歌词。 */
export class FluidEdgeController {
  private readonly supported: boolean;
  private readonly elements: NMPv3RenderedElements;
  private readonly callbacks: FluidEdgeCallbacks;
  private readonly cleanups: Array<() => void> = [];

  private canvas: HTMLCanvasElement | null = null;
  private ctx: CanvasRenderingContext2D | null = null;
  private mistCanvas: HTMLCanvasElement | null = null;
  private mistCtx: CanvasRenderingContext2D | null = null;
  private grabPadEl: HTMLElement | null = null;
  private followPillEl: HTMLElement | null = null;
  private followMainEl: HTMLElement | null = null;
  private followSubEl: HTMLElement | null = null;

  private readonly perim: RoundedPerimeter;
  private dpr = 1;
  private readonly mistScale = 0.28;

  private baseW = 420;
  private baseH = 136;
  private isDeformingDom = false;
  private isMorphing = false;
  private enabled = false;
  private followLyricEnabled = true;
  private hasPositionInitialized = false;
  private hasUserPositioned = false;

  readonly posX: Spring1D;
  readonly posY: Spring1D;
  readonly squish = new Spring1D(0, 420, 28);
  readonly sink = new Spring1D(0, 290, 27);
  readonly ear = new Spring1D(0, 420, 28);
  readonly wrap = new Spring1D(0, 68, 15);
  readonly jelly = new Spring1D(0, 390, 19);
  private readonly pillX: Spring1D;
  private readonly pillY: Spring1D;

  private dockedTarget = false;
  private contactEdge: FluidEdgeSide | null = null;
  private contactCorner: FluidCorner | null = null;
  private touchingCorner: string | null = null;
  private touchedWalls = {
    top: false,
    right: false,
    bottom: false,
    left: false,
  };

  private gesture: "drag-player" | "drag-out" | null = null;
  private activePointerId: number | null = null;
  private pressTarget: HTMLElement | null = null;
  private grabOffsetX = 0;
  private grabOffsetY = 0;
  private pressStartX = 0;
  private pressStartY = 0;
  private pointerMoved = false;
  private pullStartedInCorner = false;

  private mistLevel = 0;
  private marqueeOrbitPhase = 0;
  private pullGatherGlow = 0;

  private lastDragX = 0;
  private lastDragY = 0;
  private lastDragTime = 0;
  private embedImpactSpeed = 120;
  private lockedEmbedSpeed = 0;
  private wrapFillRate = 0.85;
  private injectMomentum = 0;

  private anchorS = 0;
  private waveTime = 0;
  private hostLight = true;
  private audioPlaying = false;
  private currentTime = 0;
  private activeLyricText = "";
  private activeLyricSub = "";

  private rafId: number | null = null;
  private lastTickTime = 0;
  private lastPointerLyricSeekAt = 0;
  private resizeSettleTimer: number | null = null;
  private destroyed = false;

  private rgbStops: RgbTriplet[] = [
    [224, 118, 86],
    [230, 152, 106],
    [136, 178, 206],
    [156, 142, 214],
  ];

  constructor(
    elements: NMPv3RenderedElements,
    config: NMPv3Config,
    callbacks: FluidEdgeCallbacks,
  ) {
    this.elements = elements;
    this.callbacks = callbacks;
    const win = getWindow();
    const doc = getDocument();
    this.supported = Boolean(
      win &&
      doc?.body &&
      elements.root?.ownerDocument === doc &&
      typeof elements.root.getBoundingClientRect === "function",
    );

    const { W, H } = getViewportSize();
    this.perim = new RoundedPerimeter(W, H);
    const initCenter = this.defaultCenterForPosition(config.position, W, H);
    this.posX = new Spring1D(initCenter.x, 640, 38);
    this.posY = new Spring1D(initCenter.y, 640, 38);
    this.pillX = new Spring1D(initCenter.x, 220, 25);
    this.pillY = new Spring1D(Math.max(40, initCenter.y - 96), 220, 25);
    this.anchorS = this.perim.nearestExactWall(initCenter.x, initCenter.y).s;

    if (!this.supported) {
      return;
    }

    this.mountFloatingLayers();
    this.bindEvents();
    this.syncConfig(config);
  }

  isActive(): boolean {
    return this.supported && this.enabled;
  }

  isDockedInMarquee(): boolean {
    return this.supported && this.enabled && this.dockedTarget;
  }

  consumeRecentPointerLyricSeek(): boolean {
    if (Date.now() - this.lastPointerLyricSeekAt < 360) {
      this.lastPointerLyricSeekAt = 0;
      return true;
    }
    return false;
  }

  private defaultCenterForPosition(
    position: NMPv3Position,
    W: number,
    H: number,
  ): { x: number; y: number } {
    const margin = W <= 520 ? 8 : W <= 1024 ? 14 : 20;
    const hw = this.baseW * 0.5;
    const hh = this.baseH * 0.5;
    const leftX = clamp(margin + hw, hw + 8, W - hw - 8);
    const rightX = clamp(W - margin - hw, hw + 8, W - hw - 8);
    const topY = clamp(margin + hh, hh + 8, H - hh - 8);
    const bottomY = clamp(H - margin - hh, hh + 8, H - hh - 8);

    switch (position) {
      case "top-left":
        return { x: leftX, y: topY };
      case "top-right":
        return { x: rightX, y: topY };
      case "bottom-left":
        return { x: leftX, y: bottomY };
      default:
        return { x: rightX, y: bottomY };
    }
  }

  private mountFloatingLayers(): void {
    const doc = getDocument();
    if (!doc?.body) return;

    const canvas = doc.createElement("canvas");
    canvas.className = c.edgeCanvas;
    canvas.setAttribute("aria-hidden", "true");
    this.canvas = canvas;

    try {
      this.ctx = canvas.getContext("2d");
      const mist = doc.createElement("canvas");
      this.mistCanvas = mist;
      this.mistCtx = mist.getContext("2d");
    } catch {
      this.ctx = null;
      this.mistCtx = null;
    }

    const grabPad = doc.createElement("div");
    grabPad.className = c.edgeGrabPad;
    grabPad.setAttribute("aria-hidden", "true");
    grabPad.dataset.active = "false";
    this.grabPadEl = grabPad;

    const pill = doc.createElement("div");
    pill.className = c.followLyric;
    pill.setAttribute("aria-hidden", "true");
    const dot = doc.createElement("span");
    dot.className = c.followLyricDot;
    const body = doc.createElement("div");
    body.className = c.followLyricBody;
    const main = doc.createElement("div");
    main.className = c.followLyricMain;
    const sub = doc.createElement("div");
    sub.className = c.followLyricSub;
    sub.hidden = true;
    body.append(main, sub);
    pill.append(dot, body);

    this.followPillEl = pill;
    this.followMainEl = main;
    this.followSubEl = sub;

    doc.body.append(canvas, grabPad, pill);
    this.resizeCanvas();
  }

  private measureNaturalSize(): void {
    if (this.isDeformingDom || this.dockedTarget) {
      return;
    }
    const root = this.elements.root;
    const rect = root.getBoundingClientRect();
    const w = rect.width || root.offsetWidth;
    const h = rect.height || root.offsetHeight;
    if (w > 24 && h > 24) {
      this.baseW = w;
      this.baseH = h;
    }
  }

  private safeRestPads(desiredPad: number): { padX: number; padY: number } {
    const { w, h } = this.currentExtents();
    const maxPadX = Math.max(0, (this.perim.W - w) * 0.5);
    const maxPadY = Math.max(0, (this.perim.H - h) * 0.5);
    return {
      padX: Math.min(desiredPad, maxPadX),
      padY: Math.min(desiredPad, maxPadY),
    };
  }

  private syncPositionFromDom(force = false): void {
    if (this.hasPositionInitialized && !force) return;
    const rect = this.elements.root.getBoundingClientRect();
    if (rect.width > 24 && rect.height > 24) {
      this.baseW = rect.width;
      this.baseH = rect.height;
      const cx = rect.left + rect.width * 0.5;
      const cy = rect.top + rect.height * 0.5;
      this.posX.setImmediate(cx);
      this.posY.setImmediate(cy);
      if (!this.hasPositionInitialized) {
        this.pillX.setImmediate(cx);
        const preferAbove = cy + rect.height * 0.5 + 58 > this.perim.H;
        this.pillY.setImmediate(
          preferAbove
            ? cy - rect.height * 0.5 - 30
            : cy + rect.height * 0.5 + 30,
        );
      }
      this.hasPositionInitialized = true;
    }
  }

  setCenterFromLeftTop(left: number, top: number): void {
    if (!this.supported) return;
    this.measureNaturalSize();
    const cx = left + this.baseW * 0.5;
    const cy = top + this.baseH * 0.5;
    this.posX.setImmediate(cx);
    this.posY.setImmediate(cy);
    this.pillX.target = cx;
    this.hasPositionInitialized = true;
    this.hasUserPositioned = true;
    this.applyDomAtRest();
    this.ensureLoop();
  }

  hasCustomPosition(): boolean {
    return this.hasUserPositioned;
  }

  /** 卡片与唱片切换期间，由切换动画负责写入根元素样式 */
  setMorphing(active: boolean): void {
    this.isMorphing = active;
    if (active) {
      this.contactEdge = null;
      this.contactCorner = null;
      this.touchingCorner = null;
      this.squish.setImmediate(0);
      this.ear.setImmediate(0);
      this.jelly.setImmediate(0);
      if (this.isDeformingDom) {
        this.clearDeformStyles();
      }
      if (this.resizeSettleTimer !== null) {
        getWindow()?.clearTimeout(this.resizeSettleTimer);
        this.resizeSettleTimer = null;
      }
    }
  }

  /** 切换结束后立即将流体层的尺寸和中心坐标更新为最终值 */
  syncMorphResult(
    left: number,
    top: number,
    width: number,
    height: number,
    userPositioned: boolean,
  ): void {
    this.isMorphing = false;
    if (!this.supported || !this.enabled || this.dockedTarget) {
      return;
    }
    if (width > 24 && height > 24) {
      this.baseW = width;
      this.baseH = height;
    }
    const cx = left + this.baseW * 0.5;
    const cy = top + this.baseH * 0.5;
    this.posX.setImmediate(cx);
    this.posY.setImmediate(cy);
    this.pillX.target = cx;
    this.hasPositionInitialized = true;
    this.hasUserPositioned = userPositioned;
    this.elements.root.dataset.side =
      cx < this.perim.W * 0.5 ? "left" : "right";
    this.ensureLoop();
  }

  resetUserPosition(): void {
    this.hasUserPositioned = false;
    this.hasPositionInitialized = false;
    if (!this.supported) return;
    this.resetFluidState();
  }

  getLeftTop(): { left: number; top: number } | null {
    if (
      !this.supported ||
      !this.hasUserPositioned ||
      !this.hasPositionInitialized ||
      this.dockedTarget
    ) {
      return null;
    }
    return {
      left: Math.round(this.posX.x - this.baseW * 0.5),
      top: Math.round(this.posY.x - this.baseH * 0.5),
    };
  }

  notifyLayoutChange(): void {
    if (
      !this.supported ||
      !this.enabled ||
      this.dockedTarget ||
      this.gesture ||
      this.isMorphing
    ) {
      return;
    }
    const clampToSafeBounds = () => {
      if (
        this.destroyed ||
        !this.enabled ||
        this.dockedTarget ||
        this.gesture ||
        this.isMorphing
      ) {
        return;
      }
      this.clearDeformStyles();
      this.measureNaturalSize();
      if (this.hasUserPositioned && this.hasPositionInitialized) {
        const { W, H } = getViewportSize();
        const { hw, hh } = this.currentExtents();
        const { padX, padY } = this.safeRestPads(W <= 520 ? 8 : 16);
        this.posX.target = clamp(
          this.posX.target,
          hw + padX,
          Math.max(hw + padX, W - hw - padX),
        );
        this.posY.target = clamp(
          this.posY.target,
          hh + padY,
          Math.max(hh + padY, H - hh - padY),
        );
        this.applyDomAtRest();
        this.ensureLoop();
      } else {
        this.syncPositionFromDom(true);
      }
    };

    clampToSafeBounds();
    const win = getWindow();
    if (win) {
      if (this.resizeSettleTimer !== null) {
        win.clearTimeout(this.resizeSettleTimer);
      }
      this.resizeSettleTimer = win.setTimeout(() => {
        this.resizeSettleTimer = null;
        clampToSafeBounds();
      }, 310);
    }
  }

  syncConfig(config: NMPv3Config): void {
    if (!this.supported) return;

    const isFloatingDraggable =
      config.fluidEdge &&
      config.draggable &&
      config.position !== "static" &&
      config.embedMode !== "article";
    const wasEnabled = this.enabled;
    const wasFollowLyricEnabled = this.followLyricEnabled;
    this.enabled = isFloatingDraggable;
    this.followLyricEnabled =
      config.followLyrics && supportsFollowLyrics(config);

    if (!this.enabled) {
      if (wasEnabled) {
        this.resetFluidState();
      }
      if (this.canvas) this.canvas.hidden = true;
      if (this.grabPadEl) {
        this.grabPadEl.hidden = true;
        this.grabPadEl.dataset.active = "false";
      }
    } else {
      if (this.canvas) this.canvas.hidden = false;
      if (this.grabPadEl) this.grabPadEl.hidden = false;
      const win = getWindow();
      win?.requestAnimationFrame(() => {
        if (this.destroyed || !this.enabled) return;
        this.syncPositionFromDom(false);
        this.ensureLoop();
      });
    }

    this.refreshFollowPillVisibility();
    if (
      !wasFollowLyricEnabled &&
      this.followLyricEnabled &&
      this.activeLyricText
    ) {
      this.updateFollowLyricPill(0, true);
      this.ensureLoop();
    }
  }

  syncPalette(palette: DerivedPalette): void {
    if (!this.supported) return;
    this.hostLight = palette.scheme === "light";
    const fc = palette.fluidColors;
    this.rgbStops = [fc.c1, fc.c2, fc.c3, fc.c4];

    if (this.followPillEl) {
      this.followPillEl.dataset.scheme = palette.scheme;
      this.followPillEl.style.setProperty(
        "--nmpv3-fl-accent",
        palette.variables.accent,
      );
      this.followPillEl.style.setProperty(
        "--nmpv3-fl-text",
        palette.variables.text,
      );
      this.followPillEl.style.setProperty(
        "--nmpv3-fl-muted",
        palette.variables.muted,
      );
      if (palette.variables["surface-elevated"]) {
        this.followPillEl.style.setProperty(
          "--nmpv3-fl-bg",
          palette.variables["surface-elevated"],
        );
      }
      if (palette.variables.border) {
        this.followPillEl.style.setProperty(
          "--nmpv3-fl-border",
          palette.variables.border,
        );
      }
    }

    if (this.enabled && (this.dockedTarget || this.mistLevel > 0.01)) {
      this.ensureLoop();
    }
  }

  syncPlayback(isPlaying: boolean, currentTime: number): void {
    this.audioPlaying = isPlaying;
    this.currentTime = currentTime;
    if (this.followPillEl) {
      this.followPillEl.dataset.playing = String(isPlaying);
    }
    if (this.supported && (this.dockedTarget || this.followLyricEnabled)) {
      this.ensureLoop();
    }
  }

  syncLyric(lyric: NMPv3LyricLine | null): void {
    if (!this.supported) return;
    const nextMain = lyric?.text?.trim() ?? "";
    const nextSub = lyric?.translation?.trim() ?? "";
    if (nextMain === this.activeLyricText && nextSub === this.activeLyricSub) {
      return;
    }
    this.activeLyricText = nextMain;
    this.activeLyricSub = nextSub;

    if (this.followMainEl) {
      this.followMainEl.textContent = nextMain;
    }
    if (this.followSubEl) {
      this.followSubEl.textContent = nextSub;
      this.followSubEl.hidden = !nextSub;
    }
    const wasHidden =
      !this.followPillEl || this.followPillEl.dataset.visible !== "true";
    this.refreshFollowPillVisibility();
    if (this.followLyricEnabled && nextMain) {
      this.updateFollowLyricPill(0, wasHidden);
      this.ensureLoop();
    }
  }

  refreshFollowPillVisibility(): void {
    if (!this.followPillEl) return;
    const shouldShow =
      this.followLyricEnabled &&
      this.activeLyricText.length > 0 &&
      !this.callbacks.isPlaylistOpen();
    this.followPillEl.dataset.visible = String(shouldShow);
    if (!shouldShow) {
      this.followPillEl.style.opacity = "0";
    } else if (
      this.followPillEl.style.opacity === "0" &&
      !this.isBottomBusy()
    ) {
      this.followPillEl.style.opacity = "1";
    }
  }

  private isBottomBusy(): boolean {
    const sinkVal = clamp(this.sink.x, 0, 1);
    const touchesBottom =
      this.contactEdge === "bottom" ||
      this.contactCorner === "bottom-left" ||
      this.contactCorner === "bottom-right";
    return (
      touchesBottom &&
      Math.abs(this.posX.x - this.perim.W * 0.5) < 340 &&
      (!this.dockedTarget || this.gesture !== null || sinkVal < 0.94)
    );
  }

  private computeBeatEnergy(): number {
    if (!this.audioPlaying) return 0;
    const t = this.waveTime;
    const pulseA = Math.pow(0.5 + 0.5 * Math.sin(t * 4.2), 2.2);
    const pulseB = Math.pow(0.5 + 0.5 * Math.sin(t * 2.15 + 1.1), 1.8);
    return clamp(0.18 + 0.42 * pulseA + 0.22 * pulseB, 0, 0.85);
  }

  private currentExtents(): { w: number; h: number; hw: number; hh: number } {
    return {
      w: this.baseW,
      h: this.baseH,
      hw: this.baseW * 0.5,
      hh: this.baseH * 0.5,
    };
  }

  private squishedExtents(
    target: FluidEdgeSide | FluidCorner | null,
    squishVal: number,
  ): { effW: number; effH: number; scaleX: number; scaleY: number } {
    const { w, h } = this.currentExtents();
    const sq = clamp(squishVal, 0, 1);
    if (!target || sq <= 0.001) {
      return { effW: w, effH: h, scaleX: 1, scaleY: 1 };
    }
    if (isFluidCorner(target)) {
      const scaleX = 1 - 0.16 * sq;
      const scaleY = 1 - 0.16 * sq;
      return {
        effW: w * scaleX,
        effH: h * scaleY,
        scaleX,
        scaleY,
      };
    }
    const isHoriz = target === "top" || target === "bottom";
    const scaleX = isHoriz ? 1 + 0.085 * sq : 1 - 0.24 * sq;
    const scaleY = isHoriz ? 1 - 0.25 * sq : 1 + 0.095 * sq;
    return {
      effW: w * scaleX,
      effH: h * scaleY,
      scaleX,
      scaleY,
    };
  }

  private wallDimensionsForEdge(edge: FluidEdgeSide): {
    isHorizontal: boolean;
    paraSpan: number;
    perpDepth: number;
    pullSpan: number;
  } {
    const { w, h } = this.currentExtents();
    const isHorizontal = edge === "top" || edge === "bottom";
    return {
      isHorizontal,
      paraSpan: isHorizontal ? w : h,
      perpDepth: isHorizontal ? h : w,
      pullSpan: isHorizontal
        ? Math.max(126, h * 0.96)
        : Math.max(176, w * 0.54),
    };
  }

  private cornerPullSpan(): number {
    const { w, h } = this.currentExtents();
    return Math.max(142, Math.hypot(w, h) * 0.42);
  }

  private resizeCanvas(): void {
    if (!this.canvas || !this.mistCanvas) return;
    const win = getWindow();
    this.dpr = Math.min(win?.devicePixelRatio || 1, 2);
    const { W, H } = getViewportSize();
    this.canvas.width = Math.round(W * this.dpr);
    this.canvas.height = Math.round(H * this.dpr);
    this.mistCanvas.width = Math.max(1, Math.round(W * this.mistScale));
    this.mistCanvas.height = Math.max(1, Math.round(H * this.mistScale));

    const oldTotal = this.perim.total || 1;
    const ratio = this.anchorS / oldTotal;
    this.perim.update(W, H);
    this.anchorS = ratio * this.perim.total;

    if (
      this.enabled &&
      this.hasUserPositioned &&
      this.hasPositionInitialized &&
      !this.dockedTarget &&
      !this.gesture &&
      this.sink.target < 0.02
    ) {
      this.measureNaturalSize();
      const { hw, hh } = this.currentExtents();
      const { padX, padY } = this.safeRestPads(W <= 520 ? 8 : 16);
      this.posX.target = clamp(
        this.posX.target,
        hw + padX,
        Math.max(hw + padX, W - hw - padX),
      );
      this.posY.target = clamp(
        this.posY.target,
        hh + padY,
        Math.max(hh + padY, H - hh - padY),
      );
      this.ensureLoop();
    }
  }

  private isInteractiveInsidePlayer(target: EventTarget | null): boolean {
    if (!(target instanceof Element)) return false;
    return Boolean(
      target.closest(
        `input, textarea, select, a, .${c.controls}, .${c.tools}, .${c.progressTrack}, .${c.volumeTrack}, .${c.playlistPanel}`,
      ),
    );
  }

  private isInteractiveHostElement(target: EventTarget | null): boolean {
    if (!(target instanceof Element)) return false;
    if (
      this.grabPadEl &&
      (target === this.grabPadEl || this.grabPadEl.contains(target))
    ) {
      return false;
    }
    return Boolean(
      target.closest(
        "button, a, input, textarea, select, [role='button'], [contenteditable='true']",
      ),
    );
  }

  private bindEvents(): void {
    const win = getWindow();
    if (!win) return;

    const listen = (
      el: EventTarget | null | undefined,
      type: string,
      fn: EventListener,
      opts?: AddEventListenerOptions,
    ) => {
      if (!el) return;
      el.addEventListener(type, fn, opts);
      this.cleanups.push(() => el.removeEventListener(type, fn, opts));
    };

    listen(win, "resize", () => this.resizeCanvas());

    // 从播放器开始拖动
    listen(this.elements.root, "pointerdown", (raw) => {
      const e = raw as PointerEvent;
      if (
        !this.enabled ||
        this.isMorphing ||
        e.button !== 0 ||
        this.callbacks.isPlaylistOpen()
      ) {
        return;
      }

      if (
        !this.callbacks.isMinimized() &&
        this.sink.x < 0.2 &&
        this.isInteractiveInsidePlayer(e.target)
      ) {
        return;
      }

      if (!this.hasUserPositioned) {
        this.syncPositionFromDom(true);
      } else {
        this.measureNaturalSize();
      }
      this.hasUserPositioned = true;

      this.pressTarget = e.target instanceof HTMLElement ? e.target : null;
      this.gesture = "drag-player";
      this.dockedTarget = false;
      this.activePointerId = e.pointerId;
      this.pressStartX = e.clientX;
      this.pressStartY = e.clientY;
      this.pointerMoved = false;
      this.grabOffsetX = e.clientX - this.posX.x;
      this.grabOffsetY = e.clientY - this.posY.x;
      this.lastDragX = e.clientX;
      this.lastDragY = e.clientY;
      this.lastDragTime = win.performance.now();
      this.embedImpactSpeed = 60;
      this.lockedEmbedSpeed = 0;

      this.posX.stiffness = 700;
      this.posX.damping = 42;
      this.posY.stiffness = 700;
      this.posY.damping = 42;

      this.elements.root.dataset.dragging = "true";
      this.elements.root.dataset.fluidManaged = "true";
      this.elements.root.classList.add(sc.dragging, sc.userPositioned);
      try {
        this.elements.root.setPointerCapture?.(e.pointerId);
      } catch {
        // 合成事件忽略
      }
      e.preventDefault();
      this.ensureLoop();
    });

    // 从视口边缘或角落拉出已停靠的播放器
    const beginDragOut = (e: PointerEvent) => {
      if (!this.enabled || e.button !== 0) return;
      if (!this.dockedTarget && this.wrap.x < 0.15) return;

      const cornerHit = this.perim.nearestCorner(e.clientX, e.clientY);
      const inCornerZone = cornerHit.distX < 56 && cornerHit.distY < 56;
      const hit = this.perim.nearestExactWall(e.clientX, e.clientY);

      this.hasUserPositioned = true;
      this.gesture = "drag-out";
      this.activePointerId = e.pointerId;
      this.pressStartX = e.clientX;
      this.pressStartY = e.clientY;
      this.pointerMoved = false;
      this.pullStartedInCorner = inCornerZone;
      this.pullGatherGlow = 1.0;

      this.squish.setImmediate(1.0);
      this.sink.setImmediate(1.0);
      this.ear.setImmediate(1.0);

      if (inCornerZone) {
        this.contactCorner = cornerHit.corner;
        this.contactEdge = null;
        this.anchorS = cornerHit.s;
        const { effW, effH } = this.squishedExtents(cornerHit.corner, 1.0);
        this.posX.setImmediate(cornerHit.x - cornerHit.nx * (effW * 0.5 + 2));
        this.posY.setImmediate(cornerHit.y - cornerHit.ny * (effH * 0.5 + 2));
      } else {
        this.contactCorner = null;
        this.contactEdge = hit.edge;
        this.anchorS = hit.s;
        const { effW, effH } = this.squishedExtents(hit.edge, 1.0);
        const isHoriz = hit.edge === "top" || hit.edge === "bottom";
        const perpSquished = isHoriz ? effH : effW;
        const clampedX = clamp(
          e.clientX,
          effW * 0.5 + 6,
          this.perim.W - effW * 0.5 - 6,
        );
        const clampedY = clamp(
          e.clientY,
          effH * 0.5 + 6,
          this.perim.H - effH * 0.5 - 6,
        );
        const startX = isHoriz
          ? clampedX
          : hit.x - hit.nx * (perpSquished * 0.5 + 2);
        const startY = isHoriz
          ? hit.y - hit.ny * (perpSquished * 0.5 + 2)
          : clampedY;
        this.posX.setImmediate(startX);
        this.posY.setImmediate(startY);
      }

      if (this.grabPadEl) {
        this.grabPadEl.dataset.pulling = "true";
        try {
          this.grabPadEl.setPointerCapture?.(e.pointerId);
        } catch {
          // ignore
        }
      }
      e.preventDefault();
      this.ensureLoop();
    };

    listen(this.grabPadEl, "pointerdown", (raw) =>
      beginDragOut(raw as PointerEvent),
    );

    // 触屏没有悬停事件。跑马灯常驻时，允许从视口边缘 34px 内开始拖出
    listen(win, "pointerdown", (raw) => {
      const e = raw as PointerEvent;
      if (
        !this.enabled ||
        this.gesture !== null ||
        !this.dockedTarget ||
        e.button !== 0 ||
        this.isInteractiveHostElement(e.target)
      ) {
        return;
      }
      const cornerHit = this.perim.nearestCorner(e.clientX, e.clientY);
      const hit = this.perim.nearestExactWall(e.clientX, e.clientY);
      if (hit.dist < 34 || (cornerHit.distX < 52 && cornerHit.distY < 52)) {
        beginDragOut(e);
      }
    });

    listen(
      win,
      "pointermove",
      (raw) => {
        const e = raw as PointerEvent;
        if (!this.enabled) return;
        this.handlePointerMove(e.clientX, e.clientY, e.pointerId, e.target);
      },
      { passive: true },
    );

    const endPointer = (raw: Event) => {
      const e = raw as PointerEvent;
      if (
        this.activePointerId !== null &&
        e.pointerId !== this.activePointerId
      ) {
        return;
      }
      if (!this.gesture) return;
      this.handlePointerUp(e.clientX, e.clientY);
    };

    listen(win, "pointerup", endPointer);
    listen(win, "pointercancel", endPointer);
  }

  private computeRawEdgeGaps(
    desiredX: number,
    desiredY: number,
  ): Record<FluidEdgeSide, number> {
    const { hw, hh } = this.currentExtents();
    const W = this.perim.W;
    const H = this.perim.H;
    return {
      top: desiredY - hh,
      right: W - (desiredX + hw),
      bottom: H - (desiredY + hh),
      left: desiredX - hw,
    };
  }

  private handlePointerMove(
    clientX: number,
    clientY: number,
    pointerId: number,
    eventTarget: EventTarget | null,
  ): void {
    // 悬停时只更新透明拖拽区的位置
    if (!this.gesture) {
      if (this.dockedTarget && this.grabPadEl) {
        const cornerHit = this.perim.nearestCorner(clientX, clientY);
        const inCornerZone = cornerHit.distX < 56 && cornerHit.distY < 56;
        const hit = this.perim.nearestExactWall(clientX, clientY);
        if (inCornerZone && !this.isInteractiveHostElement(eventTarget)) {
          this.grabPadEl.dataset.active = "true";
          this.grabPadEl.style.left = `${cornerHit.x + cornerHit.nx * 12 - 48}px`;
          this.grabPadEl.style.top = `${cornerHit.y + cornerHit.ny * 12 - 48}px`;
        } else if (
          hit.dist < 42 &&
          !this.isInteractiveHostElement(eventTarget)
        ) {
          this.grabPadEl.dataset.active = "true";
          this.grabPadEl.style.left = `${hit.x - 48}px`;
          this.grabPadEl.style.top = `${hit.y - 48}px`;
        } else {
          this.grabPadEl.dataset.active = "false";
        }
      } else if (this.grabPadEl) {
        this.grabPadEl.dataset.active = "false";
      }
      return;
    }

    if (this.activePointerId !== null && pointerId !== this.activePointerId) {
      return;
    }

    if (
      Math.hypot(clientX - this.pressStartX, clientY - this.pressStartY) > 6
    ) {
      this.pointerMoved = true;
    }

    if (this.gesture === "drag-player") {
      this.updateDragPlayer(clientX, clientY);
    } else if (this.gesture === "drag-out") {
      this.updateDragOut(clientX, clientY);
    }
    this.ensureLoop();
  }

  /** 停靠时按压入边缘的速度设置跑马灯动画参数 */
  applyEmbedSpeedToWrap(
    rawSpeedPx: number,
    triggerImpulse = false,
  ): { spd: number; u: number; curved: number; wrapFillRate: number } {
    const dyn = computeEmbedWrapDynamics(rawSpeedPx);
    this.wrapFillRate = dyn.wrapFillRate;
    this.wrap.stiffness = dyn.stiffness;
    this.wrap.damping = dyn.damping;
    if (triggerImpulse) {
      this.injectMomentum = Math.max(this.injectMomentum, dyn.impulse);
      this.mistLevel = Math.max(this.mistLevel, dyn.mistBoost);
    }
    return {
      spd: dyn.spd,
      u: dyn.u,
      curved: dyn.curved,
      wrapFillRate: dyn.wrapFillRate,
    };
  }

  private updateDragPlayer(clientX: number, clientY: number): void {
    const now = getWindow()?.performance.now() ?? Date.now();
    const dragDt = clamp((now - this.lastDragTime) / 1000, 0.002, 0.12);
    const ptrVx = (clientX - this.lastDragX) / dragDt;
    const ptrVy = (clientY - this.lastDragY) / dragDt;
    this.lastDragX = clientX;
    this.lastDragY = clientY;
    this.lastDragTime = now;

    const rawDesiredX = clientX - this.grabOffsetX;
    const desiredY = clientY - this.grabOffsetY;
    const W = this.perim.W;
    const H = this.perim.H;
    const { w, hw, hh } = this.currentExtents();
    const narrowHoriz = W - w <= 36;
    let desiredX = rawDesiredX;

    // 卡片接近视口宽度时，手指进入左右触边区之前保留水平边距，避免斜向拖动误触停靠
    if (narrowHoriz) {
      const { padX } = this.safeRestPads(8);
      const bezelZone = 48;
      if (clientX < bezelZone) {
        const prog = bezelZone - clientX;
        const overPx =
          prog <= 12
            ? (prog / 12) * WALL_RESIST_PX
            : WALL_RESIST_PX + ((prog - 12) / 32) * 36;
        desiredX = hw - overPx;
      } else if (W - clientX < bezelZone) {
        const prog = bezelZone - (W - clientX);
        const overPx =
          prog <= 12
            ? (prog / 12) * WALL_RESIST_PX
            : WALL_RESIST_PX + ((prog - 12) / 32) * 36;
        desiredX = W - hw + overPx;
      } else {
        desiredX = clamp(
          rawDesiredX,
          hw + padX,
          Math.max(hw + padX, W - hw - padX),
        );
      }
    }

    const gaps = this.computeRawEdgeGaps(desiredX, desiredY);

    this.touchedWalls = {
      top: gaps.top <= 0,
      right: gaps.right <= 0,
      bottom: gaps.bottom <= 0,
      left: gaps.left <= 0,
    };

    const touchH = this.touchedWalls.top
      ? "TOP"
      : this.touchedWalls.bottom
        ? "BOTTOM"
        : "";
    const touchV = this.touchedWalls.left
      ? "LEFT"
      : this.touchedWalls.right
        ? "RIGHT"
        : "";
    this.touchingCorner = touchH && touchV ? `${touchH}-${touchV}` : null;

    const over: Record<FluidEdgeSide, number> = {
      top: Math.max(0, -gaps.top),
      right: Math.max(0, -gaps.right),
      bottom: Math.max(0, -gaps.bottom),
      left: Math.max(0, -gaps.left),
    };

    const hTouchSide: "top" | "bottom" | null = this.touchedWalls.top
      ? "top"
      : this.touchedWalls.bottom
        ? "bottom"
        : null;
    const vTouchSide: "left" | "right" | null = this.touchedWalls.left
      ? "left"
      : this.touchedWalls.right
        ? "right"
        : null;

    // 卡片与各边都还有间距时保持普通圆角
    if (!hTouchSide && !vTouchSide) {
      const minGap = Math.min(gaps.top, gaps.right, gaps.bottom, gaps.left);
      if (minGap > 28) {
        this.embedImpactSpeed = clamp(
          Math.hypot(ptrVx, ptrVy) * 0.65,
          50,
          1800,
        );
        this.lockedEmbedSpeed = 0;
      }
      this.contactEdge = null;
      this.contactCorner = null;
      this.squish.target = 0;
      this.sink.target = 0;
      this.ear.target = 0;
      if (!this.dockedTarget) {
        this.wrap.target = 0;
      }
      this.posX.target = desiredX;
      this.posY.target = desiredY;
      return;
    }

    // 角落停靠的进入和退出阈值不同，避免在单边与角落之间反复切换
    if (hTouchSide && vTouchSide) {
      const candCorner = `${hTouchSide}-${vTouchSide}` as FluidCorner;
      const minOverBoth = Math.min(over[hTouchSide], over[vTouchSide]);
      const diagOver = Math.hypot(over[hTouchSide], over[vTouchSide]);
      if (
        this.contactCorner === candCorner ||
        minOverBoth >= 3 ||
        (diagOver <= WALL_RESIST_PX && minOverBoth > 0) ||
        (!this.contactEdge && minOverBoth >= 1.5)
      ) {
        this.contactCorner = candCorner;
        this.contactEdge = null;
      }
    } else if (this.contactCorner) {
      const curCi = this.perim.cornerInfo(this.contactCorner);
      const keepHysteresis =
        gaps[curCi.hEdge] <= 10 &&
        gaps[curCi.vEdge] <= 10 &&
        (over[curCi.hEdge] > 0 || over[curCi.vEdge] > 0);
      if (!keepHysteresis) {
        this.contactCorner = null;
      }
    }

    // 同时接触两边时，沿角落的对角方向压入
    if (this.contactCorner) {
      const ci = this.perim.cornerInfo(this.contactCorner);
      const overV = over[ci.vEdge];
      const overH = over[ci.hEdge];
      const cornerOver = Math.hypot(overV, overH);

      const intoCornerSpeed = Math.max(0, -(ptrVx * ci.dnx + ptrVy * ci.dny));
      if (intoCornerSpeed > this.embedImpactSpeed) {
        this.embedImpactSpeed = lerp(
          this.embedImpactSpeed,
          intoCornerSpeed,
          0.92,
        );
      } else if (this.lockedEmbedSpeed <= 0) {
        this.embedImpactSpeed = lerp(
          this.embedImpactSpeed,
          Math.max(45, intoCornerSpeed),
          1 - Math.exp(-dragDt * 3.6),
        );
      }

      // 压入距离处于角落阻力阈值内
      if (cornerOver <= WALL_RESIST_PX && !this.dockedTarget) {
        this.squish.target = (cornerOver / WALL_RESIST_PX) * 0.06;
        this.sink.target = 0;
        this.ear.target = 0;
        this.wrap.target = 0;
        this.lockedEmbedSpeed = 0;
        this.posX.target = clamp(desiredX, hw, W - hw);
        this.posY.target = clamp(desiredY, hh, H - hh);
        return;
      }

      const maxOverV = Math.max(0, hw + ci.nx * this.grabOffsetX);
      const maxOverH = Math.max(0, hh + ci.ny * this.grabOffsetY);
      const maxCornerOver = Math.hypot(maxOverV, maxOverH);
      const cursorDistToCorner = Math.hypot(clientX - ci.x, clientY - ci.y);
      const pushPastResist = Math.max(0, cornerOver - WALL_RESIST_PX);
      const cornerDeepSpan = clamp(maxCornerOver - WALL_RESIST_PX - 6, 30, 165);
      const rawDeepU = clamp(pushPastResist / cornerDeepSpan, 0, 1);
      const cursorBoost =
        cursorDistToCorner < 28 ? smoothstep(28, 8, cursorDistToCorner) : 0;
      const deepU = Math.max(rawDeepU, cursorBoost);

      const squishRatio = clamp(deepU / 0.36, 0, 1);
      const sinkRatio = clamp((deepU - 0.36) / 0.64, 0, 1);

      if (sinkRatio >= 0.88 && this.lockedEmbedSpeed <= 0) {
        this.lockedEmbedSpeed = Math.max(45, this.embedImpactSpeed);
      } else if (sinkRatio < 0.75) {
        this.lockedEmbedSpeed = 0;
      }

      this.squish.target = Math.max(0.06, squishRatio);
      this.ear.target = smoothstep(0.16, 0.78, squishRatio);
      this.sink.target = sinkRatio;
      this.anchorS = ci.s;

      const { effW, effH } = this.squishedExtents(ci.corner, squishRatio);
      const totalOver = Math.max(1, overV + overH);
      const shareV = overV / totalOver;
      const shareH = overH / totalOver;
      const biasV = lerp(
        1,
        clamp(0.88 + shareV * 0.24, 0.88, 1.12),
        1 - sinkRatio,
      );
      const biasH = lerp(
        1,
        clamp(0.88 + shareH * 0.24, 0.88, 1.12),
        1 - sinkRatio,
      );
      const sinkX = clamp(sinkRatio * biasV, 0, 1);
      const sinkY = clamp(sinkRatio * biasH, 0, 1);
      const visW = effW * (1 - sinkX);
      const visH = effH * (1 - sinkY);

      this.posX.target = ci.x + ci.nx * (visW - effW * 0.5);
      this.posY.target = ci.y + ci.ny * (visH - effH * 0.5);

      const activeSpeed =
        this.lockedEmbedSpeed > 0
          ? this.lockedEmbedSpeed
          : this.embedImpactSpeed;

      if (!this.dockedTarget) {
        const { u } = this.applyEmbedSpeedToWrap(activeSpeed, false);
        const dropletSeed =
          smoothstep(0.52, 1.0, squishRatio) * 0.035 +
          sinkRatio * lerp(0.12, 0.44, u);
        this.wrap.target = dropletSeed;
        this.mistLevel = Math.max(
          this.mistLevel,
          smoothstep(0.3, 1.0, deepU) * lerp(0.66, 0.92, u),
        );
      }

      if (
        sinkRatio >= 0.96 &&
        (cursorDistToCorner < 16 || deepU >= 0.985) &&
        !this.dockedTarget
      ) {
        this.dockedTarget = true;
        this.applyEmbedSpeedToWrap(activeSpeed, true);
        this.wrap.target = 1.0;
        this.elements.root.classList.add(sc.dockWrapped);
      } else if (sinkRatio < 0.88 && this.dockedTarget) {
        this.dockedTarget = false;
        this.elements.root.classList.remove(sc.dockWrapped);
      }
      return;
    }

    // 单边接触
    if (!this.contactEdge || gaps[this.contactEdge] > 2) {
      let bestEdge: FluidEdgeSide = "right";
      let bestOver = -1;
      for (const k of ["top", "right", "bottom", "left"] as const) {
        if (over[k] > bestOver) {
          bestOver = over[k];
          bestEdge = k;
        }
      }
      this.contactEdge = bestEdge;
    }

    const edge = this.contactEdge;
    const mainOver = over[edge];
    const wall = this.perim.wallInfoForEdge(edge, desiredX, desiredY);

    const intoWallSpeed = Math.max(0, -(ptrVx * wall.nx + ptrVy * wall.ny));
    if (intoWallSpeed > this.embedImpactSpeed) {
      this.embedImpactSpeed = lerp(this.embedImpactSpeed, intoWallSpeed, 0.92);
    } else if (this.lockedEmbedSpeed <= 0) {
      this.embedImpactSpeed = lerp(
        this.embedImpactSpeed,
        Math.max(45, intoWallSpeed),
        1 - Math.exp(-dragDt * 3.6),
      );
    }

    // 压入距离处于单边阻力阈值内
    if (mainOver <= WALL_RESIST_PX && !this.dockedTarget) {
      this.squish.target = (mainOver / WALL_RESIST_PX) * 0.06;
      this.sink.target = 0;
      this.ear.target = 0;
      this.wrap.target = 0;
      this.lockedEmbedSpeed = 0;

      this.posX.target = clamp(desiredX, hw, W - hw);
      this.posY.target = clamp(desiredY, hh, H - hh);
      return;
    }

    // 越过边缘阻力阈值后，卡片开始压缩并进入停靠动画。
    const halfTowardWall = Math.abs(wall.nx) * hw + Math.abs(wall.ny) * hh;
    const rawThresholdDist =
      halfTowardWall +
      wall.nx * this.grabOffsetX +
      wall.ny * this.grabOffsetY -
      WALL_RESIST_PX;
    const cursorDistToEdge = Math.max(
      0,
      (clientX - wall.x) * wall.nx + (clientY - wall.y) * wall.ny,
    );
    const pushPastResist = Math.max(0, mainOver - WALL_RESIST_PX);
    const isHorizWall = edge === "top" || edge === "bottom";
    const deepSpan =
      narrowHoriz && !isHorizWall ? 34 : clamp(rawThresholdDist - 5, 34, 145);
    const deepU = clamp(pushPastResist / deepSpan, 0, 1);

    const squishRatio = clamp(deepU / 0.38, 0, 1);
    const sinkRatio = clamp((deepU - 0.38) / 0.62, 0, 1);

    if (sinkRatio >= 0.88 && this.lockedEmbedSpeed <= 0) {
      this.lockedEmbedSpeed = Math.max(45, this.embedImpactSpeed);
    } else if (sinkRatio < 0.75) {
      this.lockedEmbedSpeed = 0;
    }

    this.squish.target = Math.max(0.06, squishRatio);
    this.ear.target = smoothstep(0.16, 0.8, squishRatio);
    this.sink.target = sinkRatio;

    const { effW, effH } = this.squishedExtents(edge, squishRatio);
    const isHoriz = edge === "top" || edge === "bottom";
    const safeParallelX = clamp(desiredX, effW * 0.5, W - effW * 0.5);
    const safeParallelY = clamp(desiredY, effH * 0.5, H - effH * 0.5);

    const anchorWall = this.perim.wallInfoForEdge(
      edge,
      isHoriz ? safeParallelX : desiredX,
      isHoriz ? desiredY : safeParallelY,
    );
    this.anchorS = anchorWall.s;

    const squishedPerp = isHoriz ? effH : effW;
    const visibleProtrude = squishedPerp * (1 - sinkRatio);
    const centerNormalOffset = visibleProtrude - squishedPerp * 0.5;

    if (isHoriz) {
      this.posX.target = safeParallelX;
      this.posY.target = anchorWall.y + anchorWall.ny * centerNormalOffset;
    } else {
      this.posX.target = anchorWall.x + anchorWall.nx * centerNormalOffset;
      this.posY.target = safeParallelY;
    }

    const activeSpeed =
      this.lockedEmbedSpeed > 0 ? this.lockedEmbedSpeed : this.embedImpactSpeed;

    if (!this.dockedTarget) {
      const { u } = this.applyEmbedSpeedToWrap(activeSpeed, false);
      const dropletSeed =
        smoothstep(0.55, 1.0, squishRatio) * 0.03 +
        sinkRatio * lerp(0.11, 0.42, u);
      this.wrap.target = dropletSeed;
      this.mistLevel = Math.max(
        this.mistLevel,
        smoothstep(0.32, 1.0, deepU) * lerp(0.64, 0.9, u),
      );
    }

    if (
      sinkRatio >= 0.96 &&
      (cursorDistToEdge < 12 || deepU >= 0.985) &&
      !this.dockedTarget
    ) {
      this.dockedTarget = true;
      this.applyEmbedSpeedToWrap(activeSpeed, true);
      this.wrap.target = 1.0;
      this.elements.root.classList.add(sc.dockWrapped);
    } else if (sinkRatio < 0.88 && this.dockedTarget) {
      this.dockedTarget = false;
      this.elements.root.classList.remove(sc.dockWrapped);
    }
  }

  enterDockedMarquee(
    target?: FluidEdgeSide | FluidCorner,
    explicitSpeedPx?: number,
  ): void {
    if (!this.hasUserPositioned) {
      this.syncPositionFromDom(true);
      this.hasUserPositioned = true;
    }
    const resolvedTarget =
      target || this.contactCorner || this.contactEdge || "right";

    if (isFluidCorner(resolvedTarget)) {
      this.contactCorner = resolvedTarget;
      this.contactEdge = null;
      const ci = this.perim.cornerInfo(resolvedTarget);
      const { effW, effH } = this.squishedExtents(resolvedTarget, 1.0);
      this.posX.target = ci.x - ci.nx * (effW * 0.5 + 3);
      this.posY.target = ci.y - ci.ny * (effH * 0.5 + 3);
      this.anchorS = ci.s;
    } else {
      this.contactCorner = null;
      this.contactEdge = resolvedTarget;
      const { effW, effH } = this.squishedExtents(resolvedTarget, 1.0);
      const isHoriz = resolvedTarget === "top" || resolvedTarget === "bottom";
      const squishedPerp = isHoriz ? effH : effW;
      const wall = this.perim.wallInfoForEdge(
        resolvedTarget,
        this.posX.x,
        this.posY.x,
      );

      const hiddenOffset = -(squishedPerp * 0.5 + 3);
      if (isHoriz) {
        this.posX.target = this.posX.x;
        this.posY.target = wall.y + wall.ny * hiddenOffset;
      } else {
        this.posX.target = wall.x + wall.nx * hiddenOffset;
        this.posY.target = this.posY.x;
      }
      this.anchorS = wall.s;
    }

    this.dockedTarget = true;
    this.squish.target = 1;
    this.sink.target = 1;
    this.ear.target = 1;
    this.elements.root.classList.add(sc.dockWrapped);

    const effectiveSpeed =
      explicitSpeedPx !== undefined
        ? explicitSpeedPx
        : this.lockedEmbedSpeed > 0
          ? this.lockedEmbedSpeed
          : this.embedImpactSpeed;
    this.applyEmbedSpeedToWrap(effectiveSpeed, true);
    this.wrap.target = 1;
    this.ensureLoop();
  }

  private updateDragOut(clientX: number, clientY: number): void {
    const W = this.perim.W;
    const H = this.perim.H;

    if (this.pullStartedInCorner && this.sink.x > 0.78) {
      const inwardX =
        this.pressStartX < W * 0.5
          ? clientX - this.pressStartX
          : this.pressStartX - clientX;
      const inwardY =
        this.pressStartY < H * 0.5
          ? clientY - this.pressStartY
          : this.pressStartY - clientY;
      // 拉动方向接近水平或垂直时切换为单边拖出，斜向拖动保持角落状态
      if (inwardX > 14 && inwardX > Math.max(1, inwardY) * 2.4) {
        this.contactCorner = null;
        this.contactEdge = this.pressStartX < W * 0.5 ? "left" : "right";
      } else if (inwardY > 14 && inwardY > Math.max(1, inwardX) * 2.4) {
        this.contactCorner = null;
        this.contactEdge = this.pressStartY < H * 0.5 ? "top" : "bottom";
      }
    }

    if (this.contactCorner) {
      const ci = this.perim.cornerInfo(this.contactCorner);
      const pullSpan = this.cornerPullSpan();
      const pullDist = Math.max(
        0,
        (clientX - ci.x) * ci.dnx + (clientY - ci.y) * ci.dny,
      );

      this.pullGatherGlow = 1.0;
      this.anchorS = ci.s;

      if (pullDist < 6) {
        this.dockedTarget = true;
        this.sink.target = 1;
        this.squish.target = 1;
        this.ear.target = 1;
        this.wrap.stiffness = 85;
        this.wrap.damping = 17;
        this.wrap.target = 1;
        const { effW, effH } = this.squishedExtents(ci.corner, 1.0);
        this.posX.target = ci.x - ci.nx * (effW * 0.5 + 2);
        this.posY.target = ci.y - ci.ny * (effH * 0.5 + 2);
        return;
      }

      this.elements.root.classList.remove(sc.dockWrapped);
      const emergeU = clamp((pullDist - 6) / Math.max(52, pullSpan - 6), 0, 1);
      const unsinkRatio = clamp(emergeU / 0.72, 0, 1);
      const unsquishRatio = clamp((emergeU - 0.62) / 0.38, 0, 1);

      const curSquish = 1 - unsquishRatio;
      const curSink = 1 - unsinkRatio;

      this.dockedTarget = false;
      this.squish.target = curSquish;
      this.sink.target = curSink;
      this.ear.target = 1 - smoothstep(0.75, 1.0, emergeU);

      this.wrap.stiffness = 135;
      this.wrap.damping = 21;
      this.wrap.target = Math.pow(1 - emergeU, 1.15);
      this.mistLevel = lerp(
        STEADY_MARQUEE_LEVEL,
        0.82,
        Math.sin(emergeU * Math.PI),
      );

      const { effW, effH } = this.squishedExtents(ci.corner, curSquish);
      const safeX = clamp(clientX, effW * 0.5 + 6, W - effW * 0.5 - 6);
      const safeY = clamp(clientY, effH * 0.5 + 6, H - effH * 0.5 - 6);
      const visW = effW * (1 - curSink);
      const visH = effH * (1 - curSink);

      const cornerAlignedX = ci.x + ci.nx * (visW - effW * 0.5);
      const cornerAlignedY = ci.y + ci.ny * (visH - effH * 0.5);
      const handBlend = smoothstep(0.76, 1.0, emergeU);

      this.posX.target = lerp(cornerAlignedX, safeX, handBlend);
      this.posY.target = lerp(cornerAlignedY, safeY, handBlend);

      if (emergeU >= 0.995) {
        this.completePullOutToHand(clientX, clientY);
      }
      return;
    }

    const edge = this.contactEdge || "top";
    const wall = this.perim.wallInfoForEdge(edge, clientX, clientY);
    const { pullSpan, isHorizontal } = this.wallDimensionsForEdge(edge);
    const pullDist = Math.max(
      0,
      (clientX - wall.x) * wall.nx + (clientY - wall.y) * wall.ny,
    );

    this.pullGatherGlow = 1.0;

    if (pullDist < 6) {
      this.dockedTarget = true;
      this.sink.target = 1;
      this.squish.target = 1;
      this.ear.target = 1;
      this.wrap.stiffness = 85;
      this.wrap.damping = 17;
      this.wrap.target = 1;
      const { effW, effH } = this.squishedExtents(edge, 1.0);
      const perpSq = isHorizontal ? effH : effW;
      if (isHorizontal) {
        this.posX.target = clamp(clientX, effW * 0.5 + 4, W - effW * 0.5 - 4);
        this.posY.target = wall.y - wall.ny * (perpSq * 0.5 + 2);
      } else {
        this.posX.target = wall.x - wall.nx * (perpSq * 0.5 + 2);
        this.posY.target = clamp(clientY, effH * 0.5 + 4, H - effH * 0.5 - 4);
      }
      return;
    }

    this.elements.root.classList.remove(sc.dockWrapped);
    const emergeU = clamp((pullDist - 6) / Math.max(48, pullSpan - 6), 0, 1);
    const unsinkRatio = clamp(emergeU / 0.72, 0, 1);
    const unsquishRatio = clamp((emergeU - 0.62) / 0.38, 0, 1);

    const curSquish = 1 - unsquishRatio;
    const curSink = 1 - unsinkRatio;

    this.dockedTarget = false;
    this.squish.target = curSquish;
    this.sink.target = curSink;
    this.ear.target = 1 - smoothstep(0.75, 1.0, emergeU);

    this.wrap.stiffness = 135;
    this.wrap.damping = 21;
    this.wrap.target = Math.pow(1 - emergeU, 1.15);
    this.mistLevel = lerp(
      STEADY_MARQUEE_LEVEL,
      0.82,
      Math.sin(emergeU * Math.PI),
    );

    const { effW, effH } = this.squishedExtents(edge, curSquish);
    const safeX = clamp(clientX, effW * 0.5 + 6, W - effW * 0.5 - 6);
    const safeY = clamp(clientY, effH * 0.5 + 6, H - effH * 0.5 - 6);
    this.anchorS = this.perim.wallInfoForEdge(edge, safeX, safeY).s;

    const squishedPerp = isHorizontal ? effH : effW;
    const protrude = squishedPerp * (1 - curSink);
    const centerOff = protrude - squishedPerp * 0.5;

    const wallAlignedX = isHorizontal ? safeX : wall.x + wall.nx * centerOff;
    const wallAlignedY = isHorizontal ? wall.y + wall.ny * centerOff : safeY;
    const handBlend = smoothstep(0.78, 1.0, emergeU);

    this.posX.target = lerp(wallAlignedX, safeX, handBlend);
    this.posY.target = lerp(wallAlignedY, safeY, handBlend);

    if (emergeU >= 0.995) {
      this.completePullOutToHand(clientX, clientY);
    }
  }

  private completePullOutToHand(clientX: number, clientY: number): void {
    this.dockedTarget = false;
    this.contactEdge = null;
    this.contactCorner = null;
    this.squish.target = 0;
    this.sink.target = 0;
    this.ear.target = 0;
    this.wrap.target = 0;
    this.pullGatherGlow = 0;
    this.jelly.v += 2.6;

    this.grabOffsetX = clientX - this.posX.x;
    this.grabOffsetY = clientY - this.posY.x;
    if (this.grabPadEl) {
      this.grabPadEl.dataset.pulling = "false";
      this.grabPadEl.dataset.active = "false";
    }
    this.elements.root.classList.remove(sc.dockWrapped);

    if (this.activePointerId !== null) {
      this.gesture = "drag-player";
      this.elements.root.dataset.dragging = "true";
      this.elements.root.classList.add(sc.dragging);
      try {
        this.elements.root.setPointerCapture?.(this.activePointerId);
      } catch {
        // ignore
      }
    } else {
      this.gesture = null;
    }
  }

  private handlePointerUp(clientX: number, clientY: number): void {
    const prevGesture = this.gesture;
    const ptrId = this.activePointerId;
    this.gesture = null;
    this.activePointerId = null;
    this.pullGatherGlow = 0;

    if (ptrId !== null) {
      try {
        if (this.elements.root.hasPointerCapture?.(ptrId)) {
          this.elements.root.releasePointerCapture?.(ptrId);
        }
        if (this.grabPadEl?.hasPointerCapture?.(ptrId)) {
          this.grabPadEl.releasePointerCapture?.(ptrId);
        }
      } catch {
        // ignore
      }
    }

    delete this.elements.root.dataset.dragging;
    this.elements.root.classList.remove(sc.dragging);
    if (this.grabPadEl) {
      this.grabPadEl.dataset.pulling = "false";
    }

    if (prevGesture === "drag-player") {
      if (!this.pointerMoved) {
        if (this.callbacks.isMinimized()) {
          this.callbacks.onExpandMinimized();
          return;
        }
        const lyricNode =
          this.pressTarget?.closest<HTMLElement>("[data-lyric-time]");
        if (lyricNode?.dataset.lyricTime) {
          const seekSec = Number.parseFloat(lyricNode.dataset.lyricTime);
          if (Number.isFinite(seekSec)) {
            this.lastPointerLyricSeekAt = Date.now();
            this.callbacks.onLyricSeek(seekSec);
            return;
          }
        }
        if (this.pressTarget?.closest(`.${c.coverButton}`)) {
          this.callbacks.onCoverActivate();
          return;
        }
      }

      // 松手时压入比例达到阈值，完成停靠并填充跑马灯
      const activeEmbedTarget = this.contactCorner ?? this.contactEdge;
      if (
        activeEmbedTarget &&
        (this.sink.target >= 0.38 || this.dockedTarget)
      ) {
        this.enterDockedMarquee(activeEmbedTarget);
      } else {
        // 接触边缘时松手会回弹，视口内部松手会在当前位置停止
        const touchedAny =
          this.touchedWalls.top ||
          this.touchedWalls.right ||
          this.touchedWalls.bottom ||
          this.touchedWalls.left ||
          this.squish.x > 0.03;

        this.dockedTarget = false;
        this.contactEdge = null;
        this.contactCorner = null;
        this.touchingCorner = null;
        this.squish.target = 0;
        this.sink.target = 0;
        this.ear.target = 0;
        this.wrap.target = 0;
        this.elements.root.classList.remove(sc.dockWrapped);

        this.posX.stiffness = 420;
        this.posX.damping = 28;
        this.posY.stiffness = 420;
        this.posY.damping = 28;

        if (touchedAny) {
          let bounceVx = 0;
          let bounceVy = 0;
          if (this.touchedWalls.left) bounceVx += 210;
          if (this.touchedWalls.right) bounceVx -= 210;
          if (this.touchedWalls.top) bounceVy += 210;
          if (this.touchedWalls.bottom) bounceVy -= 210;
          this.posX.v += bounceVx;
          this.posY.v += bounceVy;
          this.jelly.v += 3.0;
        }

        const { hw, hh } = this.currentExtents();
        const minPad = this.perim.W <= 520 ? 8 : 14;
        const desiredClear = touchedAny ? Math.max(20, minPad) : minPad;
        const { padX, padY } = this.safeRestPads(desiredClear);
        this.posX.target = clamp(
          this.posX.x + this.posX.v * 0.045,
          hw + padX,
          Math.max(hw + padX, this.perim.W - hw - padX),
        );
        this.posY.target = clamp(
          this.posY.x + this.posY.v * 0.045,
          hh + padY,
          Math.max(hh + padY, this.perim.H - hh - padY),
        );
        this.callbacks.onPositionPersist();
      }
    } else if (prevGesture === "drag-out") {
      if (this.contactCorner) {
        const corner = this.contactCorner;
        const ci = this.perim.cornerInfo(corner);
        const pullSpan = this.cornerPullSpan();
        const pullDist = Math.max(
          0,
          (clientX - ci.x) * ci.dnx + (clientY - ci.y) * ci.dny,
        );

        if (pullDist >= pullSpan * 0.38) {
          this.dockedTarget = false;
          this.contactCorner = null;
          this.contactEdge = null;
          this.squish.target = 0;
          this.sink.target = 0;
          this.ear.target = 0;
          this.wrap.target = 0;
          this.jelly.v += 2.8;
          this.elements.root.classList.remove(sc.dockWrapped);

          const { hw, hh } = this.currentExtents();
          const diagClear = pullDist * Math.SQRT1_2 + 24;
          const rawLandX = ci.x + ci.nx * Math.max(diagClear, hw + 20);
          const rawLandY = ci.y + ci.ny * Math.max(diagClear, hh + 20);
          this.posX.stiffness = 320;
          this.posX.damping = 26;
          this.posY.stiffness = 320;
          this.posY.damping = 26;
          const { padX, padY } = this.safeRestPads(
            this.perim.W <= 520 ? 10 : 18,
          );
          this.posX.target = clamp(
            rawLandX,
            hw + padX,
            Math.max(hw + padX, this.perim.W - hw - padX),
          );
          this.posY.target = clamp(
            rawLandY,
            hh + padY,
            Math.max(hh + padY, this.perim.H - hh - padY),
          );
          this.callbacks.onPositionPersist();
        } else {
          this.enterDockedMarquee(corner);
        }
      } else {
        const edge = this.contactEdge || "top";
        const wall = this.perim.wallInfoForEdge(edge, clientX, clientY);
        const { pullSpan, isHorizontal } = this.wallDimensionsForEdge(edge);
        const pullDist = Math.max(
          0,
          (clientX - wall.x) * wall.nx + (clientY - wall.y) * wall.ny,
        );

        if (pullDist >= pullSpan * 0.38) {
          this.dockedTarget = false;
          this.contactEdge = null;
          this.squish.target = 0;
          this.sink.target = 0;
          this.ear.target = 0;
          this.wrap.target = 0;
          this.jelly.v += 2.8;
          this.elements.root.classList.remove(sc.dockWrapped);

          const { hw, hh } = this.currentExtents();
          const minClear = Math.abs(wall.nx) * hw + Math.abs(wall.ny) * hh + 20;
          const rawLandX = isHorizontal
            ? this.posX.x
            : wall.x + wall.nx * Math.max(pullDist + 26, minClear);
          const rawLandY = isHorizontal
            ? wall.y + wall.ny * Math.max(pullDist + 26, minClear)
            : this.posY.x;
          this.posX.stiffness = 320;
          this.posX.damping = 26;
          this.posY.stiffness = 320;
          this.posY.damping = 26;
          const { padX, padY } = this.safeRestPads(
            this.perim.W <= 520 ? 10 : 18,
          );
          this.posX.target = clamp(
            rawLandX,
            hw + padX,
            Math.max(hw + padX, this.perim.W - hw - padX),
          );
          this.posY.target = clamp(
            rawLandY,
            hh + padY,
            Math.max(hh + padY, this.perim.H - hh - padY),
          );
          this.callbacks.onPositionPersist();
        } else {
          this.enterDockedMarquee(edge);
        }
      }
    }

    this.ensureLoop();
  }

  private ensureLoop(): void {
    if (this.destroyed || !this.supported || this.rafId !== null) return;
    const win = getWindow();
    if (!win) return;
    this.lastTickTime = win.performance.now();
    this.rafId = win.requestAnimationFrame((now) => this.tick(now));
  }

  private shouldKeepLooping(): boolean {
    if (this.gesture !== null || this.dockedTarget || this.mistLevel > 0.008) {
      return true;
    }
    if (
      !this.posX.isSettled(0.08, 0.2) ||
      !this.posY.isSettled(0.08, 0.2) ||
      !this.squish.isSettled(0.002, 0.01) ||
      !this.sink.isSettled(0.002, 0.01) ||
      !this.ear.isSettled(0.002, 0.01) ||
      !this.wrap.isSettled(0.002, 0.01) ||
      !this.jelly.isSettled(0.003, 0.02)
    ) {
      return true;
    }
    if (
      this.followLyricEnabled &&
      this.activeLyricText &&
      (!this.pillX.isSettled(0.15, 0.3) || !this.pillY.isSettled(0.15, 0.3))
    ) {
      return true;
    }
    return false;
  }

  private tick(now: number): void {
    this.rafId = null;
    if (this.destroyed || !this.supported) return;

    const rawDt = Math.max(0.001, (now - this.lastTickTime) / 1000);
    this.lastTickTime = now;
    this.step(rawDt);

    if (this.shouldKeepLooping()) {
      const win = getWindow();
      if (win) {
        this.rafId = win.requestAnimationFrame((t) => this.tick(t));
      }
    }
  }

  step(rawDt: number): void {
    const { W, H } = getViewportSize();
    if (W !== this.perim.W || H !== this.perim.H) {
      this.resizeCanvas();
    }

    const rawSlowMo = this.elements.root
      ? Number.parseFloat(
          getWindow()
            ?.getComputedStyle(this.elements.root)
            .getPropertyValue("--nmpv3-slow-mo") || "1",
        )
      : 1;
    const slowMoScale =
      Number.isFinite(rawSlowMo) && rawSlowMo > 0 ? 1 / rawSlowMo : 1;
    const dt = Math.min(0.05, rawDt) * slowMoScale;
    const subSteps = Math.max(1, Math.ceil(dt / (1 / 120)));
    const h = dt / subSteps;

    const now = getWindow()?.performance.now() ?? Date.now();
    if (
      this.gesture === "drag-player" &&
      !this.dockedTarget &&
      this.lockedEmbedSpeed <= 0 &&
      now - this.lastDragTime > 42
    ) {
      this.embedImpactSpeed = lerp(
        this.embedImpactSpeed,
        45,
        1 - Math.exp(-dt * 8.5),
      );
    }

    for (let i = 0; i < subSteps; i++) {
      this.posX.step(h);
      this.posY.step(h);
      this.squish.step(h);
      this.sink.step(h);
      this.ear.step(h);
      if (this.dockedTarget && this.gesture !== "drag-out") {
        if (this.wrap.x < 1) {
          const mergeSoft = clamp((1 - this.wrap.x) / 0.12, 0.34, 1.0);
          const adv = this.wrapFillRate * mergeSoft * h;
          this.wrap.x = Math.min(1, this.wrap.x + adv);
          this.wrap._target = 1;
          this.wrap.v = this.wrapFillRate * mergeSoft;
        } else {
          this.wrap.x = 1;
          this.wrap.v = 0;
        }
      } else {
        this.wrap.step(h);
      }
      this.jelly.step(h);
    }

    const beatEnergy = this.computeBeatEnergy();
    this.waveTime += dt;
    this.injectMomentum *= Math.exp(-dt * 1.8);
    const orbitSpeed =
      (this.audioPlaying ? 0.11 + beatEnergy * 0.22 : 0.055) +
      this.injectMomentum * 0.42;
    this.marqueeOrbitPhase += dt * orbitSpeed;

    if (this.dockedTarget && this.wrap.x >= 0.97) {
      this.mistLevel = lerp(
        this.mistLevel,
        STEADY_MARQUEE_LEVEL,
        1 - Math.exp(-dt * 1.6),
      );
    } else if (this.dockedTarget) {
      const targetFillMist = clamp(
        0.72 + this.injectMomentum * 0.22,
        0.72,
        0.94,
      );
      this.mistLevel = lerp(
        this.mistLevel,
        targetFillMist,
        1 - Math.exp(-dt * 4.2),
      );
    } else if (!this.gesture && this.wrap.x < 0.02) {
      this.mistLevel = Math.max(0, this.mistLevel - dt * 2.0);
    }

    if (this.enabled) {
      this.updatePlayerDomTransform();
      this.renderDropletMarqueeCanvas(this.audioPlaying, beatEnergy);
    }
    this.updateFollowLyricPill(dt);
  }

  private applyDomAtRest(): void {
    const root = this.elements.root;
    const rect = root.getBoundingClientRect();
    if (rect.width > 24 && rect.height > 24) {
      this.baseW = rect.width;
      this.baseH = rect.height;
    }
    const safeX = Math.min(4, Math.max(0, (this.perim.W - this.baseW) * 0.5));
    const safeY = Math.min(4, Math.max(0, (this.perim.H - this.baseH) * 0.5));
    const left = clamp(
      this.posX.x - this.baseW * 0.5,
      safeX,
      Math.max(safeX, this.perim.W - this.baseW - safeX),
    );
    const top = clamp(
      this.posY.x - this.baseH * 0.5,
      safeY,
      Math.max(safeY, this.perim.H - this.baseH - safeY),
    );
    root.style.left = `${left.toFixed(2)}px`;
    root.style.top = `${top.toFixed(2)}px`;
    root.style.right = "auto";
    root.style.bottom = "auto";
    root.classList.add(sc.userPositioned);
    root.dataset.side = this.posX.x < this.perim.W * 0.5 ? "left" : "right";
  }

  private clearDeformStyles(): void {
    const root = this.elements.root;
    this.isDeformingDom = false;
    delete root.dataset.fluidContact;
    delete root.dataset.fluidCorner;
    root.style.width = "";
    root.style.height = "";
    root.style.minWidth = "";
    root.style.minHeight = "";
    root.style.transform = "";
    root.style.opacity = "";
    root.style.pointerEvents = "";

    if (this.elements.inner) {
      this.elements.inner.style.width = "";
      this.elements.inner.style.height = "";
      this.elements.inner.style.transform = "";
      this.elements.inner.style.maskImage = "";
      this.elements.inner.style.webkitMaskImage = "";
      this.elements.inner.style.maskComposite = "";
      this.elements.inner.style.removeProperty?.("-webkit-mask-composite");
      this.elements.inner.style.opacity = "";
    }
    if (this.elements.shellBg) {
      this.elements.shellBg.style.clipPath = "";
    }
    if (this.elements.shellStroke) {
      this.elements.shellStroke.style.maskImage = "";
      this.elements.shellStroke.style.webkitMaskImage = "";
      this.elements.shellStroke.style.maskComposite = "";
      this.elements.shellStroke.style.removeProperty?.(
        "-webkit-mask-composite",
      );
    }
    if (this.elements.meltTint) {
      this.elements.meltTint.style.opacity = "0";
    }
    if (this.elements.cardShadow) {
      this.elements.cardShadow.style.opacity = "";
      this.elements.cardShadow.style.transform = "";
    }
  }

  private resetFluidState(): void {
    this.dockedTarget = false;
    this.contactEdge = null;
    this.contactCorner = null;
    this.touchingCorner = null;
    this.gesture = null;
    this.squish.setImmediate(0);
    this.sink.setImmediate(0);
    this.ear.setImmediate(0);
    this.wrap.setImmediate(0);
    this.jelly.setImmediate(0);
    this.mistLevel = 0;
    this.elements.root.classList.remove(sc.dockWrapped, sc.dragging);
    delete this.elements.root.dataset.dragging;
    delete this.elements.root.dataset.fluidManaged;
    this.clearDeformStyles();
    if (this.ctx && this.canvas) {
      this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    }
  }

  private updatePlayerDomTransform(): void {
    if (this.isMorphing) {
      return;
    }
    const root = this.elements.root;
    const sqVal = clamp(this.squish.x, 0, 1);
    const sinkVal = clamp(this.sink.x, 0, 1);
    const earVal = clamp(this.ear.x, 0, 1);
    const jelly = this.jelly.x;

    // 跑马灯常驻且未开始拖出时隐藏播放器
    if (this.dockedTarget && this.gesture !== "drag-out" && sinkVal > 0.94) {
      root.classList.add(sc.dockWrapped);
      root.style.opacity = "0";
      root.style.pointerEvents = "none";
      return;
    }

    root.classList.remove(sc.dockWrapped);

    if (!this.hasUserPositioned) {
      if (this.isDeformingDom) {
        this.clearDeformStyles();
      }
      return;
    }

    root.dataset.fluidManaged = "true";
    root.dataset.side = this.posX.x < this.perim.W * 0.5 ? "left" : "right";

    const activeTarget = this.contactCorner ?? this.contactEdge;
    const needsFluidShell =
      Boolean(activeTarget) &&
      (earVal > 0.012 || sqVal > 0.012 || sinkVal > 0.01);
    const hasMotion =
      needsFluidShell ||
      Math.abs(jelly) > 0.004 ||
      Math.abs(this.posX.v) > 8 ||
      this.gesture !== null;

    if (!needsFluidShell && !hasMotion) {
      if (this.isDeformingDom) {
        this.clearDeformStyles();
      }
      this.applyDomAtRest();
      return;
    }

    const { effW, effH } = this.squishedExtents(activeTarget, sqVal);
    const freeFactor = 1 - earVal;
    const spareX = clamp((this.perim.W - this.baseW - 14) / 36, 0, 1);
    const spareY = clamp((this.perim.H - this.baseH - 14) / 36, 0, 1);
    const jellyX = 1 + jelly * 0.036 * freeFactor * spareX;
    const jellyY = 1 - jelly * 0.036 * freeFactor * spareY;
    const finalW = effW * jellyX;
    const finalH = effH * jellyY;

    const left = this.posX.x - finalW * 0.5;
    const top = this.posY.x - finalH * 0.5;
    const isMin = this.callbacks.isMinimized();
    const baseRadius = isMin ? finalW * 0.5 : 20;
    const tiltDeg = clamp(this.posX.v * 0.002, -2.4, 2.4) * freeFactor;

    root.style.left = `${left.toFixed(2)}px`;
    root.style.top = `${top.toFixed(2)}px`;
    root.style.right = "auto";
    root.style.bottom = "auto";
    root.classList.add(sc.userPositioned);

    if (!needsFluidShell) {
      if (this.isDeformingDom) {
        this.clearDeformStyles();
      }
      root.style.transform =
        Math.abs(jelly) > 0.003 || Math.abs(tiltDeg) > 0.05
          ? `scale(${jellyX.toFixed(4)}, ${jellyY.toFixed(4)}) rotate(${tiltDeg.toFixed(2)}deg)`
          : "";
      return;
    }

    this.isDeformingDom = true;
    root.dataset.fluidContact = "true";
    if (this.contactCorner) {
      root.dataset.fluidCorner = this.contactCorner;
    } else {
      delete root.dataset.fluidCorner;
    }
    root.style.width = `${finalW.toFixed(1)}px`;
    root.style.height = `${finalH.toFixed(1)}px`;
    root.style.minWidth = "0px";
    root.style.minHeight = "0px";
    root.style.transform =
      Math.abs(tiltDeg) > 0.05 ? `rotate(${tiltDeg.toFixed(2)}deg)` : "";

    const W = this.perim.W;
    const H = this.perim.H;
    const boxW = finalW + SHELL_PAD * 2;
    const boxH = finalH + SHELL_PAD * 2;
    if (this.elements.shellStroke) {
      this.elements.shellStroke.setAttribute(
        "viewBox",
        `0 0 ${boxW.toFixed(1)} ${boxH.toFixed(1)}`,
      );
    }

    let pathD = "";
    let visibleProtrude = Math.min(finalW, finalH);

    if (this.contactCorner && earVal > 0.015) {
      const corner = this.contactCorner;
      const isRight = corner === "top-right" || corner === "bottom-right";
      const isBottom = corner === "bottom-left" || corner === "bottom-right";
      const visW = isRight ? W - left : left + finalW;
      const visH = isBottom ? H - top : top + finalH;
      visibleProtrude = Math.min(visW, visH);

      pathD = buildCornerTensionPath(
        finalW,
        finalH,
        SHELL_PAD,
        left,
        top,
        W,
        H,
        corner,
        earVal,
        baseRadius,
      );

      if (this.elements.meltTint) {
        const cornerAngleMap: Record<FluidCorner, string> = {
          "top-right": "45deg",
          "bottom-right": "135deg",
          "bottom-left": "225deg",
          "top-left": "315deg",
        };
        this.elements.meltTint.style.setProperty(
          "--nmpv3-melt-angle",
          cornerAngleMap[corner],
        );
        this.elements.meltTint.style.opacity = (earVal * 0.66).toFixed(3);
      }

      if (this.elements.shellStroke) {
        const dV = isRight
          ? Math.max(0, left + finalW + SHELL_PAD - W)
          : Math.max(0, SHELL_PAD - left);
        const dH = isBottom
          ? Math.max(0, top + finalH + SHELL_PAD - H)
          : Math.max(0, SHELL_PAD - top);
        const maskV = `linear-gradient(${isRight ? "270deg" : "90deg"}, transparent ${(dV + 1.5).toFixed(1)}px, rgba(0,0,0,0.4) ${(dV + 9).toFixed(1)}px, #000 ${(dV + 20).toFixed(1)}px)`;
        const maskH = `linear-gradient(${isBottom ? "0deg" : "180deg"}, transparent ${(dH + 1.5).toFixed(1)}px, rgba(0,0,0,0.4) ${(dH + 9).toFixed(1)}px, #000 ${(dH + 20).toFixed(1)}px)`;
        const strokeMask = `${maskV}, ${maskH}`;
        this.elements.shellStroke.style.maskImage = strokeMask;
        this.elements.shellStroke.style.webkitMaskImage = strokeMask;
        this.elements.shellStroke.style.maskComposite = "intersect";
        this.elements.shellStroke.style.setProperty?.(
          "-webkit-mask-composite",
          "source-in",
        );
      }
    } else if (this.contactEdge && earVal > 0.015) {
      const edge = this.contactEdge;
      if (edge === "top") visibleProtrude = top + finalH;
      else if (edge === "bottom") visibleProtrude = H - top;
      else if (edge === "right") visibleProtrude = W - left;
      else visibleProtrude = left + finalW;

      pathD = buildPressedTensionPath(
        finalW,
        finalH,
        SHELL_PAD,
        left,
        top,
        W,
        H,
        edge,
        earVal,
        baseRadius,
      );

      if (this.elements.meltTint) {
        const angleMap: Record<FluidEdgeSide, string> = {
          right: "90deg",
          left: "270deg",
          bottom: "180deg",
          top: "0deg",
        };
        this.elements.meltTint.style.setProperty(
          "--nmpv3-melt-angle",
          angleMap[edge],
        );
        this.elements.meltTint.style.opacity = (earVal * 0.62).toFixed(3);
      }

      if (this.elements.shellStroke) {
        let strokeMask = "none";
        if (edge === "left") {
          const d = Math.max(0, SHELL_PAD - left);
          strokeMask = `linear-gradient(90deg, transparent ${(d + 1.5).toFixed(1)}px, rgba(0,0,0,0.4) ${(d + 9).toFixed(1)}px, #000 ${(d + 20).toFixed(1)}px)`;
        } else if (edge === "right") {
          const d = Math.max(0, left + finalW + SHELL_PAD - W);
          strokeMask = `linear-gradient(270deg, transparent ${(d + 1.5).toFixed(1)}px, rgba(0,0,0,0.4) ${(d + 9).toFixed(1)}px, #000 ${(d + 20).toFixed(1)}px)`;
        } else if (edge === "top") {
          const d = Math.max(0, SHELL_PAD - top);
          strokeMask = `linear-gradient(180deg, transparent ${(d + 1.5).toFixed(1)}px, rgba(0,0,0,0.4) ${(d + 9).toFixed(1)}px, #000 ${(d + 20).toFixed(1)}px)`;
        } else {
          const d = Math.max(0, top + finalH + SHELL_PAD - H);
          strokeMask = `linear-gradient(0deg, transparent ${(d + 1.5).toFixed(1)}px, rgba(0,0,0,0.4) ${(d + 9).toFixed(1)}px, #000 ${(d + 20).toFixed(1)}px)`;
        }
        this.elements.shellStroke.style.maskImage = strokeMask;
        this.elements.shellStroke.style.webkitMaskImage = strokeMask;
        this.elements.shellStroke.style.maskComposite = "";
        this.elements.shellStroke.style.removeProperty?.(
          "-webkit-mask-composite",
        );
      }
    } else {
      pathD = buildRoundedRectPath(
        SHELL_PAD,
        SHELL_PAD,
        finalW,
        finalH,
        baseRadius,
      );
      if (this.elements.meltTint) {
        this.elements.meltTint.style.opacity = "0";
      }
      if (this.elements.shellStroke) {
        this.elements.shellStroke.style.maskImage = "none";
        this.elements.shellStroke.style.webkitMaskImage = "none";
        this.elements.shellStroke.style.maskComposite = "";
        this.elements.shellStroke.style.removeProperty?.(
          "-webkit-mask-composite",
        );
      }
    }

    if (!pathD || visibleProtrude <= 0.6) {
      root.style.opacity = "0";
      root.style.pointerEvents = "none";
      return;
    }

    const clipCss = `path("${pathD}")`;
    if (this.elements.shellBg) {
      this.elements.shellBg.style.clipPath = clipCss;
    }
    if (this.elements.shellStrokePath) {
      this.elements.shellStrokePath.setAttribute("d", pathD);
    }

    if (this.elements.cardShadow) {
      const shAlpha = clamp((1 - earVal * 0.86) * (1 - sinkVal * 1.3), 0, 1);
      this.elements.cardShadow.style.opacity = shAlpha.toFixed(3);
      if (this.contactCorner && earVal > 0.01) {
        const ci = this.perim.cornerInfo(this.contactCorner);
        const shShift = earVal * 12 * Math.SQRT1_2;
        this.elements.cardShadow.style.transform = `translate3d(${(ci.nx * shShift).toFixed(1)}px, ${(ci.ny * shShift).toFixed(1)}px, 0)`;
      } else if (this.contactEdge && earVal > 0.01) {
        const shShift = earVal * 12;
        const sx =
          this.contactEdge === "left"
            ? shShift
            : this.contactEdge === "right"
              ? -shShift
              : 0;
        const sy =
          this.contactEdge === "top"
            ? shShift
            : this.contactEdge === "bottom"
              ? -shShift
              : 0;
        this.elements.cardShadow.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0)`;
      } else {
        this.elements.cardShadow.style.transform = "none";
      }
    }

    if (this.elements.inner) {
      const innerScaleX = finalW / Math.max(1, this.baseW);
      const innerScaleY = finalH / Math.max(1, this.baseH);
      this.elements.inner.style.width = `${this.baseW.toFixed(1)}px`;
      this.elements.inner.style.height = `${this.baseH.toFixed(1)}px`;
      this.elements.inner.style.transform = `scale(${innerScaleX.toFixed(4)}, ${innerScaleY.toFixed(4)})`;

      if (this.contactCorner && (sinkVal > 0.015 || earVal > 0.25)) {
        const corner = this.contactCorner;
        const isRight = corner === "top-right" || corner === "bottom-right";
        const isBottom = corner === "bottom-left" || corner === "bottom-right";
        const cutV =
          (isRight ? Math.max(0, left + finalW - W) : Math.max(0, -left)) /
          Math.max(0.2, innerScaleX);
        const cutH =
          (isBottom ? Math.max(0, top + finalH - H) : Math.max(0, -top)) /
          Math.max(0.2, innerScaleY);
        const maskV = `linear-gradient(${isRight ? "270deg" : "90deg"}, transparent ${(cutV + 1.5).toFixed(1)}px, #000 ${(cutV + 24).toFixed(1)}px)`;
        const maskH = `linear-gradient(${isBottom ? "0deg" : "180deg"}, transparent ${(cutH + 1.5).toFixed(1)}px, #000 ${(cutH + 24).toFixed(1)}px)`;
        const innerMask = `${maskV}, ${maskH}`;
        this.elements.inner.style.maskImage = innerMask;
        this.elements.inner.style.webkitMaskImage = innerMask;
        this.elements.inner.style.maskComposite = "intersect";
        this.elements.inner.style.setProperty?.(
          "-webkit-mask-composite",
          "source-in",
        );
      } else if (this.contactEdge && (sinkVal > 0.015 || earVal > 0.25)) {
        const edge = this.contactEdge;
        let innerMask = "none";
        if (edge === "bottom") {
          const cutPx =
            Math.max(0, top + finalH - H) / Math.max(0.2, innerScaleY);
          innerMask = `linear-gradient(0deg, transparent ${(cutPx + 1.5).toFixed(1)}px, #000 ${(cutPx + 24).toFixed(1)}px)`;
        } else if (edge === "top") {
          const cutPx = Math.max(0, -top) / Math.max(0.2, innerScaleY);
          innerMask = `linear-gradient(180deg, transparent ${(cutPx + 1.5).toFixed(1)}px, #000 ${(cutPx + 24).toFixed(1)}px)`;
        } else if (edge === "left") {
          const cutPx = Math.max(0, -left) / Math.max(0.2, innerScaleX);
          innerMask = `linear-gradient(90deg, transparent ${(cutPx + 1.5).toFixed(1)}px, #000 ${(cutPx + 24).toFixed(1)}px)`;
        } else {
          const cutPx =
            Math.max(0, left + finalW - W) / Math.max(0.2, innerScaleX);
          innerMask = `linear-gradient(270deg, transparent ${(cutPx + 1.5).toFixed(1)}px, #000 ${(cutPx + 24).toFixed(1)}px)`;
        }
        this.elements.inner.style.maskImage = innerMask;
        this.elements.inner.style.webkitMaskImage = innerMask;
        this.elements.inner.style.maskComposite = "";
        this.elements.inner.style.removeProperty?.("-webkit-mask-composite");
      } else {
        this.elements.inner.style.maskImage = "none";
        this.elements.inner.style.webkitMaskImage = "none";
        this.elements.inner.style.maskComposite = "";
        this.elements.inner.style.removeProperty?.("-webkit-mask-composite");
      }

      const innerReveal =
        activeTarget && earVal > 0.1 ? smoothstep(18, 56, visibleProtrude) : 1;
      this.elements.inner.style.opacity = clamp(innerReveal, 0, 1).toFixed(3);
    }

    root.style.opacity = "1";
    root.style.pointerEvents =
      this.dockedTarget || sinkVal > 0.8 ? "none" : "auto";
  }

  private updateFollowLyricPill(dt: number, snapImmediate = false): void {
    if (
      !this.followPillEl ||
      !this.followLyricEnabled ||
      !this.activeLyricText
    ) {
      return;
    }
    if (this.callbacks.isPlaylistOpen()) {
      this.followPillEl.dataset.visible = "false";
      this.followPillEl.style.opacity = "0";
      return;
    }

    if (!this.enabled || !this.hasUserPositioned) {
      const rect = this.elements.root.getBoundingClientRect();
      if (rect.width > 24 && rect.height > 24) {
        this.baseW = rect.width;
        this.baseH = rect.height;
        this.posX.setImmediate(rect.left + rect.width * 0.5);
        this.posY.setImmediate(rect.top + rect.height * 0.5);
      }
    }

    const sqVal = clamp(this.squish.x, 0, 1);
    const sinkVal = clamp(this.sink.x, 0, 1);
    const earVal = clamp(this.ear.x, 0, 1);
    const { effH } = this.squishedExtents(
      this.contactCorner ?? this.contactEdge,
      sqVal,
    );
    const inEdgeMode = this.dockedTarget || sinkVal > 0.14 || earVal > 0.22;

    const pillRect = this.followPillEl.getBoundingClientRect();
    const pw = pillRect.width || 240;
    const ph = pillRect.height || 36;
    const minPillX = Math.min(pw * 0.5 + 8, this.perim.W * 0.5);
    const maxPillX = Math.max(minPillX, this.perim.W - pw * 0.5 - 8);

    if (inEdgeMode) {
      const busy = this.isBottomBusy();
      this.followPillEl.style.opacity = busy ? "0" : "1";
      this.pillX.target = this.perim.W * 0.5;
      this.pillY.target = this.perim.H - Math.max(36, ph * 0.5 + 18);
      this.followPillEl.dataset.edgeWhisper = "true";
    } else {
      this.followPillEl.style.opacity = "1";
      const halfH = effH * 0.5 + earVal * 16;
      const clearance = halfH + ph * 0.5 + 10;
      const preferBelow =
        this.posY.x + clearance + ph * 0.5 + 12 < this.perim.H;
      const offsetY = preferBelow ? clearance : -clearance;
      this.pillX.target = clamp(this.posX.x, minPillX, maxPillX);
      this.pillY.target = clamp(
        this.posY.x + offsetY,
        ph * 0.5 + 10,
        Math.max(ph * 0.5 + 10, this.perim.H - ph * 0.5 - 10),
      );
      this.followPillEl.dataset.edgeWhisper = "false";
    }

    if (snapImmediate) {
      this.pillX.setImmediate(this.pillX.target);
      this.pillY.setImmediate(this.pillY.target);
    } else {
      this.pillX.step(dt);
      this.pillY.step(dt);
    }

    this.followPillEl.style.transform = `translate3d(${(this.pillX.x - pw * 0.5).toFixed(1)}px, ${(this.pillY.x - ph * 0.5).toFixed(1)}px, 0)`;
  }

  private renderDropletMarqueeCanvas(
    audioPlaying: boolean,
    beatEnergy: number,
  ): void {
    const ctx = this.ctx;
    const mCtx = this.mistCtx;
    if (!ctx || !mCtx || !this.mistCanvas) return;

    const W = this.perim.W;
    const H = this.perim.H;

    ctx.save();
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);

    const wrap = clamp(this.wrap.x, 0, 1);
    const earVal = clamp(this.ear.x, 0, 1);
    const sinkVal = clamp(this.sink.x, 0, 1);
    const activeContactTarget = this.contactCorner ?? this.contactEdge;
    const cardContactGlow =
      activeContactTarget && !(this.dockedTarget && sinkVal > 0.985)
        ? earVal * clamp(1.15 - sinkVal * 0.65, 0, 1)
        : 0;

    if ((wrap <= 0.004 || this.mistLevel <= 0.01) && cardContactGlow <= 0.02) {
      ctx.restore();
      return;
    }

    const ms = this.mistScale;
    mCtx.save();
    mCtx.setTransform(1, 0, 0, 1, 0, 0);
    mCtx.clearRect(0, 0, this.mistCanvas.width, this.mistCanvas.height);
    mCtx.scale(ms, ms);
    mCtx.lineCap = "round";
    mCtx.lineJoin = "round";
    mCtx.filter = "blur(6.5px)";

    const P = this.perim.total;
    const { effW: curEffW, effH: curEffH } = this.squishedExtents(
      activeContactTarget,
      clamp(this.squish.x, 0, 1),
    );
    const cardLeft = this.posX.x - curEffW * 0.5;
    const cardTop = this.posY.x - curEffH * 0.5;
    const isHorizEdge =
      this.contactEdge === "top" || this.contactEdge === "bottom";
    const footHalfSpan = this.contactCorner
      ? (curEffW + curEffH) * 0.35 + 24 * earVal
      : (isHorizEdge ? curEffW : curEffH) * 0.5 + 24 * earVal;

    const sampleCardMatchedRgb = (px: number, py: number): RgbTriplet => {
      const ux = clamp((px - cardLeft) / Math.max(1, curEffW), 0, 1);
      const uy = clamp((py - cardTop) / Math.max(1, curEffH), 0, 1);
      const topMix = [
        lerp(this.rgbStops[0][0], this.rgbStops[1][0], ux),
        lerp(this.rgbStops[0][1], this.rgbStops[1][1], ux),
        lerp(this.rgbStops[0][2], this.rgbStops[1][2], ux),
      ];
      const c3Mix = 0.22 * uy;
      return [
        Math.round(lerp(topMix[0], this.rgbStops[2][0], c3Mix)),
        Math.round(lerp(topMix[1], this.rgbStops[2][1], c3Mix)),
        Math.round(lerp(topMix[2], this.rgbStops[2][2], c3Mix)),
      ];
    };

    // 绘制卡片与边缘接触处的光晕
    if (cardContactGlow > 0.02 && activeContactTarget) {
      const footSteps = 14;
      const footDs = (footHalfSpan * 2) / footSteps;
      const footStart = this.anchorS - footHalfSpan;

      for (let k = 0; k < footSteps; k++) {
        const u = (k + 0.5) / footSteps;
        const bell = Math.sin(u * Math.PI);
        const s0 = footStart + k * footDs;
        const s1 = s0 + footDs;
        const q0 = this.perim.pointAt(s0);
        const q1 = this.perim.pointAt(s1);
        const cRgb = sampleCardMatchedRgb(
          0.5 * (q0.x + q1.x),
          0.5 * (q0.y + q1.y),
        );
        const [fr, fg, fb] = softenLiquidRgb(cRgb, this.hostLight);
        const fAlpha = clamp(cardContactGlow * (0.28 + 0.36 * bell), 0, 0.68);
        mCtx.beginPath();
        mCtx.moveTo(q0.x - q0.nx * 2, q0.y - q0.ny * 2);
        mCtx.lineTo(q1.x - q1.nx * 2, q1.y - q1.ny * 2);
        mCtx.strokeStyle = `rgba(${fr}, ${fg}, ${fb}, ${fAlpha.toFixed(3)})`;
        mCtx.lineWidth = 17 + 9 * bell;
        mCtx.stroke();
      }
    }

    // 沿视口周长绘制跑马灯
    if (wrap > 0.004 && this.mistLevel > 0.01) {
      const halfSpan = 0.5 * P * wrap;
      const stepPx = 16;
      const count = Math.max(6, Math.ceil((halfSpan * 2) / stepPx));
      const ds = (halfSpan * 2) / count;
      const startS = this.anchorS - halfSpan;

      const beat = audioPlaying ? beatEnergy : 0;
      const liveAlphaScale = clamp(this.mistLevel + beat * 0.26, 0, 0.92);
      const baseBandWidth = 13 + 12 * this.mistLevel + beat * 12;

      for (let i = 0; i < count; i++) {
        const s0 = startS + i * ds;
        const s1 = s0 + ds;
        const midS = 0.5 * (s0 + s1);
        const p0 = this.perim.pointAt(s0);
        const p1 = this.perim.pointAt(s1);

        const distRatio = Math.abs((i + 0.5) / count - 0.5) * 2;
        let profile = 1.0;
        if (wrap < 0.985) {
          const nearFront =
            smoothstep(0.76, 0.94, distRatio) *
            (1 - smoothstep(0.95, 1.0, distRatio));
          const frontCap = Math.sqrt(clamp((1 - distRatio) / 0.08, 0, 1));
          profile = frontCap * (1 + 0.42 * nearFront);
        }

        const cornerCushion = p0.isCorner || p1.isCorner ? 1.12 : 1.0;
        const musicWave = audioPlaying
          ? 1 +
            beat *
              0.2 *
              Math.sin((midS / P) * Math.PI * 6 - this.waveTime * 6.5)
          : 1.0;

        let rawRgb = samplePaletteRgb(
          this.rgbStops,
          midS / P - this.marqueeOrbitPhase,
        );
        if (cardContactGlow > 0.02) {
          const relDist = Math.max(
            0,
            Math.abs(this.perim.signedDiff(midS, this.anchorS)) - footHalfSpan,
          );
          const colorBlend =
            clamp(cardContactGlow * 1.15, 0, 1) *
            (1 - smoothstep(0, 260, relDist));
          if (colorBlend > 0.01) {
            const cardRgb = sampleCardMatchedRgb(
              0.5 * (p0.x + p1.x),
              0.5 * (p0.y + p1.y),
            );
            rawRgb = [
              Math.round(lerp(rawRgb[0], cardRgb[0], colorBlend)),
              Math.round(lerp(rawRgb[1], cardRgb[1], colorBlend)),
              Math.round(lerp(rawRgb[2], cardRgb[2], colorBlend)),
            ];
          }
        }
        const [r, g, b] = softenLiquidRgb(rawRgb, this.hostLight);

        const segAlpha = clamp(
          0.56 * liveAlphaScale * Math.min(1.15, profile),
          0,
          0.76,
        );
        const segWidth = baseBandWidth * profile * cornerCushion * musicWave;
        if (segAlpha <= 0.01 || segWidth <= 0.5) continue;

        const outShift = 3.5;
        mCtx.beginPath();
        mCtx.moveTo(p0.x - p0.nx * outShift, p0.y - p0.ny * outShift);
        mCtx.lineTo(p1.x - p1.nx * outShift, p1.y - p1.ny * outShift);
        mCtx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${segAlpha.toFixed(3)})`;
        mCtx.lineWidth = segWidth;
        mCtx.stroke();
      }
    }

    // 在拖出起点绘制光晕
    if (
      this.pullGatherGlow > 0.02 &&
      this.gesture === "drag-out" &&
      sinkVal > 0.92
    ) {
      const pt = this.perim.pointAt(this.anchorS);
      const [cr, cg, cb] = softenLiquidRgb(this.rgbStops[0], this.hostLight);
      const gSpan = 68;
      mCtx.beginPath();
      mCtx.moveTo(
        pt.x - pt.tx * gSpan - pt.nx * 2,
        pt.y - pt.ty * gSpan - pt.ny * 2,
      );
      mCtx.lineTo(
        pt.x + pt.tx * gSpan - pt.nx * 2,
        pt.y + pt.ty * gSpan - pt.ny * 2,
      );
      mCtx.strokeStyle = `rgba(${cr}, ${cg}, ${cb}, ${(0.54 * this.pullGatherGlow).toFixed(3)})`;
      mCtx.lineWidth = 20;
      mCtx.stroke();
    }

    mCtx.restore();

    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(this.mistCanvas, 0, 0, W, H);
    ctx.restore();
    ctx.restore();
  }

  destroy(): void {
    this.destroyed = true;
    if (this.rafId !== null) {
      getWindow()?.cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    if (this.resizeSettleTimer !== null) {
      getWindow()?.clearTimeout(this.resizeSettleTimer);
      this.resizeSettleTimer = null;
    }
    for (const dispose of this.cleanups) {
      dispose();
    }
    this.cleanups.length = 0;
    this.canvas?.remove();
    this.grabPadEl?.remove();
    this.followPillEl?.remove();
    this.canvas = null;
    this.ctx = null;
    this.mistCanvas = null;
    this.mistCtx = null;
    this.grabPadEl = null;
    this.followPillEl = null;
  }
}
