// (Shared by the skills in this repository: edit it in shared/ at the root, then run node scripts/sync.mjs.)
// Shared by grab, shoot and film: finding Playwright, serving a folder, launching a browser that can film.

import { execSync } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import { createRequire } from "node:module";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";

/** Flags as `--name value` or `--flag`, the rest as positionals. Numbers stay strings; callers convert. */
export function parseArgs(argv, booleans = []) {
  const args = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (!arg.startsWith("--")) {
      args._.push(arg);
      continue;
    }
    const [key, inline] = arg.slice(2).split(/=(.*)/s);
    if (inline !== undefined) args[key] = inline;
    else if (booleans.includes(key)) args[key] = true;
    else args[key] = argv[++i];
  }
  return args;
}

export function fail(message) {
  console.error(`\n${message}\n`);
  process.exit(1);
}

/** A script's own header comment, every option in it, as its usage: the comment is the documentation. */
export function usage(scriptUrl) {
  const lines = fs.readFileSync(new URL(scriptUrl), "utf8").split("\n");
  const head = [];
  for (const line of lines.slice(1)) {
    if (!line.startsWith("//")) break;
    if (line.includes("shared/ at the root")) continue;
    head.push(line.replace(/^\/\/ ?/, ""));
  }
  fail(head.join("\n").trim());
}

/** Playwright from the project, from beside this script, or installed globally, in that order. */
export function loadPlaywright() {
  const bases = [path.join(process.cwd(), "noop.js"), import.meta.url];
  try {
    bases.push(path.join(execSync("npm root -g", { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim(), "noop.js"));
  } catch {}
  for (const base of bases) {
    try {
      return createRequire(base)("playwright");
    } catch {}
  }
  fail("Playwright isn't installed. In the project (or globally):\n  npm i -D playwright && npx playwright install chromium");
}

/**
 * A browser that renders like desktop Chrome and can film: new headless ("chromium" channel), which
 * shares a tab (getDisplayMedia) and encodes H.264, where the old headless shell can do neither.
 * `--auto-accept-this-tab-capture` answers Chrome's "share this tab?" prompt.
 */
export async function launch({ headed = false, scale = 0 } = {}) {
  const { chromium } = loadPlaywright();
  const args = ["--auto-accept-this-tab-capture", "--autoplay-policy=no-user-gesture-required", "--hide-scrollbars", "--force-color-profile=srgb"];
  // A tab is captured at the window's real pixels, and an emulated deviceScaleFactor doesn't change
  // those: forcing it does, so the page keeps its layout and is filmed `scale` times sharper.
  if (scale > 1) args.push(`--force-device-scale-factor=${scale}`);
  const errors = [];
  for (const channel of ["chromium", "chrome", undefined]) {
    try {
      return await chromium.launch({ headless: !headed, channel, args });
    } catch (error) {
      errors.push(`${channel ?? "default"}: ${String(error.message).split("\n")[0]}`);
    }
  }
  fail(`Couldn't launch Chromium:\n  ${errors.join("\n  ")}\nInstall it with: npx playwright install chromium`);
}

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".gif": "image/gif",
  ".mp4": "video/mp4",
  ".webm": "video/webm",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".ttf": "font/ttf",
  ".otf": "font/otf",
};

export const contentType = (file) => TYPES[path.extname(file).toLowerCase()] ?? "application/octet-stream";

/** Serves `root` on localhost, plus each `mounts` prefix ("/__closeup/") from its own folder. */
export async function serve(root, mounts = {}) {
  const server = http.createServer((req, res) => {
    const pathname = decodeURIComponent(new URL(req.url, "http://localhost").pathname);
    let file = null;
    for (const [prefix, dir] of Object.entries(mounts)) {
      if (pathname.startsWith(prefix)) file = path.join(dir, pathname.slice(prefix.length));
    }
    file ??= path.join(root, pathname);
    if (file.endsWith(path.sep)) file = path.join(file, "index.html");
    fs.readFile(file, (error, data) => {
      if (error) {
        res.writeHead(404);
        res.end();
        return;
      }
      res.writeHead(200, { "content-type": contentType(file), "cache-control": "no-store" });
      res.end(data);
    });
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  return { origin: `http://127.0.0.1:${server.address().port}`, close: () => server.close() };
}

/** Waits for a set to be ready to shoot: fonts, images, videos, and the page's own `window.setReady` if it has one. */
export async function settle(page, { timeout = 30000 } = {}) {
  await page.waitForLoadState("load");
  await page.evaluate(async (timeout) => {
    const deadline = new Promise((resolve) => setTimeout(resolve, timeout));
    const once = (target, ...events) => new Promise((resolve) => events.forEach((name) => target.addEventListener(name, resolve, { once: true })));
    const images = [...document.images].map((img) => (img.complete ? null : once(img, "load", "error")));
    const videos = [...document.querySelectorAll("video")].map((v) => (v.readyState >= 2 ? null : once(v, "loadeddata", "error")));
    await Promise.race([Promise.all([document.fonts.ready, ...images, ...videos, window.setReady].filter(Boolean)), deadline]);
    await Promise.all([...document.images].map((img) => img.decode?.().catch(() => {})));
  }, timeout);
}

/**
 * Asks a site for its dark theme: the media query (set on the context), plus the stored choice and
 * the class most theme switchers use, set before the page's own scripts read them.
 */
export async function preferDark(context) {
  await context.addInitScript(() => {
    for (const key of ["theme", "color-theme", "colorScheme", "vite-ui-theme", "nuxt-color-mode"]) {
      try {
        localStorage.setItem(key, "dark");
      } catch {}
    }
    const mark = () => {
      const root = document.documentElement;
      root.classList.add("dark");
      root.classList.remove("light");
      root.dataset.theme = "dark";
      root.style.colorScheme = "dark";
    };
    if (document.documentElement) mark();
    document.addEventListener("DOMContentLoaded", mark);
  });
}

/**
 * Holds every animation and video still, so the same set always gives the same picture: entrances
 * finished and loops at their start, or everything at `at` seconds in.
 */
export async function holdStill(page, at = null) {
  await page.evaluate((at) => {
    for (const a of document.getAnimations()) {
      const end = a.effect?.getComputedTiming().endTime;
      a.pause();
      if (at !== null) a.currentTime = at * 1000;
      else if (Number.isFinite(end)) a.finish();
      else a.currentTime = 0;
    }
    for (const v of document.querySelectorAll("video")) {
      v.pause();
      v.currentTime = at ?? 0;
    }
  }, at);
  await page.waitForTimeout(250);
}

/**
 * Puts a live page in the state worth showing, after it loads and before it's grabbed or filmed.
 * Shared by grab.mjs and film.mjs; every flag optional, applied in this order:
 *   --hide "css,css"         hides elements (banners, nags, debug bars)
 *   --css "rules"            adds style rules
 *   --files "css=path,…"     loads files into file inputs (a tool that works on what you drop in)
 *   --prepare steps.mjs      runs `export default async ({ page, context }) => {…}`: log in, click
 *                            through, fill forms, seed data; anything Playwright can do
 *   --ready "css"            waits for an element to show (a result, a loaded list)
 *   --wait 800               waits this many milliseconds more (entrance animations)
 */
export async function prepare(page, args, { defaultWait = 0 } = {}) {
  if (args.hide) await page.addStyleTag({ content: `${args.hide}{display:none!important}` }).catch(() => {});
  if (args.css) await page.addStyleTag({ content: String(args.css) });
  if (args.files) {
    for (const pair of String(args.files).split(",")) {
      const at = pair.lastIndexOf("=");
      if (at < 1) fail(`--files takes css=path pairs, like "input[type=file]=clip.mp4": got "${pair}"`);
      const file = path.resolve(pair.slice(at + 1));
      if (!fs.existsSync(file)) fail(`--files: no file at ${file}`);
      await page.setInputFiles(pair.slice(0, at), file);
    }
  }
  if (args.prepare) {
    const file = path.resolve(args.prepare);
    if (!fs.existsSync(file)) fail(`--prepare: no script at ${file}`);
    const steps = (await import(pathToFileURL(file).href)).default;
    if (typeof steps !== "function") fail(`--prepare: ${args.prepare} must \`export default async ({ page, context }) => {…}\``);
    await steps({ page, context: page.context() });
  }
  if (args.ready) await page.locator(String(args.ready)).first().waitFor({ state: "visible", timeout: 60000 });
  const wait = Number(args.wait ?? defaultWait);
  if (wait > 0) await page.waitForTimeout(wait);
}

/** A file's path for a message: relative inside the working folder, absolute outside it. */
export function show(file) {
  const rel = path.relative(process.cwd(), file);
  return rel.startsWith("..") ? file : rel;
}

/**
 * Twelve frames of a film, evenly spaced, on one sheet: how a film is reviewed at a glance. Every
 * frame should be a good still on its own; dead holds, clutter and drift show at once.
 */
export function strip(film) {
  const sheet = film.replace(/\.mp4$/i, "") + ".strip.png";
  const seconds = Number(execSync(`ffprobe -v error -show_entries format=duration -of csv=p=0 "${film}"`, { encoding: "utf8" }));
  execSync(`ffmpeg -v error -y -i "${film}" -vf "fps=${12 / seconds},scale=480:-2:flags=lanczos,tile=4x3:padding=6:color=0x3a3a3a" -frames:v 1 "${sheet}"`);
  return sheet;
}

export const ensureDir = (dir) => fs.mkdirSync(dir, { recursive: true });

/** Where a downloaded copy of a package is kept between runs. */
export const cacheDir = () => path.join(process.env.XDG_CACHE_HOME || path.join(os.homedir(), ".cache"), "showcase");

export function hasFfmpeg() {
  try {
    execSync("ffmpeg -version", { stdio: "ignore" });
    return true;
  } catch {
    return false;
  }
}

/** `WxH` → { width, height }. */
export function parseSize(value, fallback) {
  if (!value) return fallback;
  const match = /^(\d+)\s*[x×]\s*(\d+)$/i.exec(String(value).trim());
  if (!match) fail(`A size is written WIDTHxHEIGHT, like 1440x900: got "${value}"`);
  return { width: +match[1], height: +match[2] };
}

/**
 * Runs in the page (pass it to evaluate) on a shot or a whole page: every block of text on it in
 * reading order, with its size, and the label tells that make work look generated (slop.md §1): a
 * small line in capitals set over a headline, a code or serial, a year stamped, tags strung together
 * with dots. Returns { blocks: [{ text, size, label, kind, frame }], warnings }.
 */
export function readWords(root) {
  const rootBox = root.getBoundingClientRect();
  const found = new Map();
  const tiles = [...root.querySelectorAll(".tile")]; // on a board, words are read tile by tile
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    if (!node.textContent.trim()) continue;
    const parent = node.parentElement;
    if (!parent || parent.closest("script, style, noscript, template, title")) continue;
    const style = getComputedStyle(parent);
    if (style.visibility === "hidden" || style.opacity === "0" || !parent.getClientRects().length) continue;
    // A block of text: the nearest box that isn't inline (an SVG's text is its own).
    let block = parent.closest("svg") ? parent.closest("text") ?? parent : parent;
    while (block !== root && !block.closest("svg") && getComputedStyle(block).display.startsWith("inline") && block.parentElement) block = block.parentElement;
    const range = document.createRange();
    range.selectNodeContents(node);
    const r = range.getBoundingClientRect();
    if (!r.width || !r.height) continue;
    if (r.right < rootBox.left || r.left > rootBox.right || r.bottom < rootBox.top || r.top > rootBox.bottom) continue;
    const entry = found.get(block) ?? { parts: [], size: 0, caps: true, box: null, frame: tiles.indexOf(block.closest(".tile")) };
    const upper = style.textTransform === "uppercase";
    entry.parts.push(upper ? node.textContent.toUpperCase() : node.textContent);
    entry.size = Math.max(entry.size, parseFloat(style.fontSize) || 0);
    if (!upper && node.textContent !== node.textContent.toUpperCase()) entry.caps = false;
    entry.box = entry.box ? { left: Math.min(entry.box.left, r.left), top: Math.min(entry.box.top, r.top), right: Math.max(entry.box.right, r.right), bottom: Math.max(entry.box.bottom, r.bottom) } : { left: r.left, top: r.top, right: r.right, bottom: r.bottom };
    found.set(block, entry);
  }

  // A label: a short line in small capitals. Small against the frame, not against its neighbours.
  const small = Math.max(16, 0.025 * Math.min(rootBox.width, rootBox.height, 1440));
  const blocks = [...found.values()]
    .map((b) => ({ text: b.parts.join("").replace(/\s+/g, " ").trim(), size: Math.round(b.size), box: b.box, caps: b.caps, frame: b.frame }))
    .filter((b) => b.text)
    .map((b) => ({ ...b, label: b.caps && /\p{L}.*\p{L}/u.test(b.text) && b.size <= small && b.text.length <= 60 }))
    .sort((a, b) => a.frame - b.frame || a.box.top - b.box.top || a.box.left - b.box.left);

  const warnings = [];
  const quote = (text) => `"${text.length > 34 ? text.slice(0, 33) + "…" : text}"`;
  for (const b of blocks.filter((b) => b.label)) {
    const over = blocks.find((h) => {
      // Over a number, a label is its name ("BEFORE" over 412 MB): that one a reader needs.
      if (h === b || h.label || h.size < 2 * b.size || /^[-+−$€£]?[\d\s.,:%×]+\s*\p{L}{0,5}$/u.test(h.text)) return false;
      const gap = h.box.top - b.box.bottom;
      if (gap < -0.1 * h.size || gap > 1.6 * h.size) return false;
      const left = Math.abs(b.box.left - h.box.left) <= 0.6 * h.size;
      const centred = Math.abs((b.box.left + b.box.right) / 2 - (h.box.left + h.box.right) / 2) <= 0.3 * h.size;
      return left || centred;
    });
    const code = /(?<![#\w])(?=[A-Z0-9]*\d)(?=[A-Z0-9]*[A-Z])[A-Z0-9]{4,}\b|\b(?:INV|NO|N°|REF|ID|FIG|FIGURE|SN|LOT|BATCH)\.?\s?#?\d|[·.•]{4,}/;
    const year = /\b(?:19|20)\d\d\b/;
    const strung = (b.text.match(/\s[·•|/—–]\s/g) ?? []).length >= 2;
    b.kind = over ? "eyebrow" : code.test(b.text) ? "a code" : year.test(b.text) ? "a year" : strung ? "tags strung" : null;
    const say = {
      eyebrow: () => `eyebrow: ${quote(b.text)} over ${quote(over.text)}. Cut it; if it says something a reader needs, say it in the line, the lede or the button`,
      "a code": () => `${quote(b.text)} reads like a code, serial or reference number. Real and needed? Otherwise it's decoration: cut it`,
      "a year": () => `${quote(b.text)} stamps a year. Keep a date only when it's the news (an event, a release)`,
      "tags strung": () => `${quote(b.text)} strings tags together. One fact a viewer needs, or nothing`,
    };
    if (b.kind) warnings.push(`${say[b.kind]()} (slop.md §1)`);
  }
  return { blocks: blocks.map(({ text, size, label, kind, frame }) => ({ text, size, label, kind, frame })), warnings: warnings.slice(0, 10) };
}
