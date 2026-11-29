#!/usr/bin/env node
// (Shared by the skills in this repository: edit it in shared/ at the root, then run node scripts/sync.mjs.)
// Cuts stills and clips into one film of hard cuts: a system's frames going by, a few tenths of a
// second each, the way an identity or a launch is shown in motion. Each picture is fitted to the
// film: filled edge to edge when its shape is close to the film's, otherwise shown whole on --bg
// (--fit cover or contain forces one for all). Clips run their own length, or one given after a
// colon, from the start or from a time given after an @: walk.mp4@3.5:2 is two seconds from 3.5 s.
//
//   node montage.mjs out/launch.png out/web.png out/poster.png out/walk.mp4:2.5 out/end.png \
//        [--each 0.3] [--size 1920x1080] [--fit auto|cover|contain] [--bg #0d0d0d] [--hold 0.8]
//        [--out out/montage.mp4] [--gif]
//
// 1920×1080 unless --size says otherwise: what X and most feeds play. --size 3840x2160 for a
// website, a portfolio or a deck.

import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { ensureDir, fail, hasFfmpeg, parseArgs, parseSize, show, strip, usage } from "./lib.mjs";

const args = parseArgs(process.argv.slice(2), ["gif"]);
if (!args._.length) usage(import.meta.url);
if (!hasFfmpeg()) fail("montage.mjs needs ffmpeg: brew install ffmpeg, or apt install ffmpeg");

const each = Number(args.each ?? 0.3);
const hold = Number(args.hold ?? each);
const { width: W, height: H } = parseSize(args.size, { width: 1920, height: 1080 });
const fit = ["cover", "contain"].includes(args.fit) ? args.fit : "auto";
const bg = String(args.bg ?? "#0d0d0d").replace("#", "0x");
const out = path.resolve(args.out ?? path.join(path.dirname(path.resolve(args._[0].split(":")[0])), "montage.mp4"));
ensureDir(path.dirname(out));

const cuts = args._.map((item, i) => {
  const at = item.lastIndexOf(":");
  const hasLength = at > 1 && /^\d+(\.\d+)?$/.test(item.slice(at + 1));
  let name = hasLength ? item.slice(0, at) : item;
  const from = /@(\d+(?:\.\d+)?)$/.exec(name);
  if (from) name = name.slice(0, from.index);
  const start = from ? Number(from[1]) : 0;
  const file = path.resolve(name);
  if (!fs.existsSync(file)) fail(`No file at ${file}`);
  const video = /\.(mp4|mov|webm|m4v)$/i.test(file);
  const last = i === args._.length - 1;
  const seconds = hasLength ? Number(item.slice(at + 1)) : video ? null : last ? hold : each;
  const [w, h] = execFileSync("ffprobe", ["-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height", "-of", "csv=p=0", file], { encoding: "utf8" }).trim().split(",").map(Number);
  // Close to the film's shape (within 12 percent): fill it. Otherwise cropping would lose the picture: show it whole.
  const shape = fit !== "auto" ? fit : Math.abs(Math.log((w / h) / (W / H))) < 0.12 ? "cover" : "contain";
  return { file, video, seconds, shape, start };
});

const inputs = cuts.flatMap(({ file, video, seconds, start }) => (video ? [...(start ? ["-ss", String(start)] : []), ...(seconds ? ["-t", String(seconds)] : []), "-i", file] : ["-loop", "1", "-framerate", "60", "-t", String(seconds), "-i", file]));
// Whole, a picture keeps a margin round it (8 percent of the film's height), as a frame on a board would.
const inset = Math.round(H * 0.08);
const frame = (shape) => shape === "cover"
  ? `scale=${W}:${H}:force_original_aspect_ratio=increase:flags=lanczos,crop=${W}:${H}`
  : `scale=${W - 2 * inset}:${H - 2 * inset}:force_original_aspect_ratio=decrease:flags=lanczos,pad=${W}:${H}:(ow-iw)/2:(oh-ih)/2:color=${bg}`;
const filter = [
  ...cuts.map((cut, i) => `[${i}:v]${frame(cut.shape)},setsar=1,fps=60,format=yuv420p[v${i}]`),
  `${cuts.map((_, i) => `[v${i}]`).join("")}concat=n=${cuts.length}:v=1:a=0[out]`,
].join(";");

execFileSync("ffmpeg", ["-v", "error", "-y", ...inputs, "-filter_complex", filter, "-map", "[out]", "-c:v", "libx264", "-preset", "slow", "-crf", "16", "-pix_fmt", "yuv420p", "-movflags", "+faststart", "-an", out], { stdio: "inherit" });
const seconds = Number(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", out], { encoding: "utf8" }));
console.log(`video  ${show(out)}  (${W}×${H}, ${cuts.length} cuts, ${seconds.toFixed(2)}s)`);
if (seconds > 4.5 && cuts.every((c) => !c.video)) console.log(`  ! ${seconds.toFixed(1)}s of stills: a montage reads best at 2 to 4 (8 to 12 cuts at 0.3 s). Drop the weakest frames.`);

console.log(`strip  ${show(strip(out))}  (12 frames, evenly spaced)`);

if (args.gif) {
  const gif = out.replace(/\.mp4$/i, ".gif");
  const width = Math.min(960, W);
  execFileSync("ffmpeg", ["-v", "error", "-y", "-i", out, "-filter_complex", `fps=24,scale=${width}:-2:flags=lanczos,split[a][b];[a]palettegen=stats_mode=diff[p];[b][p]paletteuse=dither=sierra2_4a:diff_mode=rectangle`, gif], { stdio: "inherit" });
  console.log(`gif    ${show(gif)}`);
}
