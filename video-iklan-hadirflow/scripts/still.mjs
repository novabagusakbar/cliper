// Render beberapa frame sebagai PNG untuk evaluasi visual (bundle sekali, render banyak).
// Pemakaian: node scripts/still.mjs 60 150 290   (angka = frame; default: contoh tiap scene)
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import fs from "node:fs";
import path from "node:path";

const frames = process.argv.slice(2).length ? process.argv.slice(2).map(Number) : [60, 250, 330, 520, 700, 900, 1100, 1290, 1380, 1650, 1790];
const scale = Number(process.env.SCALE ?? 0.5);
fs.mkdirSync("out/stills", { recursive: true });
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
const PW = "/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell";
const browserExecutable = process.env.REMOTION_BROWSER ?? (fs.existsSync(PW) ? PW : null);
const composition = await selectComposition({ serveUrl, id: "HadirFlowIklan", browserExecutable });
for (const frame of frames) {
  const output = `out/stills/f${String(frame).padStart(4, "0")}.png`;
  await renderStill({ composition, serveUrl, frame, output, scale, browserExecutable, chromiumOptions: { gl: "swangle" } });
  console.log("tulis", output);
}
