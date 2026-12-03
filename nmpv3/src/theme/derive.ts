import type { NMPv3ResolvedTheme } from "../utils/theme";
import {
  clamp,
  oklchContrast,
  oklchToHex,
  oklchToRgb,
  oklchToRgba,
  rotateHue,
  type Oklch,
} from "./color";
import type { PalettePreset } from "./presets";

/** 派生出的 CSS 变量集合（键为不带的 --nmpv3- 前缀的部分） */
export type PaletteVariables = Record<string, string>;

export type RgbTriplet = [number, number, number];

export interface FluidPaletteColors {
  surface: RgbTriplet;
  c1: RgbTriplet;
  c2: RgbTriplet;
  c3: RgbTriplet;
  c4: RgbTriplet;
}

/** 单套色板的完整解析结果，便于调试与诊断面板展示 */
export interface DerivedPalette {
  id: string;
  scheme: NMPv3ResolvedTheme;
  hue: number;
  chroma: number;
  variables: PaletteVariables;
  fluidColors: FluidPaletteColors;
  contrast: {
    text: number;
    muted: number;
    faint: number;
    accent: number;
  };
}

/**
 * 对比度门槛。
 *
 * text 7 是 AAA 正文，muted / faint 是辅助文字、字号偏小，
 * 按 AA 的正文标准都要 4.5:1。faint 4.5、muted 5.0 保留清晰层级。
 */
const CONTRAST_TARGETS = {
  text: 7,
  muted: 5,
  faint: 4.5,
  accent: 3,
};

/** 逐步调整前景色的 OKLCH 明度，直到达到目标对比度或迭代次数上限 */
function ensureContrast(
  foreground: Oklch,
  background: Oklch,
  target: number,
  isLight: boolean,
): Oklch {
  const next: Oklch = { ...foreground };

  for (let step = 0; step < 32; step += 1) {
    if (oklchContrast(next, background) >= target) {
      break;
    }
    next.l = clamp(next.l + (isLight ? -0.02 : 0.02), 0, 1);
  }

  return next;
}

/**
 * 从一个色板种子派生整套变量
 * @param preset 预设色板
 * @param scheme 已解析的明暗模式
 * @param hueOverride 可选的色相覆盖值
 */
export function derivePalette(
  preset: PalettePreset,
  scheme: NMPv3ResolvedTheme,
  hueOverride?: number,
): DerivedPalette {
  const isLight = scheme === "light";
  const seed = scheme === "dark" ? preset.dark : preset.light;
  const hue = hueOverride == null ? seed.hue : hueOverride;
  const chromaCap = seed.chroma;
  const isNeumorphic = preset.neumorphic === true;

  /* 底色与文字 */
  const surface: Oklch = {
    l: isLight ? 0.985 : 0.228,
    c: isLight ? 0.004 : 0.011,
    h: hue,
  };
  const surfaceStrong: Oklch = {
    l: isLight ? 1 : 0.268,
    c: isLight ? 0.002 : 0.013,
    h: hue,
  };
  const secondaryBg: Oklch = {
    l: isLight ? 0.956 : 0.198,
    c: isLight ? 0.005 : 0.011,
    h: hue,
  };

  /* 强调色与相邻色相 */
  const accentL = isLight ? 0.67 : 0.73;
  const accent: Oklch = { l: accentL, c: chromaCap, h: hue };
  const accent2: Oklch = {
    l: accentL - 0.03,
    c: chromaCap * 0.8,
    h: rotateHue(hue, 28),
  };
  const accent3: Oklch = {
    l: accentL + 0.04,
    c: chromaCap * 0.76,
    h: rotateHue(hue, -32),
  };

  /* 环境光使用的分裂互补色 */
  const complement1: Oklch = {
    l: accentL - 0.02,
    c: chromaCap * 0.5,
    h: rotateHue(hue, 150),
  };
  const complement2: Oklch = {
    l: accentL + 0.02,
    c: chromaCap * 0.5,
    h: rotateHue(hue, 210),
  };

  /* ---------- 文字层级 ---------- */
  let text: Oklch = {
    l: isLight ? 0.31 : 0.955,
    c: isLight ? 0.011 : 0.008,
    h: hue,
  };
  let muted: Oklch = {
    l: isLight ? 0.52 : 0.79,
    c: isLight ? 0.013 : 0.01,
    h: hue,
  };
  let faint: Oklch = {
    l: isLight ? 0.67 : 0.62,
    c: isLight ? 0.014 : 0.011,
    h: hue,
  };

  text = ensureContrast(text, surface, CONTRAST_TARGETS.text, isLight);
  muted = ensureContrast(muted, surface, CONTRAST_TARGETS.muted, isLight);
  faint = ensureContrast(faint, surface, CONTRAST_TARGETS.faint, isLight);

  const accentSafe = ensureContrast(
    accent,
    surface,
    CONTRAST_TARGETS.accent,
    isLight,
  );

  /* 阴影与边缘高光 */
  const shadowBoost = isNeumorphic ? 1.25 : 1;
  const shadowDark = oklchToRgba(
    { l: isLight ? 0.28 : 0.04, c: 0.01, h: hue },
    (isLight ? 0.095 : 0.46) * shadowBoost,
  );
  const shadowLight = oklchToRgba(
    { l: isLight ? 1 : 0.9, c: 0.003, h: hue },
    (isLight ? 0.88 : 0.05) * shadowBoost,
  );
  const shadowAmbient = oklchToRgba(
    { l: isLight ? 0.24 : 0.02, c: 0.012, h: hue },
    isLight ? 0.055 : 0.28,
  );

  const outsetY = isNeumorphic ? 12 : 14;
  const outsetBlur = isNeumorphic ? 30 : 34;
  const insetSpread = isNeumorphic ? 2 : 1;

  /* 环境光颜色 */
  const flowAlpha = isLight ? 0.2 : 0.17;
  const flowAlpha2 = isLight ? 0.14 : 0.12;
  const flowAlphaComp = isLight ? 0.1 : 0.09;

  /* ---------- 光斑 / 辉光 / 按钮渐变 ---------- */
  const sheen1 = oklchToRgba(accentSafe, isLight ? 0.085 : 0.08);
  const sheen2 = oklchToRgba(accent3, isLight ? 0.065 : 0.06);
  const accentGlow = oklchToRgba(accentSafe, isLight ? 0.22 : 0.28);
  const accentRing = oklchToRgba(accent3, isLight ? 0.36 : 0.34);
  const accentHi: Oklch = {
    l: clamp(accentSafe.l + (isLight ? 0.065 : 0.055), 0.25, 0.92),
    c: accentSafe.c * 0.94,
    h: rotateHue(hue, 8),
  };
  const accentLo: Oklch = {
    l: clamp(accentSafe.l - (isLight ? 0.085 : 0.09), 0.22, 0.88),
    c: Math.min(0.22, accentSafe.c * 1.04),
    h: rotateHue(hue, -8),
  };
  const accentGradient =
    "linear-gradient(148deg, " +
    oklchToRgba(accentHi, 0.98) +
    " 0%, " +
    oklchToRgba(accentSafe, 0.98) +
    " 52%, " +
    oklchToRgba(accentLo, 0.98) +
    " 100%)";

  /* 贴边动画和跑马灯颜色 */
  const fluidC1 = oklchToRgb({
    l: isLight ? 0.74 : 0.65,
    c: Math.min(chromaCap * 0.68, 0.118),
    h: hue,
  });
  const fluidC2 = oklchToRgb({
    l: isLight ? 0.76 : 0.63,
    c: Math.min(chromaCap * 0.58, 0.102),
    h: rotateHue(hue, 26),
  });
  const fluidC3 = oklchToRgb({
    l: isLight ? 0.78 : 0.67,
    c: Math.min(chromaCap * 0.52, 0.094),
    h: rotateHue(hue, -28),
  });
  const fluidC4 = oklchToRgb({
    l: isLight ? 0.75 : 0.61,
    c: Math.min(chromaCap * 0.42, 0.078),
    h: rotateHue(hue, 150),
  });
  const fluidSurface = oklchToRgb(surface);

  const variables: PaletteVariables = {
    "primary-bg": oklchToHex(surface),
    "secondary-bg": oklchToHex(secondaryBg),
    surface: oklchToHex(surface),
    "surface-strong": oklchToHex(surfaceStrong),
    "surface-glass": oklchToRgba(surface, isLight ? 0.88 : 0.86),
    "surface-elevated": oklchToRgba(surfaceStrong, isLight ? 0.96 : 0.93),
    "surface-subtle": oklchToRgba(secondaryBg, isLight ? 0.74 : 0.58),
    accent: oklchToHex(accentSafe),
    "accent-2": oklchToHex(accent2),
    "accent-3": oklchToHex(accent3),
    "accent-soft": oklchToRgba(accentSafe, isLight ? 0.12 : 0.15),
    track: oklchToRgba(text, isLight ? 0.11 : 0.15),
    text: oklchToHex(text),
    muted: oklchToHex(muted),
    faint: oklchToHex(faint),
    border: oklchToRgba(text, isLight ? 0.085 : 0.1),
    "border-strong": oklchToRgba(text, isLight ? 0.13 : 0.15),
    "border-highlight": oklchToRgba(surfaceStrong, isLight ? 0.82 : 0.11),
    "shadow-light": shadowLight,
    "shadow-dark": shadowDark,
    "shadow-outset": isNeumorphic
      ? `8px 10px 22px ${shadowDark}, -4px -4px 12px ${shadowLight}`
      : `0 ${outsetY}px ${outsetBlur}px -8px ${shadowDark}, 0 4px 12px -2px ${shadowAmbient}`,
    "shadow-inset": `inset ${insetSpread}px ${insetSpread}px ${insetSpread + 2}px ${shadowDark}, inset -${insetSpread}px -${insetSpread}px ${insetSpread + 2}px ${shadowLight}`,
    "sheen-1": sheen1,
    "sheen-2": sheen2,
    "accent-glow": accentGlow,
    "accent-ring": accentRing,
    "accent-gradient": accentGradient,
    "flow-1": oklchToRgba(accentSafe, flowAlpha),
    "flow-2": oklchToRgba(accent3, flowAlpha2),
    "flow-3": oklchToRgba(complement1, flowAlphaComp),
    "flow-4": oklchToRgba(complement2, flowAlphaComp),
    "flow-opacity": isLight ? "0.32" : "0.26",
    "flow-speed": isLight ? "12s" : "13s",
    "fluid-surface-rgb": fluidSurface.join(", "),
    "fluid-c1-rgb": fluidC1.join(", "),
    "fluid-c2-rgb": fluidC2.join(", "),
    "fluid-c3-rgb": fluidC3.join(", "),
    "fluid-c4-rgb": fluidC4.join(", "),
  };

  return {
    id: preset.id,
    scheme,
    hue,
    chroma: chromaCap,
    variables,
    fluidColors: {
      surface: fluidSurface,
      c1: fluidC1,
      c2: fluidC2,
      c3: fluidC3,
      c4: fluidC4,
    },
    contrast: {
      text: Math.round(oklchContrast(text, surface) * 100) / 100,
      muted: Math.round(oklchContrast(muted, surface) * 100) / 100,
      faint: Math.round(oklchContrast(faint, surface) * 100) / 100,
      accent: Math.round(oklchContrast(accentSafe, surface) * 100) / 100,
    },
  };
}
