<div align="center">

# NeteaseMiniPlayer v3

把网易云音乐的单曲或歌单放进你的网页

[文档站](https://numakkiyu.github.io/NeteaseMiniPlayer_v3/) ·
[快速开始](./docs/guide/getting-started.md) ·
[CDN 引用](./docs/guide/cdn.md) ·
[更新日志](./CHANGELOG.md)

<a href="https://numakkiyu.github.io/NeteaseMiniPlayer_v3/">
  <img src="./docs/public/showcase/player.webp" alt="NMPv3 3.0.3 浅色播放器，显示封面、同步歌词、进度和播放控件" width="860">
</a>

</div>

## 播放器功能

| 功能           | 用法                                                               |
| -------------- | ------------------------------------------------------------------ |
| 单曲和歌单     | 填入网易云音乐 ID 即可播放，支持循环、切歌、进度预览和键盘操作     |
| 内置和外置歌词 | 原文和译文随播放滚动，点击歌词可跳转。悬浮播放器可单独开关外置歌词 |
| 悬浮和嵌入     | 放在正文内或页面一角。悬浮播放器可拖拽贴边，也可收起成唱片         |
| 主题和缩放     | 六套浅色与深色配色，窄屏等比缩放                                   |

上图为 3.0.3 预览。贴边、歌词和快捷键配置见[基础使用](./docs/nmpv3/usage.md)

## 嵌入到网页

引入一个脚本，把 `playlist-id` 换成你的歌单 ID。播放单曲时使用 `song-id`

```html
<script src="https://cdn.jsdelivr.net/npm/netease-mini-player-v3@latest/dist/nmpv3.min.js"></script>
<nmp-player playlist-id="14273792576"></nmp-player>
```

npm 项目安装 `netease-mini-player-v3` 后，可通过 `import "netease-mini-player-v3/auto"` 注册组件。查看 [React、Vue、Next.js 等框架接入方式](./docs/guide/framework-integration.md)

## 选择版本

| 版本                                 | 用途                                                                  |
| ------------------------------------ | --------------------------------------------------------------------- |
| [NMPv3](./docs/nmpv3/index.md)       | 网页、博客和 WordPress 前台嵌入。一个 JavaScript 文件包含播放器和样式 |
| [NMPv3+](./docs/nmpv3-plus/index.md) | 在播放器上添加插件、皮肤、自定义音乐源和歌词源，或接入 WordPress 后台 |

## 本地开发

使用 Node.js 22.13 或更新版本，pnpm 版本见 `package.json`

```bash
pnpm install
pnpm --filter netease-mini-player-v3 build
pnpm docs:dev
pnpm validate
```

[贡献指南](./CONTRIBUTING.md) · [Apache 2.0 许可证](./LICENSE)
