import { viteSingleFile } from "vite-plugin-singlefile";
import { copyFileSync } from "node:fs";

export default {
  root: "src",
  build: { outDir: "../dist", emptyOutDir: true },
  plugins: [
    viteSingleFile(),
    {
      name: "update-pages-game",
      apply: "build",
      writeBundle() {
        copyFileSync("dist/index.html", "minato.html");
      },
    },
  ],
};
