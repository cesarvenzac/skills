#!/usr/bin/env node
// Before and after, side by side: the pictures with the same name in two folders, before on the
// left. Each pair is saved as <out>/<name>.png, and all of them together as <out>/_compare.png.
//
//   node compare.mjs unslop/before unslop/after [--out unslop/compare] [--width 1600]
//
// --width is each pair's width in CSS pixels (saved at 2×). Contact sheets and other files that
// start with _ are left out.

import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { ensureDir, fail, launch, parseArgs, show, usage } from "./lib.mjs";

const args = parseArgs(process.argv.slice(2));
const [beforeDir, afterDir] = args._.map((dir) => path.resolve(dir));
if (!beforeDir || !afterDir) usage(import.meta.url);
for (const dir of [beforeDir, afterDir]) if (!fs.existsSync(dir)) fail(`No folder at ${dir}`);
const out = path.resolve(args.out ?? path.join(path.dirname(afterDir), "compare"));
const width = Number(args.width ?? 1600);
ensureDir(out);

const pictures = (dir) => fs.readdirSync(dir).filter((f) => /\.(png|jpe?g|webp)$/i.test(f) && !f.startsWith("_"));
const after = new Set(pictures(afterDir));
const pairs = pictures(beforeDir).filter((f) => after.has(f));
if (!pairs.length) fail(`No picture in ${show(beforeDir)} has the same name as one in ${show(afterDir)}`);

const html = path.join(out, ".compare.html");
const browser = await launch();
try {
  const page = await (await browser.newContext({ viewport: { width, height: 900 }, deviceScaleFactor: 2 })).newPage();
  const render = async (names, file, w) => {
    await page.setViewportSize({ width: w, height: 100 }); // fullPage then grows to the content
    const src = (dir, name) => pathToFileURL(path.join(dir, name)).href;
    fs.writeFileSync(
      html,
      `<!doctype html><meta charset="utf-8"><style>
        body{margin:0;padding:24px;background:#e9e9e7;font:13px/1.4 system-ui,sans-serif;color:#555}
        .pair{display:grid;grid-template-columns:1fr 1fr;gap:24px;align-items:start}
        .pair + .pair{margin-top:40px}
        figure{margin:0} img{display:block;width:100%;border-radius:8px;box-shadow:0 0 0 1px rgb(0 0 0/.06)} figcaption{margin-top:8px}
      </style>${names
        .map((name) => `<div class="pair"><figure><img src="${src(beforeDir, name)}"><figcaption>${name}, before</figcaption></figure><figure><img src="${src(afterDir, name)}"><figcaption>after</figcaption></figure></div>`)
        .join("")}`,
    );
    await page.goto(pathToFileURL(html).href);
    await page.evaluate(() => Promise.all([...document.images].map((img) => img.decode())));
    await page.screenshot({ path: file, fullPage: true });
  };
  for (const name of pairs) {
    const file = path.join(out, name.replace(/\.\w+$/, ".png"));
    await render([name], file, width);
    console.log(`pair   ${show(file)}`);
  }
  if (pairs.length > 1) {
    const sheet = path.join(out, "_compare.png");
    await render(pairs, sheet, 1200);
    console.log(`sheet  ${show(sheet)}  (every pair, before on the left)`);
  }
} finally {
  fs.rmSync(html, { force: true });
  await browser.close();
}
