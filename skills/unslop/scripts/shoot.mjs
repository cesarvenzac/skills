#!/usr/bin/env node
// (Shared by the skills in this repository: edit it in shared/ at the root, then run node scripts/sync.mjs.)
// Shoots a set: every [data-shot] element of an HTML page saved as an image at `scale` times its
// CSS size, plus a contact sheet of them all at the size a feed shows them, for review, and every
// word on them in one file (_words.txt), to read the copy and the labels in one go. Warns about
// what spoils a still: a plate shown larger than its pixels, a font that fell back, text cut or
// overlapping, and labels that make work look generated (a line in capitals over a headline, a
// serial nobody needs, a year stamped: references/slop.md).
//
//   node shoot.mjs showcase/set.html [--out showcase/out] [--scale 2] [--only hero,detail]
//                  [--at 1.2] [--format png|jpeg] [--quality 92] [--dark] [--no-sheet]
//
// --only shoots some shots (the contact sheet still shows the whole series from out/); --at holds
// every animation at that many seconds instead of at rest; --no-sheet skips the contact sheet.

import fs from "node:fs";
import path from "node:path";
import { ensureDir, fail, holdStill, launch, parseArgs, readWords, serve, settle, show, usage } from "./lib.mjs";

const args = parseArgs(process.argv.slice(2), ["dark", "headed", "no-sheet"]);
const set = args._[0] && path.resolve(args._[0]);
if (!set) usage(import.meta.url);
if (!fs.existsSync(set)) fail(`No set at ${set}`);
const scale = Number(args.scale ?? 2);
const outDir = path.resolve(args.out ?? path.join(path.dirname(set), "out"));
const format = args.format === "jpeg" || args.format === "jpg" ? "jpeg" : "png";
const only = args.only ? new Set(String(args.only).split(",")) : null;
ensureDir(outDir);

const server = await serve(path.dirname(set));
const browser = await launch({ headed: !!args.headed });
try {
  const context = await browser.newContext({ viewport: { width: 2200, height: 1400 }, deviceScaleFactor: scale, colorScheme: args.dark ? "dark" : "light" });
  const page = await context.newPage();
  page.on("pageerror", (error) => console.error(`page error: ${error.message}`));
  page.on("requestfailed", (request) => console.error(`couldn't load ${request.url()}`));
  await page.goto(`${server.origin}/${path.basename(set)}`);
  await settle(page);
  await page.evaluate(() => document.body.classList.add("is-shooting"));

  await holdStill(page, args.at !== undefined ? Number(args.at) : null);

  const shots = await page.evaluate(() =>
    [...document.querySelectorAll("[data-shot]")].map((el, i) => ({
      id: el.dataset.shot || el.id || `shot-${i + 1}`,
      index: i,
      slot: !!el.querySelector(".slot:empty, [data-slot]:empty"), // waiting for footage: filmed, not shot
    })),
  );
  if (!shots.length) fail(`${path.basename(set)} has no [data-shot] elements`);

  const made = [];
  // Every shot's words, kept between runs so --only rewrites just its own.
  const wordsFile = path.join(outDir, "_words.json");
  let words = {};
  try {
    words = JSON.parse(fs.readFileSync(wordsFile, "utf8"));
  } catch {}
  for (const shot of shots) {
    if (only && !only.has(shot.id)) continue;
    if (shot.slot && !only) {
      console.log(`skip   ${shot.id}  (an empty .slot: it's made by film.mjs --into, its --poster is the still)`);
      continue;
    }
    const element = page.locator("[data-shot]").nth(shot.index);
    const report = await element.evaluate(inspect, scale);
    const read = await element.evaluate(readWords);
    words[shot.id] = read.blocks;
    report.warnings.push(...read.warnings);
    const file = path.join(outDir, `${shot.id}.${format === "jpeg" ? "jpg" : "png"}`);
    await element.screenshot({ path: file, type: format, ...(format === "jpeg" ? { quality: Number(args.quality ?? 92) } : {}), animations: "allow", scale: "device" });
    made.push({ ...shot, file, ...report });
    console.log(`shot   ${show(file)}  ${report.width * scale}×${report.height * scale}`);
    for (const warning of report.warnings) console.log(`  ! ${warning}`);
  }

  if (made.length) {
    fs.writeFileSync(wordsFile, JSON.stringify(words));
    const listing = shots
      .filter((shot) => words[shot.id]?.length)
      .map((shot) => [shot.id, ...wordLines(words[shot.id])].join("\n"))
      .join("\n\n");
    const file = path.join(outDir, "_words.txt");
    fs.writeFileSync(file, listing + "\n");
    console.log(`words  ${show(file)}  (every word in the series: ask of each line who needs it)`);
  }

  if (!args["no-sheet"] && made.length) {
    // The whole series in the set's order, whatever this run shot: each shot's latest still, and
    // for a slot, its film's poster (film.mjs --poster), so the clip sits beside the stills.
    const series = shots
      .map((shot) => {
        const still = [".png", ".jpg"].map((ext) => path.join(outDir, shot.id + ext)).find((f) => fs.existsSync(f));
        const poster = path.join(outDir, `${shot.id}.poster.png`);
        const file = shot.slot ? (fs.existsSync(poster) ? poster : null) : still;
        return file && { id: shot.slot ? `${shot.id} (film)` : shot.id, file };
      })
      .filter(Boolean);
    const sheet = path.join(outDir, "_sheet.png");
    await contactSheet(context, series, sheet);
    console.log(`sheet  ${show(sheet)}  (the whole series at feed size: look at this first)`);
  }
} finally {
  await browser.close();
  server.close();
}

// Runs in the page, on one shot: its size, and what would spoil it.
function inspect(shot, scale) {
  const warnings = [];
  const box = shot.getBoundingClientRect();
  for (const img of shot.querySelectorAll("img")) {
    const r = img.getBoundingClientRect();
    if (!img.naturalWidth) {
      warnings.push(`image didn't load: ${img.getAttribute("src")}`);
      continue;
    }
    // Shown at r.width CSS px, drawn at r.width × scale device px: the plate needs that many of its own.
    const need = r.width * scale;
    if (img.naturalWidth < need * 0.92 && r.width > 40) {
      warnings.push(`soft: ${img.getAttribute("src")} is ${img.naturalWidth}px wide, shown needing ${Math.round(need)}px. Grab it at a higher --scale or crop less.`);
    }
  }
  const families = new Set();
  for (const el of shot.querySelectorAll("*")) {
    if (![...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) continue;
    const first = getComputedStyle(el).fontFamily.split(",")[0].trim().replace(/^["']|["']$/g, "");
    if (first) families.add(first);
  }
  // A font that's missing draws as its fallback: the same widths as the generic family behind it.
  const generic = /^(serif|sans-serif|monospace|system-ui|ui-sans-serif|ui-serif|ui-monospace|cursive|fantasy|-apple-system|BlinkMacSystemFont)$/i;
  const ctx = document.createElement("canvas").getContext("2d");
  const width = (font) => ((ctx.font = font), ctx.measureText("mmmmmmmmmlli WQ@#0123456789").width);
  for (const family of families) {
    if (generic.test(family)) continue;
    const missing = ["monospace", "serif", "sans-serif"].every((fallback) => width(`40px "${family}", ${fallback}`) === width(`40px ${fallback}`));
    if (missing) warnings.push(`font "${family}" isn't available, so a fallback was drawn. Load it (@font-face or Google Fonts) or pick another.`);
  }
  if (box.width % 1 || box.height % 1) warnings.push(`size ${box.width}×${box.height} isn't whole pixels`);
  warnings.push(...layout(shot));
  return { width: Math.round(box.width), height: Math.round(box.height), warnings };

  // What a look would find: text cut by an edge or on top of other text, pictures cut by an edge
  // by only a little (bleed by 15% or more, or not at all), an <svg> fallen back to 150px tall.
  function layout(shot) {
    const found = [];
    const shotBox = shot.getBoundingClientRect();
    const meet = (a, b) => ({ left: Math.max(a.left, b.left), top: Math.max(a.top, b.top), right: Math.min(a.right, b.right), bottom: Math.min(a.bottom, b.bottom) });
    const visible = (el) => {
      const frame = el.parentElement?.closest(".safe, .tile, [data-shot]") ?? shot;
      return { frame, box: meet(frame.getBoundingClientRect(), shotBox) };
    };
    const label = (el) => {
      const img = el.matches("img") ? el : el.classList.contains("plate") ? el.querySelector("img, video") : null;
      if (img) return `${el.classList.contains("plate") ? "the plate " : ""}${(img.getAttribute("src") ?? "").split("/").pop().slice(0, 40) || "<img>"}`;
      const text = el.textContent.trim().replace(/\s+/g, " ");
      return text ? `"${text.length > 28 ? text.slice(0, 27) + "…" : text}"` : `<${el.tagName.toLowerCase()}${el.id ? `#${el.id}` : ""}>`;
    };
    const where = (frame) => (frame === shot ? "the picture" : frame.classList.contains("safe") ? "its tile's visible part" : "its tile");

    const texts = [...shot.querySelectorAll("*")].filter((el) => {
      if (![...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) return false;
      const style = getComputedStyle(el);
      return style.visibility !== "hidden" && style.display !== "none" && style.opacity !== "0" && el.getClientRects().length;
    });
    const boxes = texts.map((el) => {
      const range = document.createRange();
      range.selectNodeContents(el);
      return { el, r: range.getBoundingClientRect() };
    });
    for (const { el, r } of boxes) {
      if (!r.width || !r.height) continue;
      const { frame, box: v } = visible(el);
      const out = Math.max(v.left - r.left, r.right - v.right, v.top - r.top, r.bottom - v.bottom);
      if (out > 2) found.push(`text ${label(el)} is cut by the edge of ${where(frame)} (${Math.round(out)}px out)`);
    }
    for (let i = 0; i < boxes.length; i++) {
      for (let j = i + 1; j < boxes.length; j++) {
        const a = boxes[i];
        const b = boxes[j];
        if (a.el.contains(b.el) || b.el.contains(a.el)) continue;
        const o = meet(a.r, b.r);
        const area = Math.max(0, o.right - o.left) * Math.max(0, o.bottom - o.top);
        const smaller = Math.min(a.r.width * a.r.height, b.r.width * b.r.height);
        if (smaller && area / smaller > 0.15) found.push(`text ${label(a.el)} overlaps ${label(b.el)}`);
      }
    }
    for (const el of shot.querySelectorAll("img, video, canvas, svg, .plate")) {
      if (el.closest(".gen") || (el.tagName.toLowerCase() === "svg" && el.parentElement.closest("svg"))) continue;
      if (el.closest(".plate") && el.closest(".plate") !== el) continue; // the plate speaks for its picture
      const m = el.getBoundingClientRect();
      if (m.width < 24 || m.height < 24) continue;
      if (el.tagName.toLowerCase() === "svg" && Math.round(m.height) === 150 && !el.getAttribute("height") && !el.style.height && getComputedStyle(el).aspectRatio === "auto") {
        found.push(`${label(el)} is 150px tall, the browser's default: give the <svg> a height or an aspect-ratio`);
      }
      const { frame, box: v } = visible(el);
      const cut = { left: (v.left - m.left) / m.width, right: (m.right - v.right) / m.width, top: (v.top - m.top) / m.height, bottom: (m.bottom - v.bottom) / m.height };
      // Cut a little on three or four sides is a picture overscanned to fill its frame, on purpose.
      if (Object.values(cut).filter((share) => share > 0.005).length >= 3) continue;
      for (const [side, share] of Object.entries(cut)) {
        if (share > 0.005 && share < 0.12) found.push(`${label(el)} is cut by ${(share * 100).toFixed(1)}% at the ${side} of ${where(frame)}: run it off by 15% or more, or keep it inside`);
      }
    }
    return [...new Set(found)].slice(0, 12);
  }
}

/** A shot's words, one block a line (a blank line between a board's tiles), labels and tells marked. */
function wordLines(blocks) {
  return blocks.flatMap((b, i) => [
    ...(i && b.frame !== blocks[i - 1].frame ? [""] : []),
    `  ${(b.label ? "label" : `${b.size}px`).padStart(6)}  ${b.text}${b.kind ? `   ← ${b.kind}` : ""}`,
  ]);
}

/** Every shot side by side at the size a feed shows one (about 560px wide), on neutral grey. */
async function contactSheet(context, shots, file) {
  const page = await context.newPage();
  const tiles = shots
    .map((s) => {
      const data = fs.readFileSync(s.file).toString("base64");
      const type = s.file.endsWith(".jpg") ? "jpeg" : "png";
      return `<figure><img src="data:image/${type};base64,${data}"><figcaption>${s.id}</figcaption></figure>`;
    })
    .join("");
  await page.setViewportSize({ width: 1800, height: 900 });
  await page.setContent(`<!doctype html><style>
    body{margin:0;padding:32px;background:#e9e9e7;font:13px/1.4 system-ui,sans-serif;color:#555}
    main{display:flex;flex-wrap:wrap;gap:28px;align-items:flex-start}
    figure{margin:0} img{display:block;border-radius:10px;box-shadow:0 0 0 1px rgb(0 0 0/.06)} figcaption{margin-top:8px}
  </style><main>${tiles}</main>`);
  await page.waitForLoadState("load");
  // Landscape 560 wide; square and portrait 480 tall, as a feed shows them.
  await page.evaluate(async () => {
    for (const img of document.images) {
      await img.decode();
      const aspect = img.naturalWidth / img.naturalHeight;
      img.style.width = `${aspect > 1.05 ? 560 : Math.round(480 * aspect)}px`;
      img.nextElementSibling.textContent += ` · ${img.naturalWidth}×${img.naturalHeight}`;
    }
  });
  await page.screenshot({ path: file, fullPage: true, scale: "css" });
  await page.close();
}
