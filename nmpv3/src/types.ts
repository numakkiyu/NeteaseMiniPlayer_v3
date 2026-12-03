export type NMPv3Theme = "auto" | "light" | "dark";
export type NMPv3Layout = "mini" | "compact" | "dock";
export type NMPv3EmbedMode = "page" | "article";
export type NMPv3Position =
  "static" | "top-left" | "top-right" | "bottom-left" | "bottom-right";
export type NMPv3PlayMode = "list" | "single" | "shuffle";
/** 播放器尺寸档位：1-10（5 为默认 1.0 倍），auto 表示按视口自动选择 */
export type NMPv3Scale = number | "auto";
/**
 * 预设色板 id（后台配置用的简称）
 * 每套色板内部自带明亮系与暗色系两份种子，
 * 明暗由 theme 解析结果决定，不需要用户再选深还是选浅。
 */
export type NMPv3PaletteId =
  | "dawn" // 晨曦 · 橙红（默认）
  | "jade" // 青竹 · 绿
  | "azure" // 苍穹 · 蓝
  | "amber" // 流金 · 黄
  | "iris" // 紫藤 · 紫
  | "mono"; // 素境 · 拟态无色
export type NMPv3LoadStatus = "idle" | "loading" | "ready" | "error";
export type NMPv3LyricStatus =
  "idle" | "loading" | "ready" | "empty" | "instrumental" | "error" | "hidden";

export interface NMPv3Config {
  songId?: string;
  playlistId?: string;
  theme: NMPv3Theme;
  layout: NMPv3Layout;
  embed: boolean;
  embedMode: NMPv3EmbedMode;
  position: NMPv3Position;
  volume: number;
  autoplay: boolean;
  showLyrics: boolean;
  showPlaylist: boolean;
  defaultMinimized: boolean;
  autoPauseOnHidden: boolean;
  remember: boolean;
  storageKey?: string;
  draggable: boolean;
  hotkeys: boolean;
  idleOpacity: number;
  /** 等比例缩放档位 1-10（5 为默认），或 "auto" 按视口自适应 */
  scale: NMPv3Scale;
  /** 预设色板 id */
  palette: NMPv3PaletteId;
  /** true = 色相与明暗都跟随宿主；false = 色相用色板，明暗用色板自带倾向 */
  paletteFollowHost: boolean;
  /** 是否在浮动模式下启用流体贴边变形与速度耦合水滴跑马灯 */
  fluidEdge: boolean;
  /** 是否在浮动模式下显示外置随歌歌词胶囊（含跑马灯边缘伴随词条） */
  followLyrics: boolean;
  apiBaseUrl?: string;
}

export interface NMPv3Song {
  id: string;
  name: string;
  artists?: string;
  album?: string;
  picUrl?: string;
  url?: string;
  duration?: number;
}

export interface NMPv3Playlist {
  id?: string;
  name?: string;
  songs: NMPv3Song[];
}

export interface NMPv3PlaylistLoadOptions {
  startIndex?: number;
  autoplay?: boolean;
}

export interface NMPv3LyricLine {
  time: number;
  text: string;
  translation?: string;
}

export interface NMPv3State {
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  theme: NMPv3Theme;
  layout: NMPv3Layout;
  embedMode: NMPv3EmbedMode;
  playMode: NMPv3PlayMode;
  currentIndex: number;
  status: NMPv3LoadStatus;
  lyricStatus: NMPv3LyricStatus;
  isMinimized: boolean;
}

export interface NMPv3Player {
  play(): Promise<void>;
  pause(): void;
  /**
   * 静默暂停：仅停止音频与内部状态，不派发 nmpv3:pause 事件
   * 供全局管理器在"其它实例开始播放"时调用，避免把被动打断误报成用户暂停
   */
  pauseSilently(): void;
  toggle(): Promise<void>;
  next(): Promise<void>;
  previous(): Promise<void>;
  loadSong(songId: string): Promise<void>;
  loadPlaylist(playlistId: string): Promise<void>;
  loadPlaylistData(
    playlist: NMPv3Playlist,
    options?: NMPv3PlaylistLoadOptions,
  ): Promise<NMPv3Song | null>;
  setLyrics(lyrics: readonly NMPv3LyricLine[]): void;
  seekTo(time: number): void;
  setVolume(volume: number): void;
  setTheme(theme: NMPv3Theme): void;
  setLayout(layout: NMPv3Layout): void;
  updateConfig(config: Partial<NMPv3Config>): Promise<void>;
  getConfig?(): NMPv3Config;
  getState(): NMPv3State;
  getCurrentSong(): NMPv3Song | null;
  destroy(): void;
}

export interface NMPv3PlayerElement extends HTMLElement {
  getPlayer(): NMPv3Player | null;
  play(): Promise<void>;
  pause(): void;
  toggle(): Promise<void>;
  next(): Promise<void>;
  previous(): Promise<void>;
  loadSong(songId: string): Promise<void>;
  loadPlaylist(playlistId: string): Promise<void>;
  seekTo(time: number): void;
  updateConfig(config: Partial<NMPv3Config>): Promise<void>;
  getConfig?(): NMPv3Config | null;
  getState(): NMPv3State | null;
  getCurrentSong(): NMPv3Song | null;
}

export interface NMPv3Global {
  version: string;
  defaultApiBaseUrl: string;
  init(root?: ParentNode): NMPv3Player[];
  create(
    target: string | HTMLElement,
    config: Partial<NMPv3Config>,
  ): NMPv3Player;
  upgradeLegacy(root?: ParentNode): void;
  processShortcodes(root?: ParentNode): void;
  getPlayers(): NMPv3Player[];
  pauseAll(except?: NMPv3Player): void;
  setGlobalConfig(config: Partial<NMPv3Config>): void;
  setApiBaseUrl(apiBaseUrl: string): void;
  getGlobalConfig(): NMPv3Config;
}

declare global {
  interface Window {
    NMPv3?: NMPv3Global;
    NeteaseMiniPlayer?: NMPv3Global;
    NMPv3ApiBaseUrl?: string;
    NeteaseMiniPlayerApiBaseUrl?: string;
    NMPv3Config?: Partial<NMPv3Config>;
    NeteaseMiniPlayerConfig?: Partial<NMPv3Config>;
  }
}
