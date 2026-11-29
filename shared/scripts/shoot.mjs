#!/usr/bin/env node
// (Shared by the skills in this repository: edit it in shared/ at the root, then run node scripts/sync.mjs.)
// Shoots a set: every [data-shot] element of an HTML page saved as an image at `scale` times its
// CSS size, plus a contact sheet of them all at the size a feed shows them, for review. Warns
// about what spoils a still: a plate shown larger than its pixels, a font that fell back.
//
//   node shoot.mjs showcase/set.html [--out showcase/out] [--scale 2] [--only hero,detail]
//                  [--at 1.2] [--format png|jpeg] [--quality 92] [--dark] [--no-sheet]
//
// --only shoots some shots (the contact sheet still shows the whole series from out/); --at holds
// every animation at that many seconds instead of at rest; --no-sheet skips the contact sheet.

import fs from "node:fs";
import path from "node:path";
import { ensureDir, fail, holdStill, launch, parseArgs, serve, settle, show, usage } from "./lib.mjs";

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
  for (const shot of shots) {
    if (only && !only.has(shot.id)) continue;
    if (shot.slot && !only) {
      console.log(`skip   ${shot.id}  (an empty .slot: it's made by film.mjs --into, its --poster is the still)`);
      continue;
    }
    const element = page.locator("[data-shot]").nth(shot.index);
    const report = await element.evaluate(inspect, scale);
    const file = path.join(outDir, `${shot.id}.${format === "jpeg" ? "jpg" : "png"}`);
    await element.screenshot({ path: file, type: format, ...(format === "jpeg" ? { quality: Number(args.quality ?? 92) } : {}), animations: "allow", scale: "device" });
    made.push({ ...shot, file, ...report });
    console.log(`shot   ${show(file)}  ${report.width * scale}×${report.height * scale}`);
    for (const warning of report.warnings) console.log(`  ! ${warning}`);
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
  return { width: Math.round(box.width), height: Math.round(box.height), warnings };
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
