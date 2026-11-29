#!/usr/bin/env node
// Exports drawings from the set as files for the hand-over: each inline <svg> named by a selector
// saved as a standalone SVG (its <use> references inlined, its CSS colours baked into attributes, so
// it looks the same anywhere), and with --png, as PNGs at the sizes given (favicons, app icons).
//
//   node export.mjs brand/set.html "#mark=brand/mark.svg" "#mark-dark=brand/mark-dark.svg" \
//        "#atom=brand/atom.svg" [--png 16,32,180,512] [--padding 0.12]
//
// A selector that names an element other than an <svg> exports the first <svg> inside it. --padding
// adds room round the drawing in the PNGs (a share of its size; app icons usually want some).
// Small sizes are drawn from the vector: check the 16 px one, and draw a snapped version if it blurs.

import fs from "node:fs";
import path from "node:path";
import { ensureDir, fail, launch, parseArgs, serve, settle, show, usage } from "./lib.mjs";

const args = parseArgs(process.argv.slice(2));
const [setArg, ...pairs] = args._;
if (!setArg || !pairs.length) usage(import.meta.url);
const set = path.resolve(setArg);
if (!fs.existsSync(set)) fail(`No set at ${set}`);
const sizes = args.png ? String(args.png).split(",").map(Number).filter((n) => n > 0) : [];
const padding = Number(args.padding ?? 0);

const server = await serve(path.dirname(set));
const browser = await launch();
try {
  const page = await browser.newPage({ viewport: { width: 2200, height: 1400 } });
  await page.goto(`${server.origin}/${path.basename(set)}`);
  await settle(page);
  for (const pair of pairs) {
    const at = pair.lastIndexOf("=");
    if (at < 1) fail(`Each export is selector=path, like "#mark=brand/mark.svg": got "${pair}"`);
    const selector = pair.slice(0, at);
    const out = path.resolve(pair.slice(at + 1));
    const svg = await page.evaluate(serialize, selector).catch((error) => fail(`${selector}: ${error.message}`));
    ensureDir(path.dirname(out));
    fs.writeFileSync(out, svg.markup);
    console.log(`svg    ${show(out)}  (${svg.width}×${svg.height})`);
    for (const size of sizes) {
      const png = out.replace(/\.svg$/i, "") + `-${size}.png`;
      const tall = Math.round((size * svg.height) / svg.width);
      const shot = await browser.newPage({ viewport: { width: size, height: tall }, deviceScaleFactor: 1 });
      const inner = 1 - 2 * padding;
      await shot.setContent(`<body style="margin:0;display:grid;place-items:center;width:${size}px;height:${tall}px"><img style="width:${size * inner}px;height:${tall * inner}px" src="data:image/svg+xml;base64,${Buffer.from(svg.markup).toString("base64")}"></body>`);
      await shot.evaluate(() => document.images[0].decode());
      await shot.screenshot({ path: png, omitBackground: true, clip: { x: 0, y: 0, width: size, height: tall } });
      await shot.close();
      console.log(`png    ${show(png)}  (${size}×${tall})`);
    }
  }
} finally {
  await browser.close();
  server.close();
}

// Runs in the page: the <svg> as a file would hold it.
function serialize(selector) {
  const found = document.querySelector(selector);
  if (!found) throw new Error("matches nothing in the set");
  const el = found.tagName.toLowerCase() === "svg" ? found : found.querySelector("svg");
  if (!el) throw new Error("is not an <svg> and has none inside");
  const NS = "http://www.w3.org/2000/svg";
  const clone = el.cloneNode(true);

  // Computed colours and strokes into attributes, walking the original and the copy together, so
  // nothing depends on the set's CSS (classes, custom properties, currentColor).
  const PROPS = ["fill", "stroke", "stroke-width", "stroke-linecap", "stroke-linejoin", "opacity", "fill-opacity", "stroke-opacity", "fill-rule"];
  const walk = (a, b) => {
    if (a.nodeType !== 1) return;
    const style = getComputedStyle(a);
    if (a !== el) {
      for (const prop of PROPS) {
        const value = style.getPropertyValue(prop);
        if (value && !(prop === "opacity" && value === "1")) b.setAttribute(prop, value);
      }
    }
    b.removeAttribute("class");
    b.removeAttribute("style");
    [...a.children].forEach((child, i) => walk(child, b.children[i]));
  };
  walk(el, clone);

  // <use> references inlined: a symbol becomes a nested <svg> with its viewBox, anything else a group.
  for (const use of [...clone.querySelectorAll("use")]) {
    const id = (use.getAttribute("href") ?? use.getAttribute("xlink:href") ?? "").replace(/^#/, "");
    const source = document.getElementById(id);
    if (!source) continue;
    const isSymbol = source.tagName.toLowerCase() === "symbol";
    const box = document.createElementNS(NS, isSymbol ? "svg" : "g");
    if (isSymbol && source.getAttribute("viewBox")) box.setAttribute("viewBox", source.getAttribute("viewBox"));
    for (const attr of ["x", "y", "width", "height"]) if (use.getAttribute(attr)) box.setAttribute(attr, use.getAttribute(attr));
    if (!isSymbol && (use.getAttribute("x") || use.getAttribute("y"))) box.setAttribute("transform", `translate(${use.getAttribute("x") ?? 0} ${use.getAttribute("y") ?? 0})`);
    for (const prop of PROPS) if (use.getAttribute(prop)) box.setAttribute(prop, use.getAttribute(prop));
    for (const child of source.children) box.append(child.cloneNode(true));
    use.replaceWith(box);
  }
  const color = getComputedStyle(el).color;
  clone.innerHTML = clone.innerHTML.replaceAll("currentColor", color);

  const rect = el.getBoundingClientRect();
  if (!clone.getAttribute("viewBox")) clone.setAttribute("viewBox", `0 0 ${rect.width} ${rect.height}`);
  const [, , vw, vh] = clone.getAttribute("viewBox").split(/[\s,]+/).map(Number);
  clone.setAttribute("xmlns", NS);
  clone.setAttribute("width", String(Math.round(rect.width || vw)));
  clone.setAttribute("height", String(Math.round(rect.height || vh)));
  for (const attr of ["preserveAspectRatio"]) if (attr === "preserveAspectRatio" && clone.getAttribute(attr) === "none") clone.removeAttribute(attr);
  return { markup: `<?xml version="1.0" encoding="UTF-8"?>\n${clone.outerHTML}\n`, width: Math.round(rect.width || vw), height: Math.round(rect.height || vh) };
}
