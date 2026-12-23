// Run after vite build. Bundle the game into a single file for offline play.
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
const dir = "dist/assets/";
const assets = readdirSync(dir);
const read = (ext) =>
  readFileSync(dir + assets.find((f) => f.endsWith(ext)), "utf8");
const css = read(".css").replace(
  /url\([^)]*?([^/()]+\.woff2)\)/g,
  (_, file) =>
    "url(data:font/woff2;base64," +
    readFileSync(dir + file).toString("base64") +
    ")",
);
writeFileSync(
  "Ey-Vos-Caja.html",
  `<!doctype html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="icon" href="data:image/png;base64,${readFileSync("public/icons/icon-192.png").toString("base64")}">
<title>¡Ey, vos! · Not Delay</title>
<style>${css}</style></head>
<body><div id="root"></div>
<script type="module">${read(".js")}</script>
<!--${readFileSync("public/OFL.txt", "utf8")}-->
</body></html>`,
);
