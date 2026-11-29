#!/usr/bin/env node
// (Shared by the skills in this repository: edit it in shared/ at the root, then run node scripts/sync.mjs.)
// Cuts stills and clips into one film of hard cuts: a system's frames going by, a few tenths of a
// second each, the way an identity or a launch is shown in motion. Pictures are fitted to one size
// (cover: filled and cropped; contain: whole, on --bg), clips are cut to their own length or one
// given after a colon. Loops back to the first frame if the last cut is the same length as the rest.
//
//   node montage.mjs out/launch.png out/web.png out/poster.png out/walk.mp4:2.5 out/end.png \
//        [--each 0.3] [--size 3840x2160] [--fit cover|contain] [--bg #0d0d0d] [--hold 0.8]
//        [--out out/montage.mp4] [--gif]

import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { ensureDir, fail, hasFfmpeg, parseArgs, parseSize } from "./lib.mjs";

const args = parseArgs(process.argv.slice(2), ["gif"]);
if (!args._.length) fail("Usage: node montage.mjs a.png b.png clip.mp4[:seconds] … [--each 0.3] [--size 3840x2160] [--fit cover|contain] [--bg #0d0d0d] [--hold 0.8] [--out out/montage.mp4]");
if (!hasFfmpeg()) fail("montage.mjs needs ffmpeg: brew install ffmpeg, or apt install ffmpeg");

const each = Number(args.each ?? 0.3);
const hold = Number(args.hold ?? each);
const { width: W, height: H } = parseSize(args.size, { width: 3840, height: 2160 });
const fit = args.fit === "contain" ? "contain" : "cover";
const bg = String(args.bg ?? "#0d0d0d").replace("#", "0x");
const out = path.resolve(args.out ?? path.join(path.dirname(path.resolve(args._[0].split(":")[0])), "montage.mp4"));
ensureDir(path.dirname(out));

const cuts = args._.map((item, i) => {
  const at = item.lastIndexOf(":");
  const hasLength = at > 1 && /^\d+(\.\d+)?$/.test(item.slice(at + 1));
  const file = path.resolve(hasLength ? item.slice(0, at) : item);
  if (!fs.existsSync(file)) fail(`No file at ${file}`);
  const video = /\.(mp4|mov|webm|m4v)$/i.test(file);
  const last = i === args._.length - 1;
  const seconds = hasLength ? Number(item.slice(at + 1)) : video ? null : last ? hold : each;
  return { file, video, seconds };
});

const inputs = cuts.flatMap(({ file, video, seconds }) => (video ? [...(seconds ? ["-t", String(seconds)] : []), "-i", file] : ["-loop", "1", "-framerate", "60", "-t", String(seconds), "-i", file]));
const frame = fit === "cover"
  ? `scale=${W}:${H}:force_original_aspect_ratio=increase:flags=lanczos,crop=${W}:${H}`
  : `scale=${W}:${H}:force_original_aspect_ratio=decrease:flags=lanczos,pad=${W}:${H}:(ow-iw)/2:(oh-ih)/2:color=${bg}`;
const filter = [
  ...cuts.map((_, i) => `[${i}:v]${frame},setsar=1,fps=60,format=yuv420p[v${i}]`),
  `${cuts.map((_, i) => `[v${i}]`).join("")}concat=n=${cuts.length}:v=1:a=0[out]`,
].join(";");

execFileSync("ffmpeg", ["-v", "error", "-y", ...inputs, "-filter_complex", filter, "-map", "[out]", "-c:v", "libx264", "-preset", "slow", "-crf", "16", "-pix_fmt", "yuv420p", "-movflags", "+faststart", "-an", out], { stdio: "inherit" });
const seconds = Number(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", out], { encoding: "utf8" }));
console.log(`video  ${path.relative(process.cwd(), out)}  (${W}×${H}, ${cuts.length} cuts, ${seconds.toFixed(2)}s)`);

if (args.gif) {
  const gif = out.replace(/\.mp4$/i, ".gif");
  const width = Math.min(960, W);
  execFileSync("ffmpeg", ["-v", "error", "-y", "-i", out, "-filter_complex", `fps=24,scale=${width}:-2:flags=lanczos,split[a][b];[a]palettegen=stats_mode=diff[p];[b][p]paletteuse=dither=sierra2_4a:diff_mode=rectangle`, gif], { stdio: "inherit" });
  console.log(`gif    ${path.relative(process.cwd(), gif)}`);
}
