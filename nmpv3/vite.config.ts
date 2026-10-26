import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";

/*
 * 版本号从 package.json 注入。
 * 之前 src/index.ts 里写死了 "3.0.1"，而 package.json 已经是 3.0.2，
 * 导致 window.NMPv3.version 向宿主与插件报告过期版本。
 * 注入之后只需改 package.json 一处。
 */
const pkg = JSON.parse(
  readFileSync(fileURLToPath(new URL("./package.json", import.meta.url)), "utf8"),
) as { version?: string };

export default defineConfig({
  define: {
    __NMPV3_VERSION__: JSON.stringify(pkg.version ?? "0.0.0"),
  },
  build: {
    lib: {
      entry: {
        nmpv3: "src/index.ts",
      },
      name: "NMPv3",
      formats: ["es", "iife"],
      fileName: (format) => (format === "es" ? "nmpv3.es.js" : "nmpv3.min.js"),
    },
    rollupOptions: {
      external: [],
      output: {
        footer:
          'if (typeof window !== "undefined" && window.NMPv3 && window.NMPv3.NMPv3) { window.NMPv3 = window.NMPv3.NMPv3; window.NeteaseMiniPlayer = window.NMPv3; }',
      },
    },
  },
});
