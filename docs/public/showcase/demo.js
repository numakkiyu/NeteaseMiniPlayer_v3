const target = document.querySelector("#showcase-player");
const options = document.querySelector(".demo-options");
const lyricsButton = document.querySelector("#showcase-lyrics");
const asset = (name) => new URL(name, document.baseURI).href;

async function mountDemo() {
  const player = window.NMPv3.create(target, {
    position: "static",
    layout: "compact",
    theme: "light",
    scale: 7,
    remember: false,
    volume: 0.55,
    apiBaseUrl: asset("./sample"),
  });
  const tracks = [
    { id: "night", name: "夜航", file: "night.mp3" },
    { id: "coast", name: "海岸线", file: "coast.mp3" },
  ];
  const songs = tracks.map(({ id, name, file }) => ({
    id,
    name,
    artists: "演示音轨",
    duration: 16000,
    url: asset(file),
    picUrl: asset("cover.webp"),
  }));

  if (!(await player.loadPlaylistData({ songs }))) {
    throw new Error("Demo playlist could not load");
  }

  // 演示音轨没有网易云单曲页。
  target.querySelector(".nmpv3-cover-button").inert = true;
  options.hidden = false;

  for (const button of options.querySelectorAll("[data-theme]")) {
    button.addEventListener("click", () => {
      player.setTheme(button.dataset.theme);
      for (const choice of options.querySelectorAll("[data-theme]")) {
        choice.setAttribute("aria-pressed", String(choice === button));
      }
    });
  }

  lyricsButton.addEventListener("click", async () => {
    const showLyrics = lyricsButton.getAttribute("aria-pressed") !== "true";
    lyricsButton.setAttribute("aria-pressed", String(showLyrics));
    await player.updateConfig({ showLyrics });
  });
}

mountDemo().catch(() => {
  document.querySelector("#showcase-error").hidden = false;
});
