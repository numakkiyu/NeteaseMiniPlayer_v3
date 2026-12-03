import { classNames as c, stateClassNames as sc } from "../ui/classNames";

export const nmpv3Css = `
nmp-player,
.netease-mini-player {
  display: block;
  width: 100%;
  min-width: 0;
  max-width: 100%;
}

.${c.player} {
  --nmpv3-primary-bg: var(--nmpv3-bg, #fafafa);
  --nmpv3-secondary-bg: #f2f3f6;
  --nmpv3-surface: var(--nmpv3-bg, #fafafa);
  --nmpv3-surface-strong: #ffffff;
  --nmpv3-surface-glass: rgba(250, 250, 251, 0.88);
  --nmpv3-surface-elevated: rgba(255, 255, 255, 0.96);
  --nmpv3-surface-subtle: rgba(241, 243, 246, 0.74);
  --nmpv3-accent: #e06338;
  --nmpv3-accent-2: #7665e8;
  --nmpv3-accent-3: #1499c2;
  --nmpv3-accent-soft: rgba(224, 99, 56, 0.12);
  --nmpv3-track: rgba(23, 25, 31, 0.11);
  --nmpv3-text: #272b33;
  --nmpv3-muted: #5f6876;
  --nmpv3-faint: #68717f;
  --nmpv3-danger: #c81e30;
  --nmpv3-border: rgba(24, 27, 34, 0.085);
  --nmpv3-border-strong: rgba(24, 27, 34, 0.13);
  --nmpv3-border-highlight: rgba(255, 255, 255, 0.82);
  --nmpv3-shadow-light: rgba(255, 255, 255, 0.88);
  --nmpv3-shadow-dark: rgba(18, 22, 30, 0.1);
  --nmpv3-shadow-outset: 0 14px 34px -8px var(--nmpv3-shadow-dark), 0 4px 12px -2px rgba(18, 22, 30, 0.055);
  --nmpv3-shadow-inset: inset 1px 1px 3px rgba(18, 22, 30, 0.08), inset -1px -1px 3px rgba(255, 255, 255, 0.82);
  --nmpv3-flow-1: rgba(224, 99, 56, 0.2);
  --nmpv3-flow-2: rgba(20, 153, 194, 0.14);
  --nmpv3-flow-3: rgba(118, 101, 232, 0.12);
  --nmpv3-flow-4: rgba(224, 178, 92, 0.1);
  --nmpv3-flow-opacity: 0.32;
  --nmpv3-flow-speed: 12s;
  /* 等比例缩放因子：1.0 = 档位 5，由配置 scale 与窄屏自适应统一写入 */
  --nmpv3-s: 1;
  --nmpv3-radius: calc(20px * var(--nmpv3-s));
  --nmpv3-control-size: calc(32px * var(--nmpv3-s));
  --nmpv3-tool-size: calc(28px * var(--nmpv3-s));
  --nmpv3-playlist-row-height: calc(54px * var(--nmpv3-s));
  --nmpv3-cover-size: calc(58px * var(--nmpv3-s));
  --nmpv3-idle-opacity: 0.76;
  --nmpv3-dock-gap: 20px;
  --nmpv3-dock-peek: 14px;
  --nmpv3-opacity-duration-down: 600ms;
  --nmpv3-opacity-duration-up: 240ms;
  --nmpv3-dock-duration: 440ms;
  --nmpv3-popout-duration: 280ms;
  --nmpv3-opacity-ease-out: cubic-bezier(0.22, 1, 0.36, 1);
  --nmpv3-opacity-ease-in: cubic-bezier(0.4, 0, 0.2, 1);
  --nmpv3-dock-ease-out: cubic-bezier(0.18, 0.9, 0.2, 1);
  --nmpv3-popout-ease: cubic-bezier(0.4, 0, 0.2, 1);
  --nmpv3-motion-fast: calc(140ms * var(--nmpv3-slow-mo, 1));
  --nmpv3-motion-base: calc(220ms * var(--nmpv3-slow-mo, 1));
  --nmpv3-motion-slow: calc(300ms * var(--nmpv3-slow-mo, 1));
  --nmpv3-motion-morph: calc(260ms * var(--nmpv3-slow-mo, 1));
  --nmpv3-ease-standard: cubic-bezier(0.2, 0, 0, 1);
  --nmpv3-ease-entrance: cubic-bezier(0.05, 0.7, 0.1, 1);
  --nmpv3-ease-exit: cubic-bezier(0.3, 0, 1, 1);
  --nmpv3-ease-settle: cubic-bezier(0.22, 1, 0.36, 1);
  --nmpv3-font: -apple-system, BlinkMacSystemFont, "SF Pro Text", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Segoe UI", Roboto, sans-serif;
  box-sizing: border-box;
  position: relative;
  display: flex;
  flex-direction: column;
  width: calc(420px * var(--nmpv3-s));
  max-width: 100%;
  min-height: calc(126px * var(--nmpv3-s));
  padding: 0;
  overflow: visible;
  isolation: isolate;
  touch-action: manipulation;
  border: 1px solid var(--nmpv3-border);
  border-radius: var(--nmpv3-radius);
  background:
    radial-gradient(circle at 16% 16%, var(--nmpv3-sheen-1, rgba(224, 99, 56, 0.085)), transparent 42%),
    radial-gradient(circle at 86% 20%, var(--nmpv3-sheen-2, rgba(20, 153, 194, 0.065)), transparent 42%),
    var(--nmpv3-surface-glass, var(--nmpv3-surface));
  -webkit-backdrop-filter: blur(18px) saturate(1.1);
  backdrop-filter: blur(18px) saturate(1.1);
  color: var(--nmpv3-text);
  box-shadow:
    inset 0 1px 0 var(--nmpv3-border-highlight),
    var(--nmpv3-shadow, var(--nmpv3-shadow-outset));
  font: calc(13px * var(--nmpv3-s))/1.35 var(--nmpv3-font);
  letter-spacing: -0.005em;
  text-wrap: pretty;
  transition:
    transform var(--nmpv3-motion-base) var(--nmpv3-ease-standard),
    opacity var(--nmpv3-motion-base) ease,
    box-shadow var(--nmpv3-motion-base) ease,
    background-color var(--nmpv3-motion-base) ease,
    color var(--nmpv3-motion-base) ease,
    border-radius var(--nmpv3-motion-morph) var(--nmpv3-ease-settle),
    left var(--nmpv3-motion-morph) var(--nmpv3-ease-settle),
    top var(--nmpv3-motion-morph) var(--nmpv3-ease-settle),
    width var(--nmpv3-motion-morph) var(--nmpv3-ease-settle),
    height var(--nmpv3-motion-morph) var(--nmpv3-ease-settle);
  contain: layout style;
}

/* 拖动和贴边动画逐帧更新位置，此时停用 CSS 过渡 */
.${c.player}[data-dragging="true"],
.${c.player}[data-fluid-managed="true"] {
  transition:
    background-color var(--nmpv3-motion-base) ease,
    color var(--nmpv3-motion-base) ease,
    border-radius var(--nmpv3-motion-morph) var(--nmpv3-ease-settle),
    width var(--nmpv3-motion-morph) var(--nmpv3-ease-settle),
    height var(--nmpv3-motion-morph) var(--nmpv3-ease-settle);
  will-change: transform, left, top;
}

.${c.player}[data-dragging="true"] .${c.main} {
  cursor: grabbing;
}

.${c.player}:not([data-position="static"]):not([data-embed-mode="article"])[data-draggable="true"] .${c.main} {
  cursor: grab;
}

.${c.player}::before {
  content: "";
  position: absolute;
  inset: 1px;
  z-index: 0;
  border-radius: calc(var(--nmpv3-radius) - 1px);
  pointer-events: none;
  background:
    radial-gradient(circle at 14% 20%, var(--nmpv3-flow-1) 0%, transparent 58%),
    radial-gradient(circle at 82% 24%, var(--nmpv3-flow-2) 0%, transparent 56%),
    radial-gradient(circle at 22% 86%, var(--nmpv3-flow-3) 0%, transparent 58%),
    radial-gradient(circle at 86% 78%, var(--nmpv3-flow-4) 0%, transparent 55%);
  clip-path: inset(0 round calc(var(--nmpv3-radius) - 1px));
  opacity: var(--nmpv3-flow-opacity);
  transform: scale(1);
  animation: nmpv3-flow-breathe var(--nmpv3-flow-speed) ease-in-out infinite;
  animation-play-state: paused;
  will-change: transform, opacity;
}

.${c.player}:hover::before,
.${c.player}:focus-within::before,
.${c.player}.${sc.isPlaying}::before {
  animation-play-state: running;
}

/* 贴边遮罩外扩 56px，为接触边两端的裁剪弧线留出空间 */
.${c.cardShadow} {
  position: absolute;
  inset: 0;
  z-index: 0;
  pointer-events: none;
  visibility: hidden;
  opacity: 0;
  border-radius: var(--nmpv3-radius);
  box-shadow: var(--nmpv3-shadow, var(--nmpv3-shadow-outset));
  will-change: opacity, transform;
}

.${c.shellBg} {
  position: absolute;
  left: -56px;
  top: -56px;
  width: calc(100% + 112px);
  height: calc(100% + 112px);
  z-index: 0;
  pointer-events: none;
  visibility: hidden;
  opacity: 0;
  overflow: hidden;
  background:
    radial-gradient(circle at 22% 22%, var(--nmpv3-sheen-1, rgba(224, 99, 56, 0.085)), transparent 52%),
    radial-gradient(circle at 78% 26%, var(--nmpv3-sheen-2, rgba(20, 153, 194, 0.065)), transparent 52%),
    var(--nmpv3-surface-glass, var(--nmpv3-surface));
  -webkit-backdrop-filter: blur(22px) saturate(1.14);
  backdrop-filter: blur(22px) saturate(1.14);
  will-change: clip-path;
}

.${c.auraBg} {
  position: absolute;
  inset: 0;
  background:
    radial-gradient(circle at 20% 26%, var(--nmpv3-flow-1) 0%, transparent 68%),
    radial-gradient(circle at 80% 28%, var(--nmpv3-flow-2) 0%, transparent 66%),
    radial-gradient(circle at 26% 80%, var(--nmpv3-flow-3) 0%, transparent 68%),
    radial-gradient(circle at 82% 76%, var(--nmpv3-flow-4) 0%, transparent 65%);
  opacity: var(--nmpv3-flow-opacity);
}

.${c.meltTint} {
  position: absolute;
  inset: 0;
  pointer-events: none;
  opacity: 0;
  background: linear-gradient(
    var(--nmpv3-melt-angle, 90deg),
    transparent 36%,
    color-mix(in srgb, var(--nmpv3-accent) 18%, transparent) 74%,
    color-mix(in srgb, var(--nmpv3-accent-2) 22%, var(--nmpv3-accent) 18%) 100%
  );
}

.${c.shellStroke} {
  position: absolute;
  left: -56px;
  top: -56px;
  width: calc(100% + 112px);
  height: calc(100% + 112px);
  z-index: 3;
  pointer-events: none;
  visibility: hidden;
  opacity: 0;
  overflow: visible;
}

.${c.shellStrokePath} {
  fill: none;
  stroke: var(--nmpv3-border-strong, var(--nmpv3-border));
  stroke-width: 1.1;
  vector-effect: non-scaling-stroke;
}

/* 接触边缘或角落时，由带 clip-path 的遮罩绘制背景、描边和阴影 */
.${c.player}[data-fluid-contact="true"] {
  background: transparent !important;
  border-color: transparent !important;
  box-shadow: none !important;
  -webkit-backdrop-filter: none !important;
  backdrop-filter: none !important;
  transition: none !important;
}

.${c.player}[data-fluid-contact="true"]::before {
  opacity: 0 !important;
}

.${c.player}[data-fluid-contact="true"] .${c.cardShadow},
.${c.player}[data-fluid-contact="true"] .${c.shellBg},
.${c.player}[data-fluid-contact="true"] .${c.shellStroke} {
  visibility: visible;
  opacity: 1;
}

/* 跑马灯常驻时隐藏卡片，保留透明拖拽区 */
.${c.player}.${sc.dockWrapped} {
  opacity: 0 !important;
  pointer-events: none !important;
  border-color: transparent !important;
  box-shadow: none !important;
}

.${c.inner} {
  position: relative;
  z-index: 2;
  display: flex;
  flex-direction: column;
  gap: calc(9px * var(--nmpv3-s));
  width: 100%;
  min-width: 0;
  padding: calc(12px * var(--nmpv3-s)) calc(14px * var(--nmpv3-s));
  transform-origin: 0 0;
}

.nmpv3-plus-layout-cover .${c.inner} {
  padding: 0;
}

.nmpv3-plus-layout-cover .nmpv3-bottom {
  display: grid;
}

.nmpv3-main,
.nmpv3-bottom,
.nmpv3-playlist-panel,
.nmpv3-status {
  position: relative;
  z-index: 2;
}

.${c.player}[data-draggable="true"]:not([data-position="static"]):not([data-embed-mode="article"]) {
  touch-action: none;
}

.${c.player}.${sc.dragging} {
  cursor: grabbing;
  user-select: none;
}

.${c.player}.${sc.userPositioned} {
  right: auto;
  bottom: auto;
}

.${c.player},
.${c.player} *,
.${c.player} *::before,
.${c.player} *::after {
  box-sizing: border-box;
}

.${c.player} [hidden] {
  display: none !important;
}

/* ---------- 深色模式默认令牌 ---------- */
.${c.player}[data-theme="dark"],
.${c.player}[data-resolved-theme="dark"]:not([data-theme="light"]) {
  --nmpv3-primary-bg: var(--nmpv3-bg, #1f2229);
  --nmpv3-secondary-bg: #292d36;
  --nmpv3-surface: var(--nmpv3-bg, #1f2229);
  --nmpv3-surface-strong: #272b34;
  --nmpv3-surface-glass: rgba(31, 34, 41, 0.86);
  --nmpv3-surface-elevated: rgba(39, 43, 52, 0.94);
  --nmpv3-surface-subtle: rgba(41, 45, 54, 0.58);
  --nmpv3-accent: #f0825b;
  --nmpv3-accent-2: #9287f8;
  --nmpv3-accent-3: #38bde0;
  --nmpv3-accent-soft: rgba(240, 130, 91, 0.15);
  --nmpv3-track: rgba(255, 255, 255, 0.15);
  --nmpv3-text: #eef1f6;
  --nmpv3-muted: #b3bcc9;
  --nmpv3-faint: #8791a0;
  --nmpv3-danger: #ff6b7a;
  --nmpv3-border: rgba(255, 255, 255, 0.095);
  --nmpv3-border-strong: rgba(255, 255, 255, 0.145);
  --nmpv3-border-highlight: rgba(255, 255, 255, 0.09);
  --nmpv3-shadow-light: rgba(255, 255, 255, 0.04);
  --nmpv3-shadow-dark: rgba(0, 0, 0, 0.46);
  --nmpv3-shadow-outset: 0 18px 38px -8px rgba(0, 0, 0, 0.48), 0 4px 14px -2px rgba(0, 0, 0, 0.28);
  --nmpv3-shadow-inset: inset 1px 1px 3px rgba(0, 0, 0, 0.34), inset -1px -1px 3px rgba(255, 255, 255, 0.04);
  --nmpv3-flow-1: rgba(240, 130, 91, 0.17);
  --nmpv3-flow-2: rgba(56, 189, 224, 0.12);
  --nmpv3-flow-3: rgba(146, 135, 248, 0.12);
  --nmpv3-flow-4: rgba(235, 194, 108, 0.09);
  --nmpv3-flow-opacity: 0.26;
  --nmpv3-flow-speed: 13s;
}

.nmpv3-player[data-position="top-left"],
.nmpv3-player[data-position="top-right"],
.nmpv3-player[data-position="bottom-left"],
.nmpv3-player[data-position="bottom-right"] {
  position: fixed;
  z-index: var(--nmpv3-z-index, 999999);
}

.nmpv3-player[data-position="top-left"] { top: 20px; left: 20px; }
.nmpv3-player[data-position="top-right"] { top: 20px; right: 20px; }
.nmpv3-player[data-position="bottom-left"] { bottom: 20px; left: 20px; }
.nmpv3-player[data-position="bottom-right"] { right: 20px; bottom: 20px; }

.nmpv3-player[data-position="static"] {
  transition: margin-bottom 210ms cubic-bezier(0.18, 0.9, 0.2, 1);
}

.nmpv3-player[data-position="static"].nmpv3-playlist-open {
  margin-bottom: min(358px, calc(100vh - 146px));
}

/* 封面、歌曲信息和播放控件 */
.nmpv3-main {
  display: flex;
  align-items: center;
  gap: calc(12px * var(--nmpv3-s));
  min-width: 0;
  width: 100%;
}

.nmpv3-mini-panel {
  display: none;
}

.nmpv3-cover-button {
  position: relative;
  flex: 0 0 var(--nmpv3-cover-size);
  width: var(--nmpv3-cover-size);
  height: var(--nmpv3-cover-size);
  min-width: var(--nmpv3-cover-size);
  padding: 0;
  overflow: hidden;
  border: 0;
  border-radius: 50%;
  background: radial-gradient(circle at 30% 24%, #353944 0%, #1d2028 48%, #101218 100%);
  color: rgba(255, 255, 255, 0.95);
  cursor: pointer;
  transition:
    transform var(--nmpv3-motion-fast) var(--nmpv3-ease-standard),
    box-shadow var(--nmpv3-motion-fast) ease;
  transform-origin: 50% 50%;
  box-shadow:
    0 10px 22px -6px rgba(14, 17, 24, 0.34),
    0 3px 8px -2px rgba(14, 17, 24, 0.2),
    inset 0 2px 4px rgba(255, 255, 255, 0.14),
    inset 0 -3px 7px rgba(0, 0, 0, 0.54);
}

.nmpv3-cover-button:hover {
  transform: scale(1.035);
  box-shadow:
    0 13px 26px -6px rgba(14, 17, 24, 0.38),
    0 4px 10px -2px rgba(14, 17, 24, 0.22),
    inset 0 2px 5px rgba(255, 255, 255, 0.18),
    inset 0 -3px 8px rgba(0, 0, 0, 0.56);
}

.nmpv3-cover-button:active {
  transform: scale(0.965);
}

/* 封面高光 */
.nmpv3-cover-button::after {
  content: "";
  position: absolute;
  inset: 0;
  z-index: 4;
  border-radius: inherit;
  pointer-events: none;
  background:
    radial-gradient(ellipse 48% 36% at 28% 20%, rgba(255, 255, 255, 0.22), transparent 68%),
    radial-gradient(ellipse 40% 42% at 74% 78%, var(--nmpv3-sheen-2, rgba(20, 153, 194, 0.1)), transparent 72%);
  mix-blend-mode: screen;
  opacity: 0.76;
}

.nmpv3-cover {
  position: absolute;
  inset: 8.5%;
  z-index: 2;
  display: block;
  width: 83%;
  height: 83%;
  border-radius: inherit;
  object-fit: cover;
  -webkit-user-drag: none;
  user-select: none;
  filter: brightness(0.98) contrast(1.03) saturate(1.02);
  box-shadow:
    0 4px 12px rgba(0, 0, 0, 0.44),
    0 1px 3px rgba(0, 0, 0, 0.3);
  opacity: 1;
  transition: opacity 240ms ease;
  transform-origin: 50% 50%;
  backface-visibility: hidden;
  will-change: transform, opacity;
}

.nmpv3-cover[data-loaded="false"] {
  opacity: 0;
}

/* 缺少封面时绘制默认唱片及中心标签 */
.nmpv3-cover-fallback {
  position: absolute;
  inset: 0;
  z-index: 1;
  display: block;
  border-radius: inherit;
  pointer-events: none;
  background:
    radial-gradient(circle at 30% 24%, rgba(255, 255, 255, 0.15) 0%, transparent 46%),
    radial-gradient(circle at 72% 76%, color-mix(in srgb, var(--nmpv3-accent) 18%, transparent) 0%, transparent 56%),
    radial-gradient(
      circle at 50% 50%,
      #232731 0%,
      #272b36 44%,
      #1a1d25 60%,
      #222631 76%,
      #151820 90%,
      #0e1016 100%
    );
  box-shadow:
    inset 0 2px 5px rgba(255, 255, 255, 0.14),
    inset 0 -5px 11px rgba(0, 0, 0, 0.62);
  transform-origin: 50% 50%;
}

.nmpv3-cover-fallback::before {
  content: "";
  position: absolute;
  top: 50%;
  left: 50%;
  width: 52%;
  height: 52%;
  border-radius: 50%;
  transform: translate(-50%, -50%);
  background:
    radial-gradient(circle at 32% 26%, rgba(255, 255, 255, 0.36) 0%, transparent 56%),
    var(--nmpv3-accent-gradient, linear-gradient(148deg, #ef855c, #e06338 52%, #c24b24));
  box-shadow:
    0 4px 12px rgba(0, 0, 0, 0.52),
    0 1px 4px rgba(0, 0, 0, 0.34),
    inset 0 1.5px 3px rgba(255, 255, 255, 0.44),
    inset 0 -2px 5px rgba(0, 0, 0, 0.24);
}

.nmpv3-cover-fallback::after {
  content: "";
  position: absolute;
  top: 50%;
  left: 50%;
  width: 19%;
  height: 19%;
  border-radius: 50%;
  transform: translate(-50%, -50%);
  background: radial-gradient(circle at 36% 32%, #2d313d 0%, #111319 72%);
  box-shadow:
    0 1.5px 3px rgba(255, 255, 255, 0.3),
    inset 0 1.5px 3px rgba(0, 0, 0, 0.74);
}

.nmpv3-player[data-status="loading"] .nmpv3-cover-button[data-has-cover="false"] .nmpv3-cover-fallback::before {
  animation: nmpv3-disc-breathe 2s ease-in-out infinite;
}

.nmpv3-vinyl-ring {
  position: absolute;
  inset: 0;
  z-index: 3;
  border-radius: inherit;
  background:
    radial-gradient(
      circle at center,
      rgba(248, 250, 255, 0.9) 0 4.5%,
      rgba(16, 18, 24, 0.92) 5.5% 12.5%,
      rgba(0, 0, 0, 0.22) 13.5% 17%,
      transparent 19%
    ),
    radial-gradient(ellipse 46% 34% at 30% 22%, rgba(255, 255, 255, 0.16), transparent 68%);
  pointer-events: none;
  box-shadow:
    inset 0 2px 5px rgba(255, 255, 255, 0.12),
    inset 0 -4px 12px rgba(0, 0, 0, 0.48);
  opacity: 0.94;
  transition: opacity 220ms ease;
  transform-origin: 50% 50%;
}

.nmpv3-cover-button[data-has-cover="false"] .nmpv3-vinyl-ring {
  opacity: 0;
}

.nmpv3-cover,
.nmpv3-cover-fallback,
.nmpv3-vinyl-ring {
  animation: nmpv3-spin 7.2s linear infinite;
  animation-play-state: paused;
}

.nmpv3-is-playing .nmpv3-cover,
.nmpv3-is-playing .nmpv3-cover-fallback,
.nmpv3-is-playing .nmpv3-vinyl-ring {
  animation-play-state: running;
}

.nmpv3-body {
  flex: 1 1 auto;
  min-width: 0;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: calc(2.5px * var(--nmpv3-s));
  align-self: stretch;
}

.${c.headerRow} {
  display: flex;
  align-items: center;
  gap: calc(6px * var(--nmpv3-s));
  min-width: 0;
}

.${c.subRow} {
  display: flex;
  align-items: center;
  gap: calc(6px * var(--nmpv3-s));
  min-width: 0;
}

.nmpv3-title,
.nmpv3-artist,
.nmpv3-album,
.nmpv3-playlist-name,
.nmpv3-playlist-artist {
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.nmpv3-title,
.nmpv3-artist {
  position: relative;
  min-width: 0;
  overflow: hidden;
  white-space: nowrap;
}

.nmpv3-title {
  flex: 1 1 auto;
  color: var(--nmpv3-text);
  font-size: calc(13.5px * var(--nmpv3-s));
  font-weight: 680;
  line-height: 1.24;
  letter-spacing: -0.01em;
}

.nmpv3-artist {
  flex: 0 1 auto;
  max-width: 58%;
  color: var(--nmpv3-muted);
  font-size: calc(11.5px * var(--nmpv3-s));
  font-weight: 500;
  line-height: 1.24;
}

/* 当没有单曲外的额外 meta 时，歌手可占满整行 */
.${c.subRow}:not(:has(.nmpv3-album:not([hidden]))):not(:has(.nmpv3-order:not([hidden]))) .nmpv3-artist {
  max-width: 100%;
}

.nmpv3-title-text,
.nmpv3-artist-text {
  display: inline-block;
  max-width: 100%;
  white-space: nowrap;
  will-change: transform;
}

.nmpv3-title[data-overflow="true"] .nmpv3-title-text,
.nmpv3-artist[data-overflow="true"] .nmpv3-artist-text {
  animation: nmpv3-marquee-h var(--nmpv3-marquee-duration, 7s) ease-in-out infinite alternate;
}

.nmpv3-title[data-overflow="true"],
.nmpv3-artist[data-overflow="true"] {
  -webkit-mask-image: linear-gradient(to right, #000 0, #000 86%, transparent 100%);
  mask-image: linear-gradient(to right, #000 0, #000 86%, transparent 100%);
}

.nmpv3-title:not([data-overflow="true"]) .nmpv3-title-text,
.nmpv3-artist:not([data-overflow="true"]) .nmpv3-artist-text {
  overflow: hidden;
  text-overflow: ellipsis;
  vertical-align: top;
}

.nmpv3-meta {
  flex: 1 1 auto;
  display: inline-flex;
  align-items: center;
  gap: calc(5px * var(--nmpv3-s));
  min-width: 0;
  color: var(--nmpv3-faint);
  font-size: calc(10.5px * var(--nmpv3-s));
  line-height: 1.2;
}

.nmpv3-artist:not([hidden]) + .nmpv3-meta:has(> :not([hidden]))::before {
  content: "·";
  flex: 0 0 auto;
  opacity: 0.55;
}

.nmpv3-album {
  flex: 1 1 auto;
  min-width: 0;
}

.nmpv3-order {
  flex: 0 0 auto;
  padding: 1px calc(5px * var(--nmpv3-s));
  border-radius: 999px;
  background: var(--nmpv3-surface-subtle);
  color: var(--nmpv3-muted);
  font-size: calc(9.5px * var(--nmpv3-s));
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}

.nmpv3-mode-badge {
  flex: 0 0 auto;
  max-width: 68px;
  padding: 1px calc(6px * var(--nmpv3-s));
  overflow: hidden;
  border-radius: 999px;
  background: var(--nmpv3-accent-soft);
  color: var(--nmpv3-accent);
  font-size: calc(9.5px * var(--nmpv3-s));
  font-weight: 650;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* ---------- 逐句平滑滚动歌词轨 ---------- */
.nmpv3-lyrics {
  margin-top: calc(2px * var(--nmpv3-s));
  block-size: calc(58px * var(--nmpv3-s));
  flex: none;
  min-width: 0;
  max-width: 100%;
}

.${c.lyricViewport} {
  position: relative;
  block-size: 100%;
  min-width: 0;
  max-width: 100%;
  overflow: hidden;
}

.nmpv3-lyrics[data-multiline="true"] .${c.lyricViewport} {
  -webkit-mask-image: linear-gradient(180deg, transparent 0%, #000 14%, #000 86%, transparent 100%);
  mask-image: linear-gradient(180deg, transparent 0%, #000 14%, #000 86%, transparent 100%);
}

.${c.lyricRail} {
  display: flex;
  flex-direction: column;
  justify-content: center;
  block-size: 100%;
  gap: calc(1.5px * var(--nmpv3-s));
  min-width: 0;
  will-change: transform;
}

.${c.lyricPrev},
.${c.lyricNext} {
  min-width: 0;
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--nmpv3-faint);
  font-size: calc(10.2px * var(--nmpv3-s));
  font-weight: 450;
  line-height: 1.26;
  opacity: 0.62;
  cursor: pointer;
  transition:
    opacity var(--nmpv3-motion-fast) ease,
    color var(--nmpv3-motion-fast) ease;
}

.${c.lyricPrev}:hover,
.${c.lyricNext}:hover {
  opacity: 0.94;
  color: var(--nmpv3-text);
}

.${c.lyricCurrent} {
  display: flex;
  flex-direction: column;
  gap: calc(1px * var(--nmpv3-s));
  min-width: 0;
  max-width: 100%;
}

.${c.lyricCurrent}[data-lyric-time] {
  cursor: pointer;
}

.nmpv3-lyric-original,
.nmpv3-lyric-translation {
  position: relative;
  min-width: 0;
  max-width: 100%;
  overflow: hidden;
  white-space: nowrap;
}

.nmpv3-lyric-original-text,
.nmpv3-lyric-translation-text {
  display: inline-block;
  white-space: nowrap;
  will-change: transform;
}

.nmpv3-lyric-original[data-overflow="true"],
.nmpv3-lyric-translation[data-overflow="true"] {
  -webkit-mask-image: linear-gradient(to right, #000 0, #000 84%, transparent 100%);
  mask-image: linear-gradient(to right, #000 0, #000 84%, transparent 100%);
}

.nmpv3-lyric-original[data-overflow="true"] .nmpv3-lyric-original-text {
  animation: nmpv3-marquee-h var(--nmpv3-marquee-duration, 9s) ease-in-out infinite alternate;
}

.nmpv3-lyric-translation[data-overflow="true"] .nmpv3-lyric-translation-text {
  animation: nmpv3-marquee-h var(--nmpv3-marquee-duration, 9s) ease-in-out infinite alternate;
}

.nmpv3-lyric-original {
  --nmpv3-lyric-progress: 100%;
  color: var(--nmpv3-accent);
  color: color-mix(in srgb, var(--nmpv3-accent) 72%, var(--nmpv3-text));
  font-size: calc(11.5px * var(--nmpv3-s));
  font-weight: 640;
  line-height: 1.32;
}

.nmpv3-lyric-original:not([data-placeholder="true"]) .nmpv3-lyric-original-text {
  background-image: linear-gradient(
    90deg,
    color-mix(in srgb, var(--nmpv3-accent) 82%, var(--nmpv3-text)) 0%,
    color-mix(in srgb, var(--nmpv3-accent) 82%, var(--nmpv3-text)) var(--nmpv3-lyric-progress, 100%),
    color-mix(in srgb, var(--nmpv3-text) 68%, var(--nmpv3-muted)) calc(var(--nmpv3-lyric-progress, 100%) + 14%)
  );
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
}

.nmpv3-lyric-original[data-placeholder="true"] {
  color: var(--nmpv3-muted);
  font-weight: 500;
}

.nmpv3-lyric-translation {
  color: var(--nmpv3-muted);
  font-size: calc(10px * var(--nmpv3-s));
  line-height: 1.28;
}

/* ---------- 播放控制组 ---------- */
.nmpv3-controls {
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  gap: calc(7px * var(--nmpv3-s));
  margin-left: auto;
}

.nmpv3-icon-button {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: var(--nmpv3-control-size);
  height: var(--nmpv3-control-size);
  min-width: var(--nmpv3-control-size);
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: color-mix(in srgb, var(--nmpv3-surface-strong) 76%, transparent);
  color: color-mix(in srgb, var(--nmpv3-text) 78%, var(--nmpv3-muted));
  box-shadow:
    inset 0 1px 0 var(--nmpv3-border-highlight),
    0 2px 7px -2px var(--nmpv3-shadow-dark),
    0 1px 2px rgba(0, 0, 0, 0.04);
  cursor: pointer;
  transition:
    background-color 160ms ease,
    color 160ms ease,
    box-shadow 160ms ease,
    transform 160ms cubic-bezier(0.22, 1, 0.36, 1);
}

.nmpv3-icon-button > span {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  line-height: 0;
}

.nmpv3-icon-button svg {
  display: block;
  width: calc(15px * var(--nmpv3-s));
  height: calc(15px * var(--nmpv3-s));
}

.nmpv3-icon-button:hover,
.nmpv3-icon-button:focus-visible {
  background: var(--nmpv3-surface-elevated, var(--nmpv3-surface-strong));
  color: var(--nmpv3-accent);
  transform: translateY(-1px);
  box-shadow:
    inset 0 1px 0 var(--nmpv3-border-highlight),
    0 6px 14px -4px var(--nmpv3-shadow-dark),
    0 2px 5px -1px var(--nmpv3-accent-soft);
  outline: none;
}

.nmpv3-icon-button.nmpv3-active {
  background: var(--nmpv3-accent-soft);
  color: var(--nmpv3-accent);
  box-shadow:
    inset 0 1px 0 var(--nmpv3-border-highlight),
    0 3px 10px -3px var(--nmpv3-accent-glow);
}

.nmpv3-icon-button:focus-visible {
  box-shadow:
    0 0 0 2px var(--nmpv3-accent-ring, rgba(20, 153, 194, 0.36)),
    0 4px 12px -3px var(--nmpv3-shadow-dark);
}

.nmpv3-icon-button:active {
  transform: translateY(0) scale(0.92);
  box-shadow:
    inset 0 1px 2px rgba(0, 0, 0, 0.08),
    0 1px 3px -1px var(--nmpv3-shadow-dark);
}

.nmpv3-play {
  position: relative;
  width: calc(40px * var(--nmpv3-s));
  height: calc(40px * var(--nmpv3-s));
  min-width: calc(40px * var(--nmpv3-s));
  border: 0;
  background: var(--nmpv3-accent-gradient, var(--nmpv3-accent));
  color: #ffffff;
  box-shadow:
    0 8px 20px -4px var(--nmpv3-accent-glow, rgba(224, 99, 56, 0.3)),
    0 3px 8px -2px rgba(0, 0, 0, 0.16),
    inset 0 1.5px 1px rgba(255, 255, 255, 0.38),
    inset 0 -2px 4px rgba(0, 0, 0, 0.14);
}

.nmpv3-play:hover,
.nmpv3-play:focus-visible {
  background: var(--nmpv3-accent-gradient, var(--nmpv3-accent));
  color: #ffffff;
  transform: translateY(-1px) scale(1.045);
  box-shadow:
    0 11px 24px -4px var(--nmpv3-accent-glow, rgba(224, 99, 56, 0.38)),
    0 4px 10px -2px rgba(0, 0, 0, 0.18),
    inset 0 1.5px 1.5px rgba(255, 255, 255, 0.44),
    inset 0 -2px 4px rgba(0, 0, 0, 0.14);
}

.nmpv3-play:active {
  transform: translateY(0) scale(0.94);
  box-shadow:
    0 4px 12px -3px var(--nmpv3-accent-glow, rgba(224, 99, 56, 0.28)),
    inset 0 2px 4px rgba(0, 0, 0, 0.16);
}

.nmpv3-play svg {
  width: calc(18px * var(--nmpv3-s));
  height: calc(18px * var(--nmpv3-s));
  filter: drop-shadow(0 1px 1.5px rgba(0, 0, 0, 0.14));
}

/* ---------- 底部进度条与工具栏 ---------- */
.nmpv3-bottom {
  display: flex;
  align-items: center;
  gap: calc(8px * var(--nmpv3-s));
  width: 100%;
  min-width: 0;
  padding-top: calc(2px * var(--nmpv3-s));
  border-top: 1px solid color-mix(in srgb, var(--nmpv3-border) 68%, transparent);
}

.nmpv3-progress {
  flex: 1 1 auto;
  min-width: 120px;
  display: grid;
  grid-template-columns: calc(33px * var(--nmpv3-s)) minmax(76px, 1fr) calc(33px * var(--nmpv3-s));
  align-items: center;
  gap: calc(6px * var(--nmpv3-s));
}

.nmpv3-time {
  display: block;
  color: var(--nmpv3-faint);
  font-size: calc(10px * var(--nmpv3-s));
  font-weight: 500;
  line-height: 1;
  font-variant-numeric: tabular-nums;
}

.nmpv3-total-time {
  text-align: right;
}

.nmpv3-progress-track,
.nmpv3-volume-track {
  position: relative;
  display: block;
  width: 100%;
  height: calc(16px * var(--nmpv3-s));
  padding: 0;
  border: 0;
  border-radius: 999px;
  background: transparent;
  cursor: pointer;
  touch-action: none;
}

.nmpv3-progress-track::before,
.nmpv3-volume-track::before {
  content: "";
  position: absolute;
  top: 50%;
  right: 0;
  left: 0;
  height: calc(4px * var(--nmpv3-s));
  border-radius: 999px;
  background: var(--nmpv3-track);
  transform: translateY(-50%);
  transition: height var(--nmpv3-motion-fast) var(--nmpv3-ease-standard);
}

.nmpv3-progress-track:hover::before,
.nmpv3-progress-track:focus-visible::before,
.nmpv3-volume-track:hover::before,
.nmpv3-volume-track:focus-visible::before {
  height: calc(5.5px * var(--nmpv3-s));
}

.nmpv3-progress-track:focus-visible,
.nmpv3-volume-track:focus-visible {
  outline: 2px solid var(--nmpv3-accent-ring, rgba(20, 153, 194, 0.4));
  outline-offset: 2px;
}

.nmpv3-seek-preview {
  --nmpv3-seek-label-inset: calc(28px * var(--nmpv3-s));
  position: absolute;
  z-index: 1;
  bottom: calc(100% + 2px);
  left: clamp(var(--nmpv3-seek-label-inset), var(--nmpv3-seek-position), calc(100% - var(--nmpv3-seek-label-inset)));
  transform: translateX(-50%);
  padding: 4px 7px;
  border-radius: 6px;
  background: var(--nmpv3-surface-strong);
  color: var(--nmpv3-text);
  box-shadow: 0 1px 6px rgba(0, 0, 0, 0.22);
  font: 600 calc(11px * var(--nmpv3-s)) / 1 system-ui, sans-serif;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
  pointer-events: none;
}

.nmpv3-progress-bar,
.nmpv3-volume-bar {
  position: absolute;
  top: 50%;
  left: 0;
  max-width: 100%;
  height: calc(4px * var(--nmpv3-s));
  border-radius: 999px;
  background: linear-gradient(
    90deg,
    var(--nmpv3-accent),
    color-mix(in srgb, var(--nmpv3-accent) 72%, var(--nmpv3-accent-2))
  );
  transform: translateY(-50%);
  transition: height var(--nmpv3-motion-fast) var(--nmpv3-ease-standard);
}

.nmpv3-progress-track:hover .nmpv3-progress-bar,
.nmpv3-progress-track:focus-visible .nmpv3-progress-bar,
.nmpv3-volume-track:hover .nmpv3-volume-bar,
.nmpv3-volume-track:focus-visible .nmpv3-volume-bar {
  height: calc(5.5px * var(--nmpv3-s));
}

.nmpv3-progress-bar::after {
  content: "";
  position: absolute;
  top: 50%;
  right: -4px;
  width: calc(8.5px * var(--nmpv3-s));
  height: calc(8.5px * var(--nmpv3-s));
  border-radius: 50%;
  background: #ffffff;
  border: 2px solid var(--nmpv3-accent);
  box-shadow: 0 1px 5px rgba(0, 0, 0, 0.18);
  transform: translateY(-50%) scale(0.86);
  opacity: 0.85;
  transition:
    transform var(--nmpv3-motion-fast) var(--nmpv3-ease-standard),
    opacity var(--nmpv3-motion-fast) ease;
}

.nmpv3-progress-track:hover .nmpv3-progress-bar::after,
.nmpv3-progress-track:focus-visible .nmpv3-progress-bar::after {
  transform: translateY(-50%) scale(1.12);
  opacity: 1;
}

.nmpv3-volume-bar::after {
  content: "";
  position: absolute;
  top: 50%;
  right: -3.5px;
  width: calc(7.5px * var(--nmpv3-s));
  height: calc(7.5px * var(--nmpv3-s));
  border-radius: 50%;
  background: #ffffff;
  border: 1.8px solid var(--nmpv3-accent);
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.18);
  transform: translateY(-50%) scale(0.5);
  opacity: 0;
  transition:
    transform var(--nmpv3-motion-fast) var(--nmpv3-ease-standard),
    opacity var(--nmpv3-motion-fast) ease;
}

.nmpv3-volume-track:hover .nmpv3-volume-bar::after,
.nmpv3-volume-track:focus-visible .nmpv3-volume-bar::after {
  transform: translateY(-50%) scale(1);
  opacity: 1;
}

.nmpv3-tools {
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: calc(3px * var(--nmpv3-s));
  margin-left: auto;
}

.nmpv3-tools .nmpv3-icon-button {
  width: var(--nmpv3-tool-size);
  height: var(--nmpv3-tool-size);
  min-width: var(--nmpv3-tool-size);
  border: 0;
  border-radius: 50%;
  background: transparent;
  color: var(--nmpv3-muted);
  box-shadow: none;
}

.nmpv3-tools .nmpv3-icon-button:hover,
.nmpv3-tools .nmpv3-icon-button:focus-visible {
  background: color-mix(in srgb, var(--nmpv3-text) 7%, transparent);
  color: var(--nmpv3-text);
  transform: translateY(-0.5px);
  box-shadow: none;
}

.nmpv3-tools .nmpv3-icon-button.nmpv3-active {
  background: color-mix(in srgb, var(--nmpv3-accent) 13%, transparent);
  color: var(--nmpv3-accent);
  box-shadow:
    inset 0 1px 0 var(--nmpv3-border-highlight),
    0 2px 8px -3px var(--nmpv3-accent-glow);
}

.nmpv3-tools .nmpv3-icon-button.nmpv3-active::before {
  content: "";
  position: absolute;
  bottom: calc(1.8px * var(--nmpv3-s));
  left: 50%;
  width: calc(2.8px * var(--nmpv3-s));
  height: calc(2.8px * var(--nmpv3-s));
  border-radius: 50%;
  background: var(--nmpv3-accent);
  transform: translateX(-50%);
  pointer-events: none;
}

.nmpv3-tools .nmpv3-icon-button:active {
  transform: scale(0.91);
  box-shadow: none;
}

.nmpv3-tools .nmpv3-icon-button svg {
  width: calc(15px * var(--nmpv3-s));
  height: calc(15px * var(--nmpv3-s));
}

.nmpv3-volume {
  flex: 0 0 calc(58px * var(--nmpv3-s));
  width: calc(58px * var(--nmpv3-s));
  display: grid;
  grid-template-columns: calc(14.5px * var(--nmpv3-s)) minmax(0, 1fr);
  align-items: center;
  gap: calc(5px * var(--nmpv3-s));
  margin-right: calc(4px * var(--nmpv3-s));
  color: var(--nmpv3-muted);
}

.nmpv3-volume svg {
  display: block;
  width: calc(14.5px * var(--nmpv3-s));
  height: calc(14.5px * var(--nmpv3-s));
}

/* ---------- 歌单抽屉面板 ---------- */
.nmpv3-playlist-panel {
  position: absolute;
  right: 0;
  left: 0;
  top: calc(100% + 8px);
  max-height: min(348px, calc(100vh - 156px));
  overflow: hidden;
  border: 1px solid var(--nmpv3-border-strong, var(--nmpv3-border));
  border-radius: calc(16px * var(--nmpv3-s));
  background: var(--nmpv3-surface-elevated, var(--nmpv3-surface-strong));
  -webkit-backdrop-filter: blur(20px) saturate(1.12);
  backdrop-filter: blur(20px) saturate(1.12);
  box-shadow:
    inset 0 1px 0 var(--nmpv3-border-highlight),
    var(--nmpv3-shadow-outset);
  z-index: 20;
  opacity: 0;
  visibility: hidden;
  pointer-events: none;
  transform: translateY(-8px) scale(0.985);
  transform-origin: top center;
  clip-path: inset(0 0 100% 0 round calc(16px * var(--nmpv3-s)));
  transition:
    opacity 170ms ease,
    visibility 0s linear 210ms,
    transform 210ms cubic-bezier(0.18, 0.9, 0.2, 1),
    clip-path 210ms cubic-bezier(0.18, 0.9, 0.2, 1);
  will-change: opacity, transform, clip-path;
}

.nmpv3-player.nmpv3-playlist-open .nmpv3-playlist-panel {
  opacity: 1;
  visibility: visible;
  pointer-events: auto;
  transform: translateY(0) scale(1);
  clip-path: inset(0 0 0 0 round calc(16px * var(--nmpv3-s)));
  transition:
    opacity 170ms ease,
    visibility 0s,
    transform 210ms cubic-bezier(0.18, 0.9, 0.2, 1),
    clip-path 210ms cubic-bezier(0.18, 0.9, 0.2, 1);
}

.nmpv3-player .nmpv3-playlist-panel[data-panel-side="top"] {
  top: auto;
  bottom: calc(100% + 10px);
  transform: translateY(8px) scale(0.985);
  transform-origin: bottom center;
}

.nmpv3-player.nmpv3-playlist-open .nmpv3-playlist-panel[data-panel-side="top"] {
  transform: translateY(0) scale(1);
}

.nmpv3-playlist-list {
  max-height: min(348px, calc(100vh - 156px));
  display: grid;
  gap: 3px;
  padding: 6px;
  overflow-y: auto;
  scrollbar-width: thin;
  scrollbar-color: var(--nmpv3-track) transparent;
}

.nmpv3-playlist-list::-webkit-scrollbar {
  width: 5px;
}

.nmpv3-playlist-list::-webkit-scrollbar-thumb {
  border-radius: 999px;
  background: var(--nmpv3-track);
}

.nmpv3-playlist-item {
  --nmpv3-playlist-item-delay: 0ms;
  width: 100%;
  min-height: var(--nmpv3-playlist-row-height);
  display: grid;
  grid-template-columns: 28px 40px minmax(0, 1fr) 42px;
  align-items: center;
  gap: 10px;
  padding: 7px 10px;
  border: 0;
  border-radius: 11px;
  background: transparent;
  color: inherit;
  cursor: pointer;
  text-align: left;
  transition:
    background-color 150ms ease,
    color 150ms ease,
    transform 150ms ease;
}

.nmpv3-player.nmpv3-playlist-open .nmpv3-playlist-item:nth-child(-n + 12) {
  animation: nmpv3-playlist-item-in 180ms cubic-bezier(0.18, 0.9, 0.2, 1) both;
  animation-delay: var(--nmpv3-playlist-item-delay);
}

.nmpv3-playlist-item:hover,
.nmpv3-playlist-item:focus-visible,
.nmpv3-playlist-item.nmpv3-active {
  background: var(--nmpv3-accent-soft);
  background: color-mix(in srgb, var(--nmpv3-accent-soft) 78%, var(--nmpv3-surface-strong));
  color: var(--nmpv3-accent);
  outline: none;
}

.nmpv3-playlist-index {
  min-width: 28px;
  color: var(--nmpv3-faint);
  font-size: 10.5px;
  font-weight: 600;
  line-height: 1;
  text-align: center;
  font-variant-numeric: tabular-nums;
}

.nmpv3-playlist-item.nmpv3-active .nmpv3-playlist-index {
  color: var(--nmpv3-accent);
}

.nmpv3-playlist-info {
  min-width: 0;
  display: grid;
  gap: 2px;
}

.nmpv3-playlist-cover {
  display: block;
  width: 40px;
  height: 40px;
  border: 0;
  border-radius: 10px;
  background:
    radial-gradient(circle at 30% 25%, rgba(255, 255, 255, 0.3), transparent 44%),
    linear-gradient(145deg, var(--nmpv3-secondary-bg), var(--nmpv3-primary-bg));
  box-shadow:
    0 3px 8px -2px var(--nmpv3-shadow-dark),
    inset 0 1px 0 var(--nmpv3-border-highlight);
  object-fit: cover;
}

.nmpv3-playlist-cover.nmpv3-no-cover {
  background:
    radial-gradient(circle at 50% 50%, #15171e 0 11%, transparent 13%),
    radial-gradient(circle at 46% 42%, color-mix(in srgb, var(--nmpv3-accent) 78%, var(--nmpv3-surface-strong)) 0 32%, transparent 36%),
    radial-gradient(circle at 30% 24%, rgba(255, 255, 255, 0.14), transparent 46%),
    radial-gradient(circle at 50% 50%, #262a34 0%, #171920 72%, #0f1117 100%);
  box-shadow:
    0 4px 10px -2px rgba(12, 15, 22, 0.34),
    inset 0 1.5px 3px rgba(255, 255, 255, 0.16),
    inset 0 -3px 6px rgba(0, 0, 0, 0.5);
}

.nmpv3-playlist-name {
  font-size: 12.5px;
  font-weight: 650;
  line-height: 1.28;
}

.nmpv3-playlist-artist {
  color: var(--nmpv3-muted);
  font-size: 11px;
  line-height: 1.26;
}

.nmpv3-playlist-duration {
  color: var(--nmpv3-faint);
  font-size: 10.5px;
  line-height: 1;
  text-align: right;
  font-variant-numeric: tabular-nums;
}

.nmpv3-status {
  margin-top: 1px;
  color: var(--nmpv3-danger);
  font-size: calc(11.5px * var(--nmpv3-s));
  line-height: 1.25;
}

/* ---------- 形态变体：mini / dock / article ---------- */
.nmpv3-player[data-layout="mini"] {
  width: calc(320px * var(--nmpv3-s));
  max-width: 100%;
  min-height: calc(92px * var(--nmpv3-s));
}

.nmpv3-player[data-layout="mini"] .nmpv3-main {
  gap: calc(10px * var(--nmpv3-s));
}

.nmpv3-player[data-layout="mini"] .nmpv3-cover-button {
  flex-basis: calc(46px * var(--nmpv3-s));
  width: calc(46px * var(--nmpv3-s));
  height: calc(46px * var(--nmpv3-s));
  min-width: calc(46px * var(--nmpv3-s));
}

.nmpv3-player[data-layout="mini"] .nmpv3-meta,
.nmpv3-player[data-layout="mini"] .nmpv3-previous,
.nmpv3-player[data-layout="mini"] .nmpv3-next,
.nmpv3-player[data-layout="mini"] .nmpv3-tools:not(:has(.nmpv3-follow-lyrics-toggle:not([hidden]))),
.nmpv3-player[data-layout="mini"] .nmpv3-tools > :not(.nmpv3-follow-lyrics-toggle) {
  display: none;
}

.nmpv3-player[data-layout="mini"] .nmpv3-bottom {
  margin-top: 0;
  border-top: 0;
  padding-top: 0;
}

.nmpv3-player[data-layout="mini"] .nmpv3-progress {
  max-width: none;
}

.nmpv3-player[data-layout="dock"] {
  width: calc(420px * var(--nmpv3-s));
  max-width: calc(100vw - 16px);
}

.nmpv3-player[data-embed-mode="article"] {
  width: calc(360px * var(--nmpv3-s));
  max-width: 100%;
  min-height: calc(98px * var(--nmpv3-s));
}

.nmpv3-player[data-embed-mode="article"] .nmpv3-main {
  gap: calc(10px * var(--nmpv3-s));
}

.nmpv3-player[data-embed-mode="article"] .nmpv3-cover-button {
  flex-basis: calc(50px * var(--nmpv3-s));
  width: calc(50px * var(--nmpv3-s));
  height: calc(50px * var(--nmpv3-s));
  min-width: calc(50px * var(--nmpv3-s));
}

.nmpv3-player[data-embed-mode="article"] .nmpv3-meta,
.nmpv3-player[data-embed-mode="article"] .nmpv3-previous,
.nmpv3-player[data-embed-mode="article"] .nmpv3-next,
.nmpv3-player[data-embed-mode="article"] .nmpv3-playlist-toggle,
.nmpv3-player[data-embed-mode="article"] .nmpv3-follow-lyrics-toggle,
.nmpv3-player[data-embed-mode="article"] .nmpv3-minimize {
  display: none;
}

.nmpv3-player[data-embed-mode="article"] .nmpv3-progress {
  min-width: 0;
  max-width: none;
}

/* 卡片与唱片切换动画期间的布局 */
.nmpv3-player[data-morphing] {
  border-color: transparent;
  overflow: hidden;
  contain: layout paint;
  transition: none !important;
  will-change: left, top, width, height, border-radius;
  box-shadow:
    inset 0 1px 0 var(--nmpv3-border-highlight),
    0 0 0 1px color-mix(in srgb, var(--nmpv3-border) calc((1 - var(--nmpv3-morph-p, 0)) * 100%), transparent),
    var(--nmpv3-shadow, var(--nmpv3-shadow-outset));
}

.nmpv3-player[data-morphing]::before {
  opacity: calc(var(--nmpv3-flow-opacity) * (1 - var(--nmpv3-morph-p, 0)));
}

.nmpv3-player[data-morphing] .${c.inner},
.nmpv3-player[data-morphing] .nmpv3-main {
  position: static;
}

.nmpv3-player[data-morphing] .nmpv3-cover-button {
  position: absolute;
  z-index: 6;
  margin: 0;
  transition: none !important;
  transform: none !important;
  will-change: left, top, width, height;
}

.nmpv3-player[data-morphing] .nmpv3-body,
.nmpv3-player[data-morphing] .nmpv3-controls,
.nmpv3-player[data-morphing] .nmpv3-bottom,
.nmpv3-player[data-morphing] .nmpv3-status {
  opacity: var(--nmpv3-morph-content-opacity, 0);
  transform: translate3d(var(--nmpv3-morph-content-shift, 0px), 0, 0);
  transition: none !important;
  pointer-events: none;
  will-change: opacity, transform;
}

.nmpv3-player[data-morphing] .nmpv3-playlist-panel {
  display: none;
}

.nmpv3-player.nmpv3-is-minimized {
  width: calc(76px * var(--nmpv3-s));
  min-width: calc(76px * var(--nmpv3-s));
  min-height: calc(76px * var(--nmpv3-s));
  height: calc(76px * var(--nmpv3-s));
  padding: 0;
  border: 0;
  border-radius: 50%;
  overflow: visible;
  background: transparent;
  -webkit-backdrop-filter: none;
  backdrop-filter: none;
  box-shadow:
    0 14px 30px -6px rgba(12, 15, 22, 0.42),
    0 4px 12px -2px rgba(12, 15, 22, 0.24);
}

.nmpv3-player.nmpv3-is-minimized::before {
  opacity: 0;
}

.nmpv3-player.nmpv3-is-minimized .${c.inner},
.nmpv3-player.nmpv3-is-minimized .nmpv3-main {
  display: block;
  width: 100%;
  height: 100%;
  padding: 0;
  gap: 0;
}

.nmpv3-player.nmpv3-is-minimized .nmpv3-cover-button {
  width: 100%;
  height: 100%;
  min-width: 100%;
  border: 0;
  box-shadow:
    inset 0 2px 5px rgba(255, 255, 255, 0.16),
    inset 0 -4px 10px rgba(0, 0, 0, 0.56);
}

.nmpv3-player.nmpv3-is-minimized .nmpv3-cover {
  inset: 8.5%;
  width: 83%;
  height: 83%;
  filter: brightness(0.95) contrast(1.04) saturate(1.02);
}

.nmpv3-player.nmpv3-is-minimized .nmpv3-body,
.nmpv3-player.nmpv3-is-minimized .nmpv3-controls,
.nmpv3-player.nmpv3-is-minimized .nmpv3-bottom,
.nmpv3-player.nmpv3-is-minimized .nmpv3-playlist-panel,
.nmpv3-player.nmpv3-is-minimized .nmpv3-status {
  display: none;
}

.nmpv3-player.nmpv3-is-minimized .nmpv3-mini-panel {
  position: absolute;
  top: 50%;
  left: calc(100% + 10px);
  z-index: 15;
  display: grid;
  width: calc(172px * var(--nmpv3-s));
  max-width: calc(100vw - 112px);
  gap: 2px;
  padding: 9px 12px;
  border: 1px solid var(--nmpv3-border);
  border-radius: 13px;
  background: var(--nmpv3-surface-elevated, var(--nmpv3-surface-strong));
  -webkit-backdrop-filter: blur(16px);
  backdrop-filter: blur(16px);
  color: var(--nmpv3-text);
  box-shadow: var(--nmpv3-shadow-outset);
  opacity: 0;
  pointer-events: none;
  transform: translateY(-50%) translateX(-4px);
  transition:
    opacity 180ms ease,
    transform 180ms ease;
}

.nmpv3-player.nmpv3-is-minimized[data-position$="right"] .nmpv3-mini-panel,
.nmpv3-player.nmpv3-is-minimized[data-side="right"] .nmpv3-mini-panel {
  right: calc(100% + 10px);
  left: auto;
  transform: translateY(-50%) translateX(4px);
}

.nmpv3-player.nmpv3-is-minimized[data-side="left"] .nmpv3-mini-panel {
  right: auto;
  left: calc(100% + 10px);
  transform: translateY(-50%) translateX(-4px);
}

.nmpv3-player.nmpv3-is-minimized:hover .nmpv3-mini-panel,
.nmpv3-player.nmpv3-is-minimized:focus-within .nmpv3-mini-panel {
  opacity: 1;
  transform: translateY(-50%) translateX(0);
}

.nmpv3-mini-title,
.nmpv3-mini-subtitle,
.nmpv3-mini-mode {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.nmpv3-mini-title {
  font-size: 12px;
  font-weight: 700;
  line-height: 1.25;
}

.nmpv3-mini-subtitle,
.nmpv3-mini-mode {
  color: var(--nmpv3-muted);
  font-size: 10px;
  line-height: 1.25;
}

.nmpv3-player.nmpv3-is-minimized.nmpv3-idle {
  opacity: var(--nmpv3-idle-opacity);
}

.nmpv3-player.nmpv3-is-minimized.nmpv3-fading-out {
  animation: nmpv3-player-fade-out var(--nmpv3-opacity-duration-down) var(--nmpv3-opacity-ease-out) forwards;
}

.nmpv3-player.nmpv3-is-minimized.nmpv3-fading-in {
  animation: nmpv3-player-fade-in var(--nmpv3-opacity-duration-up) var(--nmpv3-opacity-ease-in) forwards;
}

.nmpv3-player.nmpv3-is-minimized.nmpv3-docked-right {
  transform: translateX(calc(50% - var(--nmpv3-dock-peek)));
  opacity: var(--nmpv3-idle-opacity);
}

.nmpv3-player.nmpv3-is-minimized.nmpv3-docked-left {
  transform: translateX(calc(-50% + var(--nmpv3-dock-peek)));
  opacity: var(--nmpv3-idle-opacity);
}

.nmpv3-player.nmpv3-is-minimized.nmpv3-fading-out.nmpv3-docked-right {
  animation:
    nmpv3-player-fade-out var(--nmpv3-opacity-duration-down) var(--nmpv3-opacity-ease-out) forwards,
    nmpv3-player-dock-right var(--nmpv3-dock-duration) var(--nmpv3-dock-ease-out) forwards;
}

.nmpv3-player.nmpv3-is-minimized.nmpv3-fading-out.nmpv3-docked-left {
  animation:
    nmpv3-player-fade-out var(--nmpv3-opacity-duration-down) var(--nmpv3-opacity-ease-out) forwards,
    nmpv3-player-dock-left var(--nmpv3-dock-duration) var(--nmpv3-dock-ease-out) forwards;
}

.nmpv3-player.nmpv3-is-minimized.nmpv3-popping-right {
  animation: nmpv3-player-popout-right var(--nmpv3-popout-duration) var(--nmpv3-popout-ease) forwards;
}

.nmpv3-player.nmpv3-is-minimized.nmpv3-popping-left {
  animation: nmpv3-player-popout-left var(--nmpv3-popout-duration) var(--nmpv3-popout-ease) forwards;
}

/* 跑马灯画布、边缘拖拽区和外置歌词 */
.${c.edgeCanvas} {
  position: fixed;
  inset: 0;
  width: 100vw;
  height: 100vh;
  pointer-events: none;
  z-index: calc(var(--nmpv3-z-index, 999999) - 1);
}

.${c.edgeGrabPad} {
  position: fixed;
  left: -240px;
  top: -240px;
  width: 96px;
  height: 96px;
  border-radius: 50%;
  z-index: var(--nmpv3-z-index, 999999);
  background: transparent !important;
  border: 0 !important;
  outline: none !important;
  box-shadow: none !important;
  opacity: 0 !important;
  pointer-events: none;
  cursor: grab;
  touch-action: none;
  user-select: none;
  -webkit-tap-highlight-color: transparent;
}

.${c.edgeGrabPad}[data-active="true"] {
  pointer-events: auto;
}

.${c.edgeGrabPad}[data-pulling="true"] {
  pointer-events: auto;
  cursor: grabbing;
}

.${c.followLyric} {
  --nmpv3-fl-bg: rgba(255, 255, 255, 0.86);
  --nmpv3-fl-border: rgba(24, 27, 34, 0.085);
  --nmpv3-fl-highlight: rgba(255, 255, 255, 0.82);
  --nmpv3-fl-text: #272b33;
  --nmpv3-fl-muted: #5f6876;
  --nmpv3-fl-accent: #e06338;
  --nmpv3-fl-shadow: 0 10px 28px -8px rgba(18, 22, 30, 0.12), 0 2px 8px -2px rgba(18, 22, 30, 0.06);
  box-sizing: border-box;
  position: fixed;
  left: 0;
  top: 0;
  z-index: calc(var(--nmpv3-z-index, 999999) - 1);
  display: inline-flex;
  align-items: center;
  gap: 8px;
  max-width: min(420px, calc(100vw - 24px));
  padding: 6px 14px;
  border: 1px solid var(--nmpv3-fl-border);
  border-radius: 999px;
  background: var(--nmpv3-fl-bg);
  -webkit-backdrop-filter: blur(18px) saturate(1.1);
  backdrop-filter: blur(18px) saturate(1.1);
  box-shadow:
    inset 0 1px 0 var(--nmpv3-fl-highlight),
    var(--nmpv3-fl-shadow);
  color: var(--nmpv3-fl-text);
  font: 12px/1.3 -apple-system, BlinkMacSystemFont, "SF Pro Text", "PingFang SC", "Microsoft YaHei", sans-serif;
  pointer-events: none;
  user-select: none;
  opacity: 0;
  visibility: hidden;
  will-change: transform, opacity;
  transition:
    opacity 220ms ease,
    background-color 240ms ease,
    border-color 240ms ease;
}

.${c.followLyric}[data-visible="true"] {
  visibility: visible;
}

.${c.followLyric}[data-scheme="dark"] {
  --nmpv3-fl-bg: rgba(31, 34, 41, 0.84);
  --nmpv3-fl-border: rgba(255, 255, 255, 0.1);
  --nmpv3-fl-highlight: rgba(255, 255, 255, 0.08);
  --nmpv3-fl-text: #eef1f6;
  --nmpv3-fl-muted: #b3bcc9;
  --nmpv3-fl-shadow: 0 14px 32px -8px rgba(0, 0, 0, 0.44), 0 2px 8px -2px rgba(0, 0, 0, 0.24);
}

.${c.followLyric}[data-edge-whisper="true"] {
  padding: 5px 15px;
  border-color: color-mix(in srgb, var(--nmpv3-fl-accent) 20%, var(--nmpv3-fl-border));
}

.${c.followLyricDot} {
  flex: 0 0 6px;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--nmpv3-fl-accent);
  box-shadow: 0 0 8px color-mix(in srgb, var(--nmpv3-fl-accent) 52%, transparent);
  opacity: 0.85;
}

.${c.followLyric}[data-playing="true"] .${c.followLyricDot} {
  animation: nmpv3-dot-pulse 2.2s ease-in-out infinite;
}

.${c.followLyricBody} {
  min-width: 0;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 1px;
}

.${c.followLyric}[data-edge-whisper="true"] .${c.followLyricBody} {
  align-items: center;
}

.${c.followLyricMain} {
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 12px;
  font-weight: 600;
  color: var(--nmpv3-fl-text);
}

.${c.followLyricSub} {
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 10.5px;
  color: var(--nmpv3-fl-muted);
}

/* ---------- 触屏命中区扩展 ---------- */
@media (hover: none) and (pointer: coarse) {
  .nmpv3-icon-button::after,
  .nmpv3-play::after {
    position: absolute;
    inset: -5px;
    border-radius: inherit;
    content: "";
  }
}

/* ---------- 平板端自适应（521px ~ 1024px） ---------- */
@media (max-width: 1024px) and (min-width: 521px) {
  .nmpv3-player[data-position="top-left"] { top: 14px; left: 14px; }
  .nmpv3-player[data-position="top-right"] { top: 14px; right: 14px; }
  .nmpv3-player[data-position="bottom-left"] { bottom: 14px; left: 14px; }
  .nmpv3-player[data-position="bottom-right"] { right: 14px; bottom: 14px; }

  .nmpv3-volume {
    flex-basis: calc(48px * var(--nmpv3-s));
    width: calc(48px * var(--nmpv3-s));
  }

  .${c.followLyric} {
    max-width: min(380px, calc(100vw - 28px));
  }
}

/* ---------- 手机端与窄屏自适应（≤ 520px 或粗指针触屏） ---------- */
@media (max-width: 520px), (hover: none) and (pointer: coarse) {
  .nmpv3-player[data-position="top-left"] {
    top: max(8px, env(safe-area-inset-top, 0px));
    left: 8px;
  }

  .nmpv3-player[data-position="top-right"] {
    top: max(8px, env(safe-area-inset-top, 0px));
    right: 8px;
  }

  .nmpv3-player[data-position="bottom-left"] {
    bottom: max(8px, env(safe-area-inset-bottom, 0px));
    left: 8px;
  }

  .nmpv3-player[data-position="bottom-right"] {
    right: 8px;
    bottom: max(8px, env(safe-area-inset-bottom, 0px));
  }

  .nmpv3-player[data-position="static"].nmpv3-playlist-open {
    margin-bottom: min(calc(314px * var(--nmpv3-s)), calc(100vh - 134px));
  }

  /* 手机端音量由系统物理键接管，省出底部横向空间给进度条与工具键 */
  .nmpv3-volume {
    display: none;
  }

  .nmpv3-controls {
    gap: calc(5px * var(--nmpv3-s));
  }

  .nmpv3-previous,
  .nmpv3-next {
    width: calc(28px * var(--nmpv3-s));
    height: calc(28px * var(--nmpv3-s));
    min-width: calc(28px * var(--nmpv3-s));
  }

  .nmpv3-play {
    width: calc(35px * var(--nmpv3-s));
    height: calc(35px * var(--nmpv3-s));
    min-width: calc(35px * var(--nmpv3-s));
  }

  .nmpv3-bottom {
    flex-wrap: wrap;
    row-gap: calc(5px * var(--nmpv3-s));
  }

  .nmpv3-progress {
    flex: 1 1 100%;
    width: 100%;
    min-width: 0;
    grid-template-columns:
      calc(34px * var(--nmpv3-s))
      minmax(0, 1fr)
      calc(34px * var(--nmpv3-s));
  }

  .nmpv3-tools {
    flex: 1 1 100%;
    width: 100%;
    justify-content: flex-end;
    gap: calc(6px * var(--nmpv3-s));
  }

  .nmpv3-playlist-panel,
  .nmpv3-playlist-list {
    max-height: min(calc(304px * var(--nmpv3-s)), calc(100vh - 144px));
  }

  .nmpv3-playlist-item {
    grid-template-columns:
      calc(26px * var(--nmpv3-s))
      calc(36px * var(--nmpv3-s))
      minmax(0, 1fr)
      calc(40px * var(--nmpv3-s));
  }

  .nmpv3-playlist-cover {
    width: calc(36px * var(--nmpv3-s));
    height: calc(36px * var(--nmpv3-s));
  }

  .nmpv3-player[data-layout="mini"] .nmpv3-bottom {
    flex-wrap: nowrap;
  }

  .nmpv3-player[data-layout="mini"] .nmpv3-progress {
    flex: 1 1 auto;
  }

  .nmpv3-player[data-layout="mini"] .nmpv3-tools {
    flex: 0 0 auto;
    width: auto;
  }

  .${c.followLyric} {
    max-width: calc(100vw - 20px);
    padding: 5px 12px;
    font-size: 11.5px;
  }
}

/* 超窄屏（≤ 340px）折叠上下曲按钮，保证标题与歌词区域充裕 */
@media (max-width: 340px) {
  .nmpv3-previous,
  .nmpv3-next {
    display: none;
  }
}

@keyframes nmpv3-marquee-h {
  0%, 10% {
    transform: translateX(0);
  }
  90%, 100% {
    transform: translateX(var(--nmpv3-marquee-shift, 0px));
  }
}

@keyframes nmpv3-marquee-v {
  0%, 10% {
    transform: translateY(0);
  }
  90%, 100% {
    transform: translateY(var(--nmpv3-marquee-shift, 0px));
  }
}

@keyframes nmpv3-flow-breathe {
  0%, 100% {
    opacity: calc(var(--nmpv3-flow-opacity) * 0.7);
    transform: scale(1);
  }
  50% {
    opacity: var(--nmpv3-flow-opacity);
    transform: scale(1.025);
  }
}

@keyframes nmpv3-dot-pulse {
  0%, 100% {
    transform: scale(0.92);
    opacity: 0.68;
  }
  50% {
    transform: scale(1.18);
    opacity: 1;
  }
}

@keyframes nmpv3-spin {
  to { transform: rotate(360deg); }
}

@keyframes nmpv3-disc-breathe {
  0%, 100% {
    opacity: 0.86;
    filter: brightness(0.96);
  }
  50% {
    opacity: 1;
    filter: brightness(1.08);
  }
}

@keyframes nmpv3-player-fade-out {
  from { opacity: 1; }
  to { opacity: var(--nmpv3-idle-opacity); }
}

@keyframes nmpv3-player-fade-in {
  from { opacity: var(--nmpv3-idle-opacity); }
  to { opacity: 1; }
}

@keyframes nmpv3-player-dock-right {
  from { transform: translateX(0); }
  to { transform: translateX(calc(50% - var(--nmpv3-dock-peek))); }
}

@keyframes nmpv3-player-dock-left {
  from { transform: translateX(0); }
  to { transform: translateX(calc(-50% + var(--nmpv3-dock-peek))); }
}

@keyframes nmpv3-player-popout-right {
  from {
    opacity: var(--nmpv3-idle-opacity);
    transform: translateX(calc(50% - var(--nmpv3-dock-peek)));
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}

@keyframes nmpv3-player-popout-left {
  from {
    opacity: var(--nmpv3-idle-opacity);
    transform: translateX(calc(-50% + var(--nmpv3-dock-peek)));
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}

@keyframes nmpv3-playlist-item-in {
  from {
    opacity: 0;
    transform: translateY(-4px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@media (prefers-reduced-motion: reduce) {
  .nmpv3-player,
  .nmpv3-player::before,
  .nmpv3-cover,
  .nmpv3-cover-fallback,
  .nmpv3-cover-fallback::before,
  .nmpv3-vinyl-ring,
  .nmpv3-icon-button,
  .nmpv3-playlist-panel,
  .nmpv3-playlist-item,
  .${c.lyricRail},
  .${c.followLyricDot},
  .nmpv3-player [data-overflow="true"],
  .nmpv3-player [data-overflow="true"] * {
    animation: none !important;
    transition: none !important;
  }
}
`;
