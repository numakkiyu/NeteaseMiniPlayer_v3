import { defineConfig } from "vitepress";

const siteBase = process.env.VITEPRESS_BASE ?? "/";
const repositoryUrl =
  process.env.VITEPRESS_REPO_URL ??
  "https://github.com/numakkiyu/NeteaseMiniPlayer_v3";

const zhNav = [
  { text: "文档首页", link: "/" },
  { text: "版本选择", link: "/guide/which-version" },
  { text: "CDN", link: "/guide/cdn" },
  { text: "NMPv3", link: "/nmpv3/" },
  { text: "NMPv3+", link: "/nmpv3-plus/" },
];

const zhSidebar = [
  {
    text: "开始",
    items: [
      { text: "文档首页", link: "/" },
      { text: "版本选择", link: "/guide/which-version" },
      { text: "快速开始", link: "/guide/getting-started" },
      { text: "CDN 引用", link: "/guide/cdn" },
      { text: "自定义配置", link: "/guide/custom-configuration" },
      { text: "框架集成总览", link: "/guide/framework-integration" },
    ],
  },
  {
    text: "NMPv3 轻量版",
    items: [
      { text: "定位与边界", link: "/nmpv3/" },
      { text: "浏览器直接引用", link: "/nmpv3/browser" },
      { text: "框架接入", link: "/nmpv3/frameworks" },
      { text: "基础使用", link: "/nmpv3/usage" },
      { text: "API 与配置", link: "/nmpv3/api" },
      { text: "源码修改", link: "/nmpv3/source-editing" },
      { text: "WordPress Basic", link: "/nmpv3/wordpress" },
    ],
  },
  {
    text: "NMPv3 集成教程",
    items: [
      { text: "教程总览", link: "/nmpv3/integrations/" },
      { text: "HTML 直接引用", link: "/nmpv3/integrations/html" },
      { text: "PHP / WordPress Basic", link: "/nmpv3/integrations/php" },
      { text: "React", link: "/nmpv3/integrations/react" },
      { text: "Vue 3", link: "/nmpv3/integrations/vue3" },
      { text: "Next.js", link: "/nmpv3/integrations/nextjs" },
      { text: "Nuxt", link: "/nmpv3/integrations/nuxt" },
      { text: "Astro", link: "/nmpv3/integrations/astro" },
      { text: "Svelte", link: "/nmpv3/integrations/svelte" },
    ],
  },
  {
    text: "NMPv3+ 高级版",
    items: [
      { text: "定位与边界", link: "/nmpv3-plus/" },
      { text: "快速开始", link: "/nmpv3-plus/getting-started" },
      { text: "深度自定义流程", link: "/nmpv3-plus/deep-customization" },
      { text: "框架适配", link: "/nmpv3-plus/frameworks" },
      { text: "插件与皮肤", link: "/nmpv3-plus/plugins-skins" },
      { text: "音乐源与歌词", link: "/nmpv3-plus/sources-lyrics" },
      { text: "自定义构建", link: "/nmpv3-plus/custom-build" },
      { text: "源码修改", link: "/nmpv3-plus/source-editing" },
      { text: "WordPress 与 PHP", link: "/nmpv3-plus/wordpress-php" },
    ],
  },
];

export default defineConfig({
  title: "NeteaseMiniPlayer v3",
  description: "网易云音乐网页播放器与 NMPv3+ 扩展文档",
  lang: "zh-CN",
  srcExclude: ["en/**", "fixes/**"],
  base: siteBase,
  cleanUrls: true,
  lastUpdated: true,
  ignoreDeadLinks: false,
  head: [
    ["meta", { name: "theme-color", content: "#ff6b35" }],
    ["link", { rel: "icon", href: `${siteBase}nmpv3Logo.png` }],
  ],
  themeConfig: {
    logo: { light: "/nmpv3Logo.png", dark: "/nmpv3Logo.png", alt: "NMP" },
    nav: zhNav,
    sidebar: zhSidebar,
    socialLinks: [
      {
        icon: "github",
        link: repositoryUrl,
      },
    ],
    search: {
      provider: "local",
      options: {
        translations: {
          button: { buttonText: "搜索", buttonAriaLabel: "搜索文档" },
          modal: {
            displayDetails: "显示详细结果",
            resetButtonTitle: "清空搜索",
            backButtonTitle: "关闭搜索",
            noResultsText: "没有找到相关内容",
            footer: {
              selectText: "选择",
              navigateText: "切换",
              closeText: "关闭",
            },
          },
        },
      },
    },
    darkModeSwitchLabel: "外观",
    lightModeSwitchTitle: "切换为浅色",
    darkModeSwitchTitle: "切换为深色",
    sidebarMenuLabel: "菜单",
    returnToTopLabel: "返回顶部",
    skipToContentLabel: "跳到正文",
    outline: {
      level: [2, 3],
      label: "本页目录",
    },
    docFooter: {
      prev: "上一页",
      next: "下一页",
    },
    lastUpdated: {
      text: "最后更新",
      formatOptions: {
        dateStyle: "medium",
        timeStyle: "short",
      },
    },
  },
});
