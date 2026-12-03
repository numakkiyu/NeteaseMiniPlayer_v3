import { defaultConfig } from "./defaultConfig";
import { normalizePaletteAlias } from "../theme/presets";
import type {
  NMPv3Config,
  NMPv3PaletteId,
  NMPv3EmbedMode,
  NMPv3Layout,
  NMPv3Position,
  NMPv3Scale,
  NMPv3Theme,
} from "../types";

const themes: NMPv3Theme[] = ["auto", "light", "dark"];
const layouts: NMPv3Layout[] = ["mini", "compact", "dock"];
const embedModes: NMPv3EmbedMode[] = ["page", "article"];
const positions: NMPv3Position[] = [
  "static",
  "top-left",
  "top-right",
  "bottom-left",
  "bottom-right",
];

export function supportsFollowLyrics(config: NMPv3Config): boolean {
  return config.position !== "static" && config.embedMode !== "article";
}

/**
 * 将用户传入的松散配置规范化为完整的 NMPv3Config
 * 处理枚举校验、embed/article 互斥逻辑、数值边界裁剪
 */
export function normalizeConfig(
  config: Partial<NMPv3Config> = {},
): NMPv3Config {
  const requestedEmbedMode = normalizeEnumOrUndefined(
    config.embedMode,
    embedModes,
  );
  const embedMode =
    requestedEmbedMode ??
    (normalizeBoolean(config.embed, defaultConfig.embed)
      ? "article"
      : defaultConfig.embedMode);
  const embed = embedMode === "article";
  const isArticleEmbed = embedMode === "article";
  const layout = isArticleEmbed
    ? normalizeEnum(config.layout, layouts, "mini")
    : normalizeEnum(config.layout, layouts, defaultConfig.layout);
  const position = isArticleEmbed
    ? "static"
    : normalizeEnum(config.position, positions, defaultConfig.position);

  return {
    ...defaultConfig,
    ...config,
    theme: normalizeEnum(config.theme, themes, defaultConfig.theme),
    layout,
    embed,
    embedMode,
    position,
    volume: normalizeVolume(config.volume),
    autoplay: normalizeBoolean(config.autoplay, defaultConfig.autoplay),
    showLyrics: normalizeBoolean(config.showLyrics, defaultConfig.showLyrics),
    showPlaylist: isArticleEmbed
      ? false
      : normalizeBoolean(config.showPlaylist, defaultConfig.showPlaylist),
    defaultMinimized: isArticleEmbed
      ? false
      : normalizeBoolean(
          config.defaultMinimized,
          defaultConfig.defaultMinimized,
        ),
    autoPauseOnHidden: normalizeBoolean(
      config.autoPauseOnHidden,
      defaultConfig.autoPauseOnHidden,
    ),
    remember: normalizeBoolean(config.remember, defaultConfig.remember),
    storageKey: config.storageKey || undefined,
    draggable: isArticleEmbed
      ? false
      : normalizeBoolean(config.draggable, defaultConfig.draggable),
    hotkeys: normalizeBoolean(config.hotkeys, defaultConfig.hotkeys),
    idleOpacity: normalizeOpacity(config.idleOpacity),
    scale: normalizeScale(config.scale),
    palette: normalizePaletteId(config.palette),
    paletteFollowHost: normalizePaletteFollowHost(config.paletteFollowHost),
    fluidEdge: isArticleEmbed
      ? false
      : normalizeBoolean(config.fluidEdge, defaultConfig.fluidEdge),
    followLyrics: isArticleEmbed
      ? false
      : normalizeBoolean(config.followLyrics, defaultConfig.followLyrics),
    apiBaseUrl: normalizeApiBaseUrl(
      config.apiBaseUrl,
      defaultConfig.apiBaseUrl,
    ),
  };
}

/**
 * 校验接口基地址。
 *
 * apiBaseUrl 决定所有歌曲、歌单、歌词、音频地址的请求去向。
 * 它可能来自 HTML 属性或短代码，必须限定协议、拒绝内嵌凭据，
 * 非法值一律回落到默认值而不是原样使用。
 * 允许相对路径（例如 "/api"）——部署在同源反代后面是常见用法。
 */
function normalizeApiBaseUrl(
  value: unknown,
  fallback: string | undefined,
): string | undefined {
  if (typeof value !== "string") {
    return fallback;
  }

  const raw = value.trim();

  if (!raw) {
    return fallback;
  }

  try {
    const url = new URL(raw, "https://nmpv3.invalid/");

    if (url.protocol !== "https:" && url.protocol !== "http:") {
      return fallback;
    }

    // 不允许把凭据塞进 URL
    if (url.username || url.password) {
      return fallback;
    }

    return raw;
  } catch {
    return fallback;
  }
}

export function mergeConfig(
  ...configs: Array<Partial<NMPv3Config> | undefined>
): Partial<NMPv3Config> {
  const merged: Partial<NMPv3Config> = {};

  for (const config of configs) {
    if (!config) {
      continue;
    }

    // 后一层显式传 embed（未同时传 embedMode）时清掉前一层残留的 embedMode，反之亦然
    if (config.embed !== undefined && config.embedMode === undefined) {
      delete merged.embedMode;
    } else if (config.embedMode !== undefined && config.embed === undefined) {
      delete merged.embed;
    }

    // 切换到 article 时，若本层没有显式指定布局，不继承浮动模式的 compact/dock；
    // 清掉继承值后由 normalizeConfig 应用 article 默认的 mini 布局。
    const nextEmbedMode =
      config.embedMode ?? (config.embed === true ? "article" : undefined);
    if (nextEmbedMode === "article" && config.layout === undefined) {
      delete merged.layout;
    }

    for (const [key, value] of Object.entries(config) as Array<
      [keyof NMPv3Config, NMPv3Config[keyof NMPv3Config] | undefined]
    >) {
      if (value !== undefined) {
        merged[key] = value as never;
      }
    }
  }

  return merged;
}

/**
 * 从 DOM 元素的 HTML 属性和 dataset 中提取播放器配置
 * 兼容 v2 的 auto-pause 旧属性（语义反转：auto-pause=true → autoPauseOnHidden=false）
 */
export function configFromElement(element: HTMLElement): Partial<NMPv3Config> {
  const embedConfig = readEmbedConfig(element);
  const legacyAutoPause = booleanAttribute(element, "auto-pause");
  const autoPauseOnHidden =
    legacyAutoPause == null
      ? booleanAttribute(element, "auto-pause-on-hidden")
      : !legacyAutoPause;

  return {
    songId: element.getAttribute("song-id") ?? element.dataset.songId,
    playlistId:
      element.getAttribute("playlist-id") ?? element.dataset.playlistId,
    theme: (element.getAttribute("theme") as NMPv3Theme | null) ?? undefined,
    layout: (element.getAttribute("layout") as NMPv3Layout | null) ?? undefined,
    ...embedConfig,
    position:
      (element.getAttribute("position") as NMPv3Position | null) ?? undefined,
    volume: numberAttribute(element, "volume"),
    apiBaseUrl:
      element.getAttribute("api-base-url") ?? element.dataset.apiBaseUrl,
    autoplay: booleanAttribute(element, "autoplay"),
    showLyrics: booleanAttribute(element, "lyric", "showLyrics"),
    showPlaylist: booleanAttribute(element, "playlist", "showPlaylist"),
    defaultMinimized: booleanAttribute(element, "default-minimized"),
    autoPauseOnHidden,
    remember: booleanAttribute(element, "remember"),
    storageKey:
      element.getAttribute("storage-key") ?? element.dataset.storageKey,
    draggable: booleanAttribute(element, "draggable"),
    hotkeys: booleanAttribute(element, "hotkeys"),
    idleOpacity: numberAttribute(element, "idle-opacity"),
    scale: scaleAttribute(element),
    palette: paletteAttribute(element),
    paletteFollowHost: paletteFollowHostAttribute(element),
    fluidEdge: booleanAttribute(element, "fluid-edge", "fluidEdge"),
    followLyrics: booleanAttribute(element, "follow-lyrics", "followLyrics"),
  };
}

function readEmbedConfig(element: HTMLElement): Partial<NMPv3Config> {
  const rawEmbed =
    element.getAttribute("embed") ?? element.dataset.embed ?? undefined;
  const rawMode =
    element.getAttribute("embed-mode") ?? element.dataset.embedMode ?? rawEmbed;

  if (rawMode === "article" || rawMode === "page") {
    return {
      embed: rawMode === "article",
      embedMode: rawMode,
    };
  }

  if (rawEmbed == null) {
    return {};
  }

  return {
    embed: rawEmbed !== "false",
    embedMode: rawEmbed === "false" ? "page" : "article",
  };
}

function normalizeEnum<T extends string>(
  value: T | undefined,
  allowed: T[],
  fallback: T,
): T {
  return value && allowed.includes(value) ? value : fallback;
}

function normalizeEnumOrUndefined<T extends string>(
  value: T | undefined,
  allowed: T[],
): T | undefined {
  return value && allowed.includes(value) ? value : undefined;
}

function normalizeVolume(volume: number | undefined): number {
  if (typeof volume !== "number" || Number.isNaN(volume)) {
    return defaultConfig.volume;
  }

  return Math.min(1, Math.max(0, volume));
}

/** 色板 id：非法值回退默认 */
function normalizePaletteId(value: unknown): NMPv3PaletteId {
  return normalizePaletteAlias(value) ?? defaultConfig.palette;
}

/** 跟随宿主开关：只有显式 false 才关闭 */
function normalizePaletteFollowHost(value: unknown): boolean {
  if (typeof value === "boolean") {
    return value;
  }
  if (typeof value === "string") {
    const normalized = value.trim().toLowerCase();
    if (normalized === "false") return false;
    if (normalized === "true") return true;
  }
  return defaultConfig.paletteFollowHost;
}

/** 从 HTML 属性读取色板 id */
function paletteAttribute(element: HTMLElement): NMPv3PaletteId | undefined {
  const raw = element.getAttribute("palette") ?? element.dataset.palette;
  return raw ? (normalizePaletteAlias(raw) ?? undefined) : undefined;
}

/** 从 HTML 属性读取「是否跟随宿主」 */
function paletteFollowHostAttribute(element: HTMLElement): boolean | undefined {
  const raw =
    element.getAttribute("palette-follow-host") ??
    element.dataset.paletteFollowHost;
  if (raw == null || raw.trim() === "") {
    return undefined;
  }
  const normalized = raw.trim().toLowerCase();
  if (normalized === "false" || normalized === "0") return false;
  if (normalized === "true" || normalized === "1") return true;
  return undefined;
}

/** 缩放档位：1-10 取整钳制，其余视为 auto */
function normalizeScale(scale: NMPv3Scale | undefined): NMPv3Scale {
  if (scale === "auto") {
    return "auto";
  }

  if (typeof scale !== "number" || Number.isNaN(scale)) {
    return defaultConfig.scale;
  }

  return Math.min(10, Math.max(1, Math.round(scale)));
}

/** 从 HTML 属性解析缩放档位，接受 1-10 或 auto */
function scaleAttribute(element: HTMLElement): NMPv3Scale | undefined {
  const raw = element.getAttribute("scale") ?? element.dataset.scale;

  if (raw == null || raw.trim() === "") {
    return undefined;
  }

  const normalized = raw.trim().toLowerCase();

  if (normalized === "auto") {
    return "auto";
  }

  const value = Number(normalized);
  return Number.isFinite(value) ? value : undefined;
}

function normalizeOpacity(opacity: number | undefined): number {
  if (typeof opacity !== "number" || Number.isNaN(opacity)) {
    return defaultConfig.idleOpacity;
  }

  return Math.min(1, Math.max(0.1, opacity));
}

function normalizeBoolean(
  value: boolean | undefined,
  fallback: boolean,
): boolean {
  return typeof value === "boolean" ? value : fallback;
}

function booleanAttribute(
  element: HTMLElement,
  attributeName: string,
  datasetName?: string,
): boolean | undefined {
  const raw =
    element.getAttribute(attributeName) ??
    element.dataset[datasetName ?? toDatasetKey(attributeName)];

  if (raw == null) {
    return undefined;
  }

  return raw !== "false";
}

function numberAttribute(
  element: HTMLElement,
  attributeName: string,
): number | undefined {
  const raw =
    element.getAttribute(attributeName) ??
    element.dataset[toDatasetKey(attributeName)];

  if (raw == null || raw.trim() === "") {
    return undefined;
  }

  const value = Number(raw);
  return Number.isFinite(value) ? value : undefined;
}

function toDatasetKey(attributeName: string): string {
  return attributeName.replace(/-([a-z])/g, (_, char: string) =>
    char.toUpperCase(),
  );
}
