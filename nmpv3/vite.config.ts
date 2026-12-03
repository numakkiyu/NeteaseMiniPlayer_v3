import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";

// 由包版本生成浏览器运行时的版本号。
const pkg = JSON.parse(
  readFileSync(
    fileURLToPath(new URL("./package.json", import.meta.url)),
    "utf8",
  ),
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
