import type { NMPv3Theme } from "../types";
import type { NMPv3ResolvedTheme } from "../utils/theme";
import { rotateHue } from "./color";
import { derivePalette, type DerivedPalette } from "./derive";
import {
  analyzeHostColor,
  prefersDarkScheme,
  type HostColorAnalysis,
} from "./host";
import { getPalettePreset, type NMPv3PaletteId } from "./presets";

/** 跟随宿主色相时，宿主色相在插值中的权重 */
const HOST_HUE_BLEND = 0.85;

export interface PaletteResolveInput {
  paletteId: NMPv3PaletteId;
  /** 是否用宿主背景的色相调整色板 */
  paletteFollowHost: boolean;
  /** 显式指定明暗，或由 auto 按宿主背景和系统偏好决定 */
  theme: NMPv3Theme;
  hostElement: HTMLElement | null;
}

export interface PaletteResolved {
  palette: DerivedPalette;
  host: HostColorAnalysis | null;
  /** 最终色相来源，便于诊断 */
  hueSource: "preset" | "host" | "host-blend";
  schemeSource: "preset" | "host" | "theme" | "system";
}

/** 两个色相按权重插值（走最短弧） */
function blendHue(
  baseHue: number,
  targetHue: number,
  targetWeight: number,
): number {
  const delta = ((targetHue - baseHue + 540) % 360) - 180;
  return rotateHue(baseHue, delta * targetWeight);
}

/**
 * 明暗依次取显式 theme、宿主背景和系统偏好
 * 开启 paletteFollowHost 且宿主背景具有足够彩度时，混合宿主与色板的色相
 */
export function resolvePalette(input: PaletteResolveInput): PaletteResolved {
  const preset = getPalettePreset(input.paletteId);

  // auto 模式始终需要宿主背景来判断明暗，色相跟随可单独关闭
  const hostAnalysis = analyzeHostColor(input.hostElement);
  const host = hostAnalysis;

  /* ---------- 明暗 ---------- */
  let scheme: NMPv3ResolvedTheme;
  let schemeSource: PaletteResolved["schemeSource"];

  if (input.theme !== "auto") {
    // 显式 light / dark 永远最高优先
    scheme = input.theme;
    schemeSource = "theme";
  } else if (hostAnalysis) {
    // auto：跟随宿主页面背景的明暗
    scheme = hostAnalysis.scheme;
    schemeSource = "host";
  } else {
    // 采不到宿主背景（如全透明）才回退系统偏好
    scheme = prefersDarkScheme() ? "dark" : "light";
    schemeSource = "system";
  }

  /* ---------- 色相 ---------- */
  const seed = scheme === "dark" ? preset.dark : preset.light;
  let hue = seed.hue;
  let hueSource: PaletteResolved["hueSource"] = "preset";

  if (input.paletteFollowHost && host?.oklch && host.chromaful) {
    hue = blendHue(seed.hue, host.oklch.h, HOST_HUE_BLEND);
    hueSource = "host-blend";
  } else if (input.paletteFollowHost && host) {
    // 宿主背景彩度低于阈值时使用色板色相
    hueSource = "preset";
  }

  const palette = derivePalette(preset, scheme, Math.round(hue * 10) / 10);

  return { palette, host, hueSource, schemeSource };
}

/**
 * 给「宿主取色」推荐一套色板（也可以在 paletteFollowHost = false 时用作 UI 建议）
 */
export function suggestPaletteForHost(
  hostElement: HTMLElement | null,
): NMPv3PaletteId | null {
  return analyzeHostColor(hostElement)?.suggestedPaletteId ?? null;
}
