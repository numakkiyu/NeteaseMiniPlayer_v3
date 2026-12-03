# CDN 引用

NeteaseMiniPlayer v3 是基于 NeteaseCloudMusicApi 的轻量级可插入式音乐播放器 UI 组件库。项目发布到 npm 后，可以像常见 JavaScript 库一样通过 jsDelivr 或 unpkg 引用

NMPv3 通过一个脚本接入。需要插件、皮肤、自定义音乐源或宿主联动时，可以再加载 NMPv3+

示例中的 `@latest` 会随 npm 的 `latest` 标签更新。新版本发布后，CDN 缓存刷新时会提供新版脚本

## 通过 jsDelivr 引用 NMPv3

```html
<script src="https://cdn.jsdelivr.net/npm/netease-mini-player-v3@latest/dist/nmpv3.min.js"></script>

<nmp-player
  playlist-id="14273792576"
  theme="auto"
  layout="compact"
></nmp-player>
```

需要锁定版本时，把 `@latest` 换成具体版本号，例如 `@3.0.2`

```html
<script src="https://cdn.jsdelivr.net/npm/netease-mini-player-v3@3.0.2/dist/nmpv3.min.js"></script>
```

## 通过 unpkg 引用 NMPv3

```html
<script src="https://unpkg.com/netease-mini-player-v3@latest/dist/nmpv3.min.js"></script>

<nmp-player song-id="1901371647" theme="auto" layout="mini"></nmp-player>
```

## 通过 jsDelivr 引用 NMPv3+

先加载 NMPv3，再加载 NMPv3+ 的浏览器入口

```html
<script src="https://cdn.jsdelivr.net/npm/netease-mini-player-v3@latest/dist/nmpv3.min.js"></script>
<script>
  window.NMPv3PlusConfig = {
    apiBaseUrl: "https://api.hypcvgm.top/NeteaseMiniPlayer/nmp.php",
    defaultSkin: "default",
  };
</script>
<script
  type="module"
  src="https://cdn.jsdelivr.net/npm/netease-mini-player-v3-plus@latest/dist/browser.js"
></script>

<nmp-player playlist-id="14273792576" layout="compact"></nmp-player>
```

## 通过 unpkg 引用 NMPv3+

```html
<script src="https://unpkg.com/netease-mini-player-v3@latest/dist/nmpv3.min.js"></script>
<script
  type="module"
  src="https://unpkg.com/netease-mini-player-v3-plus@latest/dist/browser.js"
></script>

<nmp-player
  playlist-id="14273792576"
  plus-extensions="host-sync"
  layout="compact"
></nmp-player>
```

## 包入口字段

NMPv3 包发布字段：

```json
{
  "main": "./dist/nmpv3.min.js",
  "module": "./dist/nmpv3.es.js",
  "unpkg": "./dist/nmpv3.min.js",
  "jsdelivr": "./dist/nmpv3.min.js"
}
```

NMPv3+ 包发布字段：

```json
{
  "main": "./dist/index.js",
  "unpkg": "./dist/browser.js",
  "jsdelivr": "./dist/browser.js"
}
```

## 使用建议

- NMPv3 是普通 CDN 嵌入的默认选择
- NMPv3+ 只在需要插件、皮肤、来源、歌词或宿主联动时加载
- 自建 API 代理时优先使用 `api-base-url` 或 `window.NMPv3Config.apiBaseUrl`
