<script setup lang="ts">
import { nextTick, ref } from "vue";
import { withBase } from "vitepress";
import "./home.css";

const content = {
  intro: "把网易云音乐的单曲或歌单放进你的网页",
  description:
    "支持歌词同步、悬浮贴边和键盘操作。用一个脚本和 <nmp-player> 即可接入",
  quickStart: "快速开始",
  cdn: "CDN 引用",
  demo: "播放器演示",
  playDemo: "打开演示",
  featureHeading: "播放器功能",
  features: [
    ["单曲与歌单", "播放网易云单曲或歌单，支持切歌、循环、音量和进度预览"],
    [
      "内置与外置歌词",
      "原文和译文随播放滚动，点击歌词可跳转。悬浮播放器可以单独开关外置歌词",
    ],
    ["悬浮与嵌入", "放在正文内，或悬浮在页面一角。可拖拽贴边，也可缩成唱片"],
    ["主题与缩放", "六套配色支持浅色和深色。播放器在窄屏上等比缩放"],
  ],
  usage: "查看功能配置",
  embed: "嵌入到网页",
  embedDescription: "引入脚本后，填入网易云单曲或歌单 ID",
  embedGuide: "查看接入指南",
  copy: "复制代码",
  copied: "已复制",
  copyFailed: "请手动复制",
  choose: "选择版本",
  options: [
    [
      "NMPv3",
      "网页、博客和 WordPress 前台的播放器。支持原生 Web Component 和短代码",
      "nmpv3/",
    ],
    [
      "NMPv3+",
      "在播放器上添加插件、皮肤、自定义音乐源和歌词源，或接入 WordPress 后台",
      "nmpv3-plus/",
    ],
  ],
};

const base = (path: string) => withBase(`/${path}`);
const embedCode = `<script src="https://cdn.jsdelivr.net/npm/netease-mini-player-v3@latest/dist/nmpv3.min.js"><${"/"}script>

<nmp-player playlist-id="14273792576"></nmp-player>`;
const copyStatus = ref("");
const demoOpen = ref(false);
const demoFrame = ref<HTMLIFrameElement | null>(null);

async function openDemo() {
  demoOpen.value = true;
  await nextTick();
  demoFrame.value?.focus();
}

async function copyEmbed() {
  try {
    await navigator.clipboard.writeText(embedCode);
    copyStatus.value = content.copied;
  } catch {
    copyStatus.value = content.copyFailed;
  }
}
</script>

<template>
  <div class="nmp-home">
    <section class="nmp-home__hero" aria-labelledby="home-title">
      <div class="nmp-home__intro">
        <h1 id="home-title">NeteaseMiniPlayer <span>v3</span></h1>
        <p class="nmp-home__lead">{{ content.intro }}</p>
        <p>{{ content.description }}</p>
        <div class="nmp-home__actions">
          <a class="nmp-home__primary" :href="base('guide/getting-started')">{{
            content.quickStart
          }}</a>
          <a :href="base('guide/cdn')">{{ content.cdn }}</a>
        </div>
      </div>

      <div class="nmp-home__stage">
        <img
          :src="withBase('/showcase/player.webp')"
          :alt="content.demo"
          width="1240"
          height="640"
          fetchpriority="high"
        />
        <button
          v-if="!demoOpen"
          class="nmp-home__demo-button"
          type="button"
          @click="openDemo"
        >
          {{ content.playDemo }}
        </button>
        <iframe
          v-else
          ref="demoFrame"
          :src="withBase('/showcase/demo.html')"
          :title="content.demo"
        ></iframe>
      </div>
    </section>

    <section class="nmp-home__section" aria-labelledby="feature-title">
      <header class="nmp-home__heading">
        <h2 id="feature-title">{{ content.featureHeading }}</h2>
        <a :href="base('nmpv3/usage')">{{ content.usage }}</a>
      </header>
      <dl class="nmp-home__features">
        <div v-for="[name, description] in content.features" :key="name">
          <dt>{{ name }}</dt>
          <dd>{{ description }}</dd>
        </div>
      </dl>
    </section>

    <section
      class="nmp-home__section nmp-home__embed"
      aria-labelledby="embed-title"
    >
      <div>
        <h2 id="embed-title">{{ content.embed }}</h2>
        <p>{{ content.embedDescription }}</p>
        <a :href="base('guide/framework-integration')">{{
          content.embedGuide
        }}</a>
      </div>
      <div class="nmp-home__snippet">
        <button type="button" @click="copyEmbed">{{ content.copy }}</button>
        <span class="nmp-home__copy-status" role="status">{{
          copyStatus
        }}</span>
        <pre tabindex="0" aria-label="HTML"><code>{{ embedCode }}</code></pre>
      </div>
    </section>

    <section class="nmp-home__section" aria-labelledby="version-title">
      <h2 id="version-title">{{ content.choose }}</h2>
      <div class="nmp-home__versions">
        <a
          v-for="[name, description, path] in content.options"
          :key="name"
          :href="base(path)"
        >
          <strong>{{ name }}</strong>
          <span>{{ description }}</span>
        </a>
      </div>
    </section>
  </div>
</template>
