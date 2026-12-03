import { supportsFollowLyrics } from "../config/normalizeConfig";
import { icons } from "./icons";
import { getWindow } from "../utils/env";
import { safeResourceUrl } from "../utils/url";
import {
  classNames as c,
  cx,
  playModeClassNames,
  stateClassNames as sc,
} from "./classNames";
import type {
  NMPv3Config,
  NMPv3LoadStatus,
  NMPv3LyricLine,
  NMPv3LyricStatus,
  NMPv3PlayMode,
  NMPv3Song,
} from "../types";

export interface NMPv3ViewState {
  song: NMPv3Song | null;
  isPlaying: boolean;
  currentTime: number;
  seekPreviewTime?: number;
  duration: number;
  volume: number;
  status: NMPv3LoadStatus;
  errorMessage?: string;
  lyric: NMPv3LyricLine | null;
  lyrics?: NMPv3LyricLine[];
  lyricIndex?: number;
  lyricProgress?: number;
  lyricStatus: NMPv3LyricStatus;
  playMode: NMPv3PlayMode;
  currentIndex: number;
  playlist: NMPv3Song[];
  showLyrics: boolean;
  followLyrics?: boolean;
  isPlaylistOpen: boolean;
  isMinimized: boolean;
}

export interface NMPv3RenderedElements {
  root: HTMLElement;
  cardShadow?: HTMLElement;
  shellBg?: HTMLElement;
  auraBg?: HTMLElement;
  meltTint?: HTMLElement;
  shellStroke?: SVGSVGElement;
  shellStrokePath?: SVGPathElement;
  strokeFadeGrad?: SVGLinearGradientElement;
  strokeFadeMaskRect?: SVGRectElement;
  inner?: HTMLElement;
  cover: HTMLImageElement;
  fallbackCover: HTMLElement;
  title: HTMLElement;
  titleText: HTMLElement;
  artist: HTMLElement;
  artistText: HTMLElement;
  album: HTMLElement;
  order: HTMLElement;
  modeBadge: HTMLElement;
  lyricsContainer?: HTMLElement;
  lyricViewport?: HTMLElement;
  lyricRail?: HTMLElement;
  lyricPrev?: HTMLElement;
  lyricCurrent?: HTMLElement;
  lyricNext?: HTMLElement;
  lyricOriginal: HTMLElement;
  lyricOriginalText: HTMLElement;
  lyricTranslation: HTMLElement;
  lyricTranslationText: HTMLElement;
  playButton: HTMLButtonElement;
  playIcon: HTMLElement;
  previousButton: HTMLButtonElement;
  nextButton: HTMLButtonElement;
  progressTrack: HTMLElement;
  progressBar: HTMLElement;
  seekPreview: HTMLElement;
  currentTime: HTMLElement;
  totalTime: HTMLElement;
  volumeTrack: HTMLElement;
  volumeBar: HTMLElement;
  followLyricsButton?: HTMLButtonElement;
  modeButton: HTMLButtonElement;
  playlistButton: HTMLButtonElement;
  minimizeButton: HTMLButtonElement;
  coverWrap: HTMLButtonElement;
  playlistPanel: HTMLElement;
  playlistList: HTMLElement;
  status: HTMLElement;
  miniPanel: HTMLElement;
  miniTitle: HTMLElement;
  miniSubtitle: HTMLElement;
  miniMode: HTMLElement;
}

const SVG_NS = "http://www.w3.org/2000/svg";

/**
 * 首次渲染播放器 DOM 骨架并返回所有可交互元素的引用
 */
export function renderPlayerShell(
  target: HTMLElement,
  config: NMPv3Config,
): NMPv3RenderedElements {
  target.innerHTML = "";

  const root = element("div", c.player);
  applyRootConfig(root, config);
  root.dataset.status = "idle";
  root.tabIndex = 0;
  root.setAttribute("role", "group");
  root.setAttribute("aria-label", "NeteaseMiniPlayer v3");

  /* 贴边动画使用的背景和描边遮罩 */
  const cardShadow = element("div", c.cardShadow);
  cardShadow.setAttribute("aria-hidden", "true");

  const shellBg = element("div", c.shellBg);
  shellBg.setAttribute("aria-hidden", "true");
  const auraBg = element("div", c.auraBg);
  const meltTint = element("div", c.meltTint);
  shellBg.append(auraBg, meltTint);

  const shellStroke = document.createElementNS(SVG_NS, "svg");
  shellStroke.setAttribute("class", c.shellStroke);
  shellStroke.setAttribute("aria-hidden", "true");

  const shellStrokePath = document.createElementNS(SVG_NS, "path");
  shellStrokePath.setAttribute("class", c.shellStrokePath);
  shellStroke.append(shellStrokePath);

  /* 可独立应用遮罩和变换的内容层 */
  const inner = element("div", c.inner);

  const main = element("div", c.main);
  const miniPanel = element("div", c.miniPanel);
  miniPanel.setAttribute("aria-hidden", "true");
  const miniTitle = element("div", c.miniTitle);
  const miniSubtitle = element("div", c.miniSubtitle);
  const miniMode = element("div", c.miniMode);
  const miniActions = element("div", c.miniActions);
  miniActions.setAttribute("aria-hidden", "true");
  miniPanel.append(miniTitle, miniSubtitle, miniMode, miniActions);

  const coverWrap = element("button", c.coverButton) as HTMLButtonElement;
  coverWrap.type = "button";
  coverWrap.setAttribute("aria-label", "在网易云音乐打开当前歌曲");

  const cover = document.createElement("img");
  cover.className = c.cover;
  cover.alt = "";
  cover.loading = "lazy";
  cover.dataset.loaded = "false";
  coverWrap.dataset.hasCover = "false";
  cover.addEventListener("error", () => {
    cover.dataset.failed = "true";
    cover.dataset.loaded = "false";
    cover.hidden = true;
    fallbackCover.hidden = false;
    coverWrap.dataset.hasCover = "false";
  });
  cover.addEventListener("load", () => {
    delete cover.dataset.failed;
    cover.dataset.loaded = "true";
    cover.hidden = false;
    coverWrap.dataset.hasCover = "true";
  });

  const fallbackCover = element("span", c.coverFallback);
  fallbackCover.setAttribute("aria-hidden", "true");
  coverWrap.append(fallbackCover, cover, element("span", c.vinylRing));

  const body = element("div", c.body);
  const headerRow = element("div", c.headerRow);
  const title = element("div", c.title);
  const titleText = element("span", c.titleText);
  title.append(titleText);
  headerRow.append(title);

  const subRow = element("div", c.subRow);
  const artist = element("div", c.artist);
  const artistText = element("span", c.artistText);
  artist.append(artistText);
  const meta = element("div", c.meta);
  const album = element("span", c.album);
  const order = element("span", c.order);
  const modeBadge = element("span", c.modeBadge);
  meta.append(album, order, modeBadge);
  subRow.append(artist, meta);

  /* 歌词轨包含相邻句，.nmpv3-lyric-original 只承载当前句原文 */
  const lyrics = element("div", c.lyrics);
  const lyricViewport = element("div", c.lyricViewport);
  const lyricRail = element("div", c.lyricRail);

  const lyricPrev = element("div", cx(c.lyricLine, c.lyricPrev));
  lyricPrev.setAttribute("aria-hidden", "true");
  lyricPrev.hidden = true;

  const lyricCurrent = element("div", cx(c.lyricLine, c.lyricCurrent));
  const lyricOriginal = element("div", c.lyricOriginal);
  const lyricOriginalText = element("span", c.lyricOriginalText);
  lyricOriginal.append(lyricOriginalText);
  const lyricTranslation = element("div", c.lyricTranslation);
  const lyricTranslationText = element("span", c.lyricTranslationText);
  lyricTranslation.append(lyricTranslationText);
  lyricCurrent.append(lyricOriginal, lyricTranslation);

  const lyricNext = element("div", cx(c.lyricLine, c.lyricNext));
  lyricNext.setAttribute("aria-hidden", "true");
  lyricNext.hidden = true;

  lyricRail.append(lyricPrev, lyricCurrent, lyricNext);
  lyricViewport.append(lyricRail);
  lyrics.append(lyricViewport);

  body.append(headerRow, subRow, lyrics);

  const controls = element("div", c.controls);
  const previousButton = iconButton(c.previousButton, "上一首", icons.previous);
  const playButton = iconButton(c.playButton, "播放", icons.play);
  const playIcon = playButton.querySelector("span") as HTMLElement;
  const nextButton = iconButton(c.nextButton, "下一首", icons.next);
  controls.append(previousButton, playButton, nextButton);
  main.append(coverWrap, miniPanel, body, controls);

  const bottom = element("div", c.bottom);
  const progress = element("div", c.progress);
  const currentTime = element("span", cx(c.time, c.currentTime));
  const progressTrack = element("button", c.progressTrack) as HTMLButtonElement;
  progressTrack.type = "button";
  progressTrack.setAttribute("role", "slider");
  progressTrack.setAttribute("aria-label", "播放进度");
  progressTrack.setAttribute("aria-valuemin", "0");
  progressTrack.setAttribute("aria-valuenow", "0");
  const progressBar = element("span", c.progressBar);
  const seekPreview = element("span", c.seekPreview);
  seekPreview.hidden = true;
  seekPreview.setAttribute("aria-hidden", "true");
  progressTrack.append(progressBar, seekPreview);
  const totalTime = element("span", cx(c.time, c.totalTime));
  progress.append(currentTime, progressTrack, totalTime);

  const tools = element("div", c.tools);
  const volume = element("div", c.volume);
  volume.innerHTML = icons.volume;
  const volumeTrack = element("button", c.volumeTrack) as HTMLButtonElement;
  volumeTrack.type = "button";
  volumeTrack.setAttribute("role", "slider");
  volumeTrack.setAttribute("aria-label", "音量");
  volumeTrack.setAttribute("aria-valuemin", "0");
  volumeTrack.setAttribute("aria-valuemax", "100");
  const volumeBar = element("span", c.volumeBar);
  volumeTrack.append(volumeBar);
  volume.append(volumeTrack);

  const followLyricsButton = iconButton(
    c.followLyricsToggle,
    "外置随歌歌词",
    icons.followLyrics,
  );
  const modeButton = iconButton(c.modeButton, "切换播放模式", icons.loop);
  const playlistButton = iconButton(c.playlistToggle, "显示歌单", icons.list);
  const minimizeButton = iconButton(
    c.minimizeButton,
    "收起成唱片",
    icons.minimize,
  );
  tools.append(
    volume,
    followLyricsButton,
    modeButton,
    playlistButton,
    minimizeButton,
  );
  bottom.append(progress, tools);

  const status = element("div", c.status);
  inner.append(main, bottom, status);

  const playlistPanel = element("div", c.playlistPanel);
  const playlistList = element("div", c.playlistList);
  playlistPanel.append(playlistList);

  root.append(cardShadow, shellBg, shellStroke, inner, playlistPanel);
  target.append(root);

  return {
    root,
    cardShadow,
    shellBg,
    auraBg,
    meltTint,
    shellStroke,
    shellStrokePath,
    inner,
    cover,
    fallbackCover,
    title,
    titleText,
    artist,
    artistText,
    album,
    order,
    modeBadge,
    lyricsContainer: lyrics,
    lyricViewport,
    lyricRail,
    lyricPrev,
    lyricCurrent,
    lyricNext,
    lyricOriginal,
    lyricOriginalText,
    lyricTranslation,
    lyricTranslationText,
    playButton,
    playIcon,
    previousButton,
    nextButton,
    progressTrack,
    progressBar,
    seekPreview,
    currentTime,
    totalTime,
    volumeTrack,
    volumeBar,
    followLyricsButton,
    modeButton,
    playlistButton,
    minimizeButton,
    coverWrap,
    playlistPanel,
    playlistList,
    status,
    miniPanel,
    miniTitle,
    miniSubtitle,
    miniMode,
  };
}

/** 保存上次渲染的歌曲和歌词行，用于判断是否播放换行动画 */
const lyricTransitionCache = new WeakMap<
  HTMLElement,
  { songId: string; index: number }
>();

/**
 * 增量更新 UI：仅修改已变化的文本、样式和属性
 * 不重新创建 DOM，避免丢失事件绑定
 */
export function updatePlayerView(
  elements: NMPv3RenderedElements,
  config: NMPv3Config,
  state: NMPv3ViewState,
): void {
  applyRootConfig(elements.root, config);
  elements.root.dataset.status = state.status;
  elements.root.classList.toggle(sc.isPlaying, state.isPlaying);
  elements.root.classList.toggle(sc.isMinimized, state.isMinimized);

  elements.coverWrap.setAttribute(
    "aria-label",
    state.isMinimized ? "展开播放器" : "在网易云音乐打开当前歌曲",
  );
  elements.root.classList.toggle(sc.playlistOpen, state.isPlaylistOpen);
  elements.root.classList.toggle(sc.isArticle, config.embedMode === "article");

  const song = state.song;
  const isSingleSong = state.playlist.length <= 1;
  const hasError = state.status === "error";
  const isLoading = state.status === "loading";

  elements.titleText.textContent = song?.name
    ? song.name
    : hasError
      ? "暂时无法播放"
      : isLoading
        ? "正在加载…"
        : "网易云音乐";
  elements.artistText.textContent = hasError
    ? ""
    : isLoading
      ? ""
      : song?.artists || "";
  elements.artist.hidden = !elements.artistText.textContent;
  syncMarquee(elements.title, elements.titleText, "x");
  syncMarquee(elements.artist, elements.artistText, "x");

  elements.album.textContent = song?.album ? song.album : "";
  elements.album.hidden = !song?.album;
  elements.order.textContent =
    state.playlist.length > 0
      ? `${state.currentIndex + 1}/${state.playlist.length}`
      : "0/0";
  elements.order.hidden = isSingleSong;
  elements.modeBadge.textContent = playModeTitle(state.playMode);
  elements.modeBadge.className = cx(
    c.modeBadge,
    playModeClassNames[state.playMode],
  );
  elements.modeBadge.hidden = isSingleSong;

  const coverFailed = elements.cover.dataset.failed === "true";
  const picUrl = song?.picUrl ?? "";
  const hasPic = picUrl.length > 0;

  if (!hasPic || coverFailed) {
    elements.cover.hidden = true;
    elements.cover.dataset.loaded = "false";
    elements.fallbackCover.hidden = false;
    elements.coverWrap.dataset.hasCover = "false";
  } else if (elements.cover.getAttribute("src") !== picUrl) {
    delete elements.cover.dataset.failed;
    elements.cover.dataset.loaded = "false";
    elements.cover.hidden = false;
    elements.fallbackCover.hidden = false;
    elements.coverWrap.dataset.hasCover = "false";
    elements.cover.src = picUrl;
    if (elements.cover.complete && elements.cover.naturalWidth > 0) {
      elements.cover.dataset.loaded = "true";
      elements.coverWrap.dataset.hasCover = "true";
    }
  } else if (elements.cover.complete && elements.cover.naturalWidth > 0) {
    elements.cover.hidden = false;
    elements.cover.dataset.loaded = "true";
    elements.coverWrap.dataset.hasCover = "true";
  }

  /* ---------- 逐句平滑滚动歌词与句内进度 ---------- */
  const lyric = state.lyric;
  const allLyrics = state.lyrics ?? [];
  const activeIdx =
    typeof state.lyricIndex === "number"
      ? state.lyricIndex
      : lyric
        ? allLyrics.indexOf(lyric)
        : -1;
  const fallbackText = lyric?.text
    ? ""
    : lyricFallback(state.status, state.lyricStatus);

  if (elements.lyricViewport) {
    elements.lyricViewport.hidden = !state.showLyrics;
  }

  elements.lyricOriginalText.textContent = state.showLyrics
    ? lyric?.text || fallbackText
    : "";

  const isPlaceholder =
    state.showLyrics && !lyric?.text && Boolean(fallbackText);
  elements.lyricOriginal.dataset.placeholder = String(isPlaceholder);

  const lineProgressPct =
    state.showLyrics && lyric?.text && typeof state.lyricProgress === "number"
      ? Math.round(Math.max(0, Math.min(1, state.lyricProgress)) * 1000) / 10
      : 100;
  elements.lyricOriginal.style.setProperty(
    "--nmpv3-lyric-progress",
    `${lineProgressPct}%`,
  );

  elements.lyricTranslationText.textContent =
    state.showLyrics && lyric?.translation ? lyric.translation : "";
  elements.lyricTranslation.hidden = !state.showLyrics || !lyric?.translation;

  const hasMultiLyrics =
    state.showLyrics && allLyrics.length > 1 && !isPlaceholder;
  const prevLine =
    hasMultiLyrics && activeIdx > 0 ? allLyrics[activeIdx - 1] : null;
  const nextLine =
    hasMultiLyrics && activeIdx + 1 < allLyrics.length
      ? allLyrics[activeIdx + 1]
      : null;

  if (elements.lyricsContainer) {
    elements.lyricsContainer.dataset.multiline = String(
      Boolean(prevLine || nextLine),
    );
  }

  if (elements.lyricPrev) {
    elements.lyricPrev.textContent = prevLine?.text ?? "";
    elements.lyricPrev.hidden = !prevLine?.text;
    if (prevLine) {
      elements.lyricPrev.dataset.lyricTime = String(prevLine.time);
    } else {
      delete elements.lyricPrev.dataset.lyricTime;
    }
  }

  if (elements.lyricCurrent) {
    if (lyric && hasMultiLyrics) {
      elements.lyricCurrent.dataset.lyricTime = String(lyric.time);
    } else {
      delete elements.lyricCurrent.dataset.lyricTime;
    }
  }

  if (elements.lyricNext) {
    elements.lyricNext.textContent = nextLine?.text ?? "";
    elements.lyricNext.hidden = !nextLine?.text;
    if (nextLine) {
      elements.lyricNext.dataset.lyricTime = String(nextLine.time);
    } else {
      delete elements.lyricNext.dataset.lyricTime;
    }
  }

  if (elements.lyricRail && state.showLyrics) {
    const prevMeta = lyricTransitionCache.get(elements.lyricRail);
    const currentSongId = song?.id ?? "";
    if (
      prevMeta &&
      prevMeta.songId === currentSongId &&
      prevMeta.index !== activeIdx &&
      activeIdx >= 0
    ) {
      const direction = activeIdx > prevMeta.index ? 1 : -1;
      animateLyricRailStep(elements.lyricRail, direction);
    }
    lyricTransitionCache.set(elements.lyricRail, {
      songId: currentSongId,
      index: activeIdx,
    });
  } else if (elements.lyricRail) {
    lyricTransitionCache.delete(elements.lyricRail);
  }

  syncMarquee(elements.lyricOriginal, elements.lyricOriginalText, "x");
  syncMarquee(elements.lyricTranslation, elements.lyricTranslationText, "x");
  if (elements.followLyricsButton) {
    const followOn = Boolean(state.followLyrics ?? config.followLyrics);
    elements.followLyricsButton.hidden = !supportsFollowLyrics(config);
    elements.followLyricsButton.classList.toggle(sc.active, followOn);
    elements.followLyricsButton.setAttribute("aria-pressed", String(followOn));
  }

  setIconHtml(elements.playIcon, state.isPlaying ? icons.pause : icons.play);
  elements.playButton.setAttribute(
    "aria-label",
    state.isPlaying ? "暂停" : "播放",
  );
  renderProgressPosition(
    elements,
    state.seekPreviewTime ?? state.currentTime,
    state.duration,
  );

  const total = state.duration > 0 ? state.duration : 0;
  elements.progressTrack.setAttribute(
    "aria-valuemax",
    String(Math.round(total)),
  );
  elements.progressTrack.setAttribute(
    "aria-valuenow",
    String(Math.round(state.currentTime)),
  );
  elements.progressTrack.setAttribute(
    "aria-valuetext",
    total > 0
      ? `${formatTime(state.currentTime)} / ${formatTime(total)}`
      : "尚未加载",
  );
  elements.totalTime.textContent = formatDurationLabel(state.duration);
  elements.volumeBar.style.width = `${Math.round(state.volume * 100)}%`;
  elements.volumeTrack.setAttribute(
    "aria-valuenow",
    String(Math.round(state.volume * 100)),
  );
  elements.volumeTrack.setAttribute(
    "aria-valuetext",
    `音量 ${Math.round(state.volume * 100)}%`,
  );
  setIconHtml(
    elements.modeButton,
    `<span>${playModeIcon(state.playMode)}</span>`,
  );
  elements.modeButton.removeAttribute("title");
  elements.modeButton.setAttribute("aria-label", playModeTitle(state.playMode));
  elements.modeButton.hidden = isSingleSong;
  elements.playlistButton.classList.toggle(sc.active, state.isPlaylistOpen);
  elements.playlistButton.setAttribute(
    "aria-expanded",
    String(state.isPlaylistOpen),
  );
  elements.playlistButton.hidden =
    !config.showPlaylist ||
    config.embedMode === "article" ||
    state.playlist.length <= 1;
  elements.previousButton.hidden =
    config.embedMode === "article" || isSingleSong;
  elements.nextButton.hidden = config.embedMode === "article" || isSingleSong;
  elements.minimizeButton.hidden =
    config.embedMode === "article" || config.position === "static";
  setIconHtml(
    elements.minimizeButton,
    `<span>${state.isMinimized ? icons.maximize : icons.minimize}</span>`,
  );
  elements.minimizeButton.setAttribute(
    "aria-label",
    state.isMinimized ? "展开播放器" : "收起成唱片",
  );

  if (state.status === "error") {
    elements.status.textContent = friendlyErrorMessage(state.errorMessage);
    elements.status.setAttribute("aria-label", state.errorMessage ?? "");
    elements.status.hidden = false;
  } else {
    elements.status.textContent = "";
    elements.status.removeAttribute("aria-label");
    elements.status.hidden = true;
  }

  elements.miniTitle.textContent = song?.name || "正在加载…";
  elements.miniSubtitle.textContent = song?.artists || "";
  elements.miniMode.textContent = playModeTitle(state.playMode);
  elements.miniMode.hidden = isSingleSong;

  renderPlaylist(elements, state);
}

function animateLyricRailStep(rail: HTMLElement, direction: 1 | -1): void {
  const win = getWindow();
  if (!win || win.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches) {
    return;
  }

  rail.style.transition = "none";
  rail.style.transform = `translate3d(0, ${direction * 13}px, 0)`;

  if (typeof win.requestAnimationFrame === "function") {
    win.requestAnimationFrame(() => {
      rail.style.transition = "transform 380ms cubic-bezier(0.22, 1, 0.36, 1)";
      rail.style.transform = "translate3d(0, 0, 0)";
    });
  }
}

/** 档位 1-10 映射到缩放因子：5 为 1.0 倍，每档 ±0.1（1→0.6，10→1.5） */
export function scaleFromLevel(level: number): number {
  const clamped = Math.min(10, Math.max(1, level));
  return Math.round((0.6 + (clamped - 1) * 0.1) * 100) / 100;
}

/**
 * 档位对应的基准缩放因子
 * `auto` 固定为 5 档（1.0 倍），窄屏等比收窄由 NMPv3Player.applyScaleFit() 统一计算。
 */
export function resolveScaleFactor(scale: NMPv3Config["scale"]): number {
  return scale === "auto" ? 1 : scaleFromLevel(scale);
}

function applyRootConfig(root: HTMLElement, config: NMPv3Config): void {
  root.dataset.theme = config.theme;
  root.dataset.layout = config.layout;
  root.dataset.embedMode = config.embedMode;
  root.dataset.position = config.position;
  root.dataset.draggable = String(config.draggable);
  root.dataset.fluidEdge = String(config.fluidEdge);
  root.style.setProperty("--nmpv3-idle-opacity", String(config.idleOpacity));
}

function updatePanelSide(
  elements: NMPv3RenderedElements,
  isOpen: boolean,
): void {
  if (!isOpen) {
    return;
  }

  const view = elements.root.ownerDocument?.defaultView;

  if (!view) {
    return;
  }

  const rect = elements.root.getBoundingClientRect();
  const panelHeight = Math.min(348, view.innerHeight - 156);
  const spaceBelow = view.innerHeight - rect.bottom;
  const spaceAbove = rect.top;
  const side =
    spaceBelow < panelHeight + 16 && spaceAbove > spaceBelow ? "top" : "bottom";

  elements.playlistPanel.dataset.panelSide = side;
}

function renderPlaylist(
  elements: NMPv3RenderedElements,
  state: NMPv3ViewState,
): void {
  const isOpen = state.isPlaylistOpen && state.playlist.length > 1;

  updatePanelSide(elements, isOpen);
  const previousPanelState = elements.playlistPanel.dataset.state;
  const previousPlaylistSignature =
    elements.playlistList.dataset.playlistSignature;
  const previousActiveIndex = elements.playlistList.dataset.activeIndex;
  let playlistSignature = playlistSignatureCache.get(elements.playlistList);

  if (
    !playlistSignature ||
    playlistSignature.playlistRef !== state.playlist ||
    playlistSignature.length !== state.playlist.length
  ) {
    const signature = state.playlist
      .map((song) =>
        [
          song.id,
          song.name,
          song.artists ?? "",
          song.picUrl ?? "",
          song.duration ?? "",
        ].join("\u001f"),
      )
      .join("\u001e");
    playlistSignature = {
      playlistRef: state.playlist,
      length: state.playlist.length,
      signature,
    };
    playlistSignatureCache.set(elements.playlistList, playlistSignature);
  }

  const signature = playlistSignature.signature;
  const shouldSyncActiveScroll = shouldSyncPlaylistScroll({
    isOpen,
    previousPanelState,
    previousPlaylistSignature,
    previousActiveIndex,
    playlistSignature: signature,
    currentIndex: state.currentIndex,
  });

  elements.playlistPanel.setAttribute("aria-hidden", String(!isOpen));
  elements.playlistPanel.dataset.state = isOpen ? "open" : "closed";

  if (elements.playlistList.dataset.playlistSignature !== signature) {
    elements.playlistList.textContent = "";
    elements.playlistList.dataset.playlistSignature = signature;
    const items: HTMLButtonElement[] = [];

    state.playlist.forEach((song, index) => {
      const item = element("button", c.playlistItem) as HTMLButtonElement;
      item.type = "button";
      item.dataset.index = String(index);

      if (index < 12) {
        item.style.setProperty(
          "--nmpv3-playlist-item-delay",
          `${index * 12}ms`,
        );
      }

      const number = element("span", c.playlistIndex);
      number.textContent = String(index + 1).padStart(2, "0");
      const cover = document.createElement("img");
      cover.className = c.playlistCover;
      cover.alt = "";
      cover.loading = "lazy";
      cover.draggable = false;
      const coverUrl = safeResourceUrl(song.picUrl);

      if (coverUrl) {
        cover.src = coverUrl;
      } else {
        cover.classList.add(c.noCover);
      }
      const info = element("span", c.playlistInfo);
      const name = element("span", c.playlistName);
      name.textContent = song.name;
      const artist = element("span", c.playlistArtist);
      artist.textContent = song.artists || "未知歌手";
      const duration = element("span", c.playlistDuration);
      duration.textContent = formatTime(
        song.duration ? song.duration / 1000 : 0,
      );
      info.append(name, artist);
      item.append(number, cover, info, duration);
      elements.playlistList.append(item);
      items.push(item);
    });

    playlistItemCache.set(elements.playlistList, items);
  }

  const items =
    playlistItemCache.get(elements.playlistList) ??
    Array.from(
      elements.playlistList.querySelectorAll<HTMLButtonElement>(
        `.${c.playlistItem}`,
      ),
    );
  let active: HTMLElement | undefined;
  const focusedItem = (
    elements.playlistList.getRootNode() as Document | ShadowRoot
  ).activeElement;
  const focusedIndex = items.findIndex((item) => item === focusedItem);
  const previousTabIndex =
    previousPanelState === "open"
      ? items.findIndex((item) => item.tabIndex === 0)
      : -1;
  const focusableIndex =
    focusedIndex >= 0
      ? focusedIndex
      : previousTabIndex >= 0
        ? previousTabIndex
        : Math.max(0, state.currentIndex);

  items.forEach((item, index) => {
    const isActive = index === state.currentIndex;
    item.classList.toggle(sc.active, isActive);
    item.setAttribute("aria-current", isActive ? "true" : "false");
    item.tabIndex = isOpen && index === focusableIndex ? 0 : -1;

    if (isActive) {
      active = item;
    }
  });
  elements.playlistList.dataset.activeIndex = String(state.currentIndex);

  if (active && shouldSyncActiveScroll && focusedIndex < 0) {
    const list = elements.playlistList;
    const activeTop = active.offsetTop;
    const activeBottom = activeTop + active.offsetHeight;

    if (activeTop < list.scrollTop) {
      list.scrollTop = activeTop;
    } else if (activeBottom > list.scrollTop + list.clientHeight) {
      list.scrollTop = activeBottom - list.clientHeight;
    }
  }
}

interface PlaylistSignatureCache {
  playlistRef: readonly NMPv3Song[];
  length: number;
  signature: string;
}

const playlistSignatureCache = new WeakMap<
  HTMLElement,
  PlaylistSignatureCache
>();

const playlistItemCache = new WeakMap<HTMLElement, HTMLButtonElement[]>();

export function shouldSyncPlaylistScroll({
  isOpen,
  previousPanelState,
  previousPlaylistSignature,
  previousActiveIndex,
  playlistSignature,
  currentIndex,
}: {
  isOpen: boolean;
  previousPanelState?: string;
  previousPlaylistSignature?: string;
  previousActiveIndex?: string;
  playlistSignature: string;
  currentIndex: number;
}): boolean {
  if (!isOpen) {
    return false;
  }

  return (
    previousPanelState !== "open" ||
    previousPlaylistSignature !== playlistSignature ||
    previousActiveIndex !== String(currentIndex)
  );
}

/** 图标按钮使用 aria-label 命名，并省略可能遮挡贴边操作的原生提示 */
function iconButton(
  className: string,
  label: string,
  icon: string,
): HTMLButtonElement {
  const button = element(
    "button",
    cx(c.iconButton, className),
  ) as HTMLButtonElement;
  button.type = "button";
  button.setAttribute("aria-label", label);
  button.innerHTML = `<span>${icon}</span>`;
  return button;
}

function element(tagName: string, className: string): HTMLElement {
  const node = document.createElement(tagName);
  node.className = className;
  return node;
}

function setIconHtml(target: HTMLElement, html: string): void {
  if (target.dataset.iconHtml === html) {
    return;
  }

  target.dataset.iconHtml = html;
  target.innerHTML = html;
}

const marqueeTextCache = new WeakMap<HTMLElement, string>();

function syncMarquee(
  container: HTMLElement,
  textEl: HTMLElement,
  axis: "x" | "y",
): void {
  const text = textEl.textContent ?? "";

  if (marqueeTextCache.get(container) === text) {
    return;
  }

  marqueeTextCache.set(container, text);

  if (!text) {
    container.removeAttribute("data-overflow");
    container.style.removeProperty("--nmpv3-marquee-shift");
    return;
  }

  const measure = () => {
    const overflow =
      axis === "x"
        ? textEl.scrollWidth - container.clientWidth
        : textEl.scrollHeight - container.clientHeight;

    if (overflow > 2) {
      container.style.setProperty(
        "--nmpv3-marquee-shift",
        `-${Math.round(overflow) + 1}px`,
      );
      container.style.setProperty(
        "--nmpv3-marquee-duration",
        `${Math.min(16, Math.max(6, 5 + overflow / 12)).toFixed(1)}s`,
      );
      container.dataset.overflow = "true";
      return;
    }

    container.removeAttribute("data-overflow");
    container.style.removeProperty("--nmpv3-marquee-shift");
  };

  if (typeof requestAnimationFrame === "function") {
    requestAnimationFrame(measure);
  } else {
    getWindow()?.setTimeout(measure, 0);
  }
}

export function renderProgressPosition(
  elements: NMPv3RenderedElements,
  time: number,
  duration: number,
): void {
  elements.progressBar.style.width = `${progressPercent(time, duration)}%`;
  elements.currentTime.textContent = formatTime(time);
}

function progressPercent(currentTime: number, duration: number): number {
  if (!Number.isFinite(duration) || duration <= 0) {
    return 0;
  }

  return Math.max(0, Math.min(100, (currentTime / duration) * 100));
}

export function formatTime(time: number): string {
  if (!Number.isFinite(time) || time <= 0) {
    return "0:00";
  }

  const totalSeconds = Math.floor(time);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  if (hours > 0) {
    return `${hours}:${minutes.toString().padStart(2, "0")}:${seconds
      .toString()
      .padStart(2, "0")}`;
  }

  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
}

function lyricFallback(
  status: NMPv3LoadStatus,
  lyricStatus: NMPv3LyricStatus,
): string {
  if (status === "loading" || lyricStatus === "loading") {
    return "正在加载歌词";
  }

  if (lyricStatus === "instrumental") {
    return "纯音乐，请欣赏";
  }

  if (lyricStatus === "empty") {
    return "暂无歌词";
  }

  if (lyricStatus === "error") {
    return "歌词加载失败";
  }

  return "等待歌词";
}

function playModeIcon(mode: NMPv3PlayMode): string {
  if (mode === "single") {
    return icons.single;
  }

  if (mode === "shuffle") {
    return icons.shuffle;
  }

  return icons.loop;
}

export function friendlyErrorMessage(
  message: string | null | undefined,
): string {
  const raw = (message ?? "").trim();

  if (!raw) {
    return "加载失败，请稍后重试";
  }

  if (/not found|找不到|不存在/i.test(raw)) {
    return "歌曲不存在或已下架";
  }

  if (
    /failed to fetch|networkerror|network error|timeout|timed out/i.test(raw)
  ) {
    return "网络连接失败，请稍后重试";
  }

  if (/notallowed|user gesture|user didn't interact|autoplay/i.test(raw)) {
    return "点一下播放按钮开始播放";
  }

  if (/abort/i.test(raw)) {
    return "加载已取消";
  }

  if (/403|404|500|502|503/i.test(raw)) {
    return "服务暂时不可用，请稍后重试";
  }

  return "加载失败，请稍后重试";
}

export function formatDurationLabel(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds <= 0) {
    return "--:--";
  }

  const total = Math.floor(seconds);
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const rest = total % 60;

  if (hours > 0) {
    return `${hours}:${minutes.toString().padStart(2, "0")}:${rest
      .toString()
      .padStart(2, "0")}`;
  }

  return `${minutes}:${rest < 10 ? "0" : ""}${rest}`;
}

function playModeTitle(mode: NMPv3PlayMode): string {
  if (mode === "single") {
    return "单曲播放";
  }

  if (mode === "shuffle") {
    return "随机播放";
  }

  return "循环播放";
}
