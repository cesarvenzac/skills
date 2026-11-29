#!/usr/bin/env node
// Gets pictures someone handed over ready to read: a large still cut into tiles at its own
// resolution, so labels a few pixels high can be read; a GIF or a video as a strip of 12 frames
// evenly spaced, and those frames at full size. Every piece goes to <out>, named after its picture.
//
//   node look.mjs unslop/before [more folders or files] [--out unslop/look] [--tile 1400]
//
// --tile is the most pixels a tile has on a side: a 3600×2900 board becomes 3×3 tiles, each a
// little larger so that nothing on a seam is cut. Files starting with _ are left out. Needs ffmpeg.

import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { ensureDir, fail, hasFfmpeg, parseArgs, show, strip, usage } from "./lib.mjs";

const args = parseArgs(process.argv.slice(2));
if (!args._.length) usage(import.meta.url);
if (!hasFfmpeg()) fail("look.mjs needs ffmpeg (brew install ffmpeg, or apt install ffmpeg)");
const out = path.resolve(args.out ?? path.join(path.dirname(path.resolve(args._[0])), "look"));
const most = Number(args.tile ?? 1400);
ensureDir(out);

const files = args._.flatMap((given) => {
  const abs = path.resolve(given);
  if (!fs.existsSync(abs)) fail(`Nothing at ${abs}`);
  return fs.statSync(abs).isDirectory() ? fs.readdirSync(abs).map((f) => path.join(abs, f)) : [abs];
}).filter((f) => !path.basename(f).startsWith("_") && /\.(png|jpe?g|webp|gif|mp4|mov|webm)$/i.test(f));
if (!files.length) fail("No pictures, GIFs or videos there");

const probe = (file, entries) => execFileSync("ffprobe", ["-v", "error", "-select_streams", "v:0", "-show_entries", entries, "-of", "csv=p=0", file], { encoding: "utf8" }).trim();
const ffmpeg = (...a) => execFileSync("ffmpeg", ["-v", "error", "-y", ...a]);

for (const file of files) {
  const base = path.join(out, path.basename(file).replace(/\.\w+$/, ""));
  const [w, h] = probe(file, "stream=width,height").split(",").map(Number);
  if (/\.(gif|mp4|mov|webm)$/i.test(file)) {
    // Moving: 12 frames evenly spaced, as one strip to see the whole, and one by one to read.
    const sheet = strip(file, `${base}.strip.png`);
    const seconds = Number(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", file], { encoding: "utf8" }));
    ffmpeg("-i", file, "-vf", `fps=${12 / seconds}`, "-frames:v", "12", `${base}.frame-%02d.png`);
    console.log(`film   ${show(sheet)}  and 12 frames at ${w}×${h} (${base.split(path.sep).pop()}.frame-01…12.png)`);
    continue;
  }
  const cols = Math.ceil(w / most);
  const rows = Math.ceil(h / most);
  if (cols * rows === 1) {
    console.log(`whole  ${show(file)}  ${w}×${h}: small enough to read as it is`);
    continue;
  }
  const tw = Math.ceil(w / cols);
  const th = Math.ceil(h / rows);
  const ox = Math.round(tw * 0.06);
  const oy = Math.round(th * 0.06);
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = Math.max(0, c * tw - ox);
      const y = Math.max(0, r * th - oy);
      const cw = Math.min(w - x, tw + 2 * ox);
      const ch = Math.min(h - y, th + 2 * oy);
      ffmpeg("-i", file, "-vf", `crop=${cw}:${ch}:${x}:${y}`, `${base}.tile-${r + 1}-${c + 1}.png`);
    }
  }
  console.log(`tiles  ${show(base)}.tile-*.png  ${cols} across, ${rows} down, of ${w}×${h}: read them in that order`);
}
