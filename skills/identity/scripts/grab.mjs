#!/usr/bin/env node
// (Shared by the skills in this repository: edit it in shared/ at the root, then run node scripts/sync.mjs.)
// Grabs a plate: a sharp screenshot of a page (or one element of it) to lay into a set, and,
// with --brand, what the page says about its brand (colours, fonts, logo, copy).
//
//   node grab.mjs <url-or-file> [--out plates/home.png] [--viewport 1440x900] [--scale 2]
//                 [--selector ".hero"] [--clip x,y,w,h] [--full] [--dark] [--wait 800]
//                 [--hide ".banner,.chat"] [--opaque] [--isolate] [--at 1.2 | --live] [--brand]
//                 [--css "rules"] [--files "css=path"] [--prepare steps.mjs] [--ready "css"] [--words]
//
// The last four put the product in a state worth showing first (see prepare() in lib.mjs).
//
// An element (--selector) comes out on transparency: round its own corners, and through it where
// it has no background of its own, the page doesn't show; its containers' borders and shadows are
// left out too. --opaque keeps the page behind it. --isolate takes off the transforms that scale,
// turn or clip it (an app drawn at 0.8 inside an artboard), so it's grabbed at its own size.
//
// --words writes every word on the page (or the element) to <out>.words.txt, labels marked, and
// warns about the labels that make work look generated (references/slop.md).
//
// Animations are held still before the picture: entrances finished, loops at their start, or
// everything at --at seconds. --live leaves them running (and --wait is then the only control).

import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { ensureDir, fail, holdStill, launch, parseArgs, parseSize, preferDark, prepare, readWords, settle, show, usage } from "./lib.mjs";

const args = parseArgs(process.argv.slice(2), ["full", "dark", "brand", "headed", "keep-banners", "opaque", "isolate", "live", "words"]);
const target = args._[0];
if (!target) usage(import.meta.url);

const url = /^[a-z]+:\/\//i.test(target) ? target : pathToFileURL(path.resolve(target)).href;
const viewport = parseSize(args.viewport, { width: 1440, height: 900 });
const scale = Number(args.scale ?? 2);
const out = path.resolve(args.out ?? `plates/${slug(url)}.png`);
ensureDir(path.dirname(out));

// Things that sit over a page and spoil a plate: cookie banners, chat launchers, consent dialogs.
const BANNERS = [
  "#onetrust-banner-sdk", "#onetrust-consent-sdk", "#CybotCookiebotDialog", ".cc-window", ".cky-consent-container",
  "#usercentrics-root", ".fc-consent-root", "#axeptio_overlay", "#tarteaucitronRoot", "#didomi-host",
  ".intercom-lightweight-app", "#intercom-container", "#hubspot-messages-iframe-container", ".crisp-client", "#drift-widget-container",
  "[class*='cookie-banner' i]", "[id*='cookie-banner' i]", "[class*='CookieBanner']", "[aria-label*='cookie' i][role='dialog']",
];

const browser = await launch({ headed: !!args.headed });
// bypassCSP: a --prepare script can fetch and inject what it needs, whatever the site's policy.
const context = await browser.newContext({ viewport, deviceScaleFactor: scale, colorScheme: args.dark ? "dark" : "light", reducedMotion: "no-preference", bypassCSP: true });
if (args.dark) await preferDark(context);
const page = await context.newPage();
try {
  await page.goto(url, { waitUntil: "networkidle", timeout: 60000 }).catch(() => page.waitForLoadState("load"));
  const hide = [...(args["keep-banners"] ? [] : BANNERS), ...(args.hide ? String(args.hide).split(",") : [])];
  await prepare(page, { ...args, hide: hide.join(","), wait: 0 });
  await page.evaluate(() => document.activeElement?.blur?.()); // no focus ring left from setting it up
  if (args.full) await scrollThrough(page); // wakes lazy images and scroll-triggered reveals
  // Scrolled to what's grabbed before waiting, so whatever plays as it comes into view has played.
  if (args.selector) {
    const element = page.locator(args.selector).first();
    if (!(await element.count())) fail(`Nothing on ${url} matches ${args.selector}`);
    await element.evaluate((el) => el.scrollIntoView({ block: "center" }));
  } else if (args.clip) {
    const y = Number(String(args.clip).split(",")[1]);
    if (Number.isFinite(y)) await page.evaluate((y) => scrollTo(0, Math.max(0, y - innerHeight * 0.2)), y);
  }
  await settle(page);
  await page.waitForTimeout(Number(args.wait ?? 800)); // entrance animations
  if (!args.live) await holdStill(page, args.at !== undefined ? Number(args.at) : null);

  if (args.selector) {
    const element = page.locator(args.selector).first();
    const cutout = !args.opaque;
    await element.evaluate(
      (el, { cutout, isolate }) => {
        const set = (node, prop, value) => node.style.setProperty(prop, value, "important");
        if (isolate) for (const prop of ["transform", "scale", "rotate", "translate"]) set(el, prop, "none");
        for (let a = el.parentElement; a; a = a.parentElement) {
          if (cutout) {
            // Nothing of its containers round it: their fills, borders and shadows.
            set(a, "background", "transparent");
            set(a, "border-color", "transparent");
            set(a, "box-shadow", "none");
            set(a, "outline", "none");
          }
          if (isolate) {
            for (const prop of ["transform", "scale", "rotate", "translate", "perspective"]) set(a, prop, "none");
            set(a, "zoom", "1");
            set(a, "overflow", "visible");
            set(a, "clip-path", "none");
            set(a, "contain", "none");
            // Unclipped, neighbours could spill into the picture: everything off the element's own
            // line of ancestors is hidden.
            for (const sibling of a.children) if (!sibling.contains(el)) set(sibling, "visibility", "hidden");
          }
        }
      },
      { cutout, isolate: !!args.isolate },
    );
    if (args.isolate) {
      await element.evaluate((el) => el.scrollIntoView({ block: "center" }));
      await page.waitForTimeout(200);
    }
    try {
      await element.screenshot({ path: out, animations: "allow", type: "png", omitBackground: cutout, timeout: 8000 });
    } catch (error) {
      // An element its own script moves on every frame is never "stable": take its box as it is now.
      if (!/stable|timeout/i.test(error.message)) throw error;
      const box = await element.boundingBox();
      if (!box) fail(`${args.selector} has no box to grab (hidden, or not laid out)`);
      console.log(`  ! ${args.selector} keeps moving (a script animates it): grabbed its box as it is. To hold it, --css "${args.selector}{transform:none!important;animation:none!important}"`);
      await page.screenshot({ path: out, clip: box, type: "png", omitBackground: cutout, animations: "allow" });
    }
  } else if (args.clip) {
    const [x, y, width, height] = String(args.clip).split(",").map(Number);
    if (![x, y, width, height].every(Number.isFinite)) fail("--clip is x,y,width,height in CSS pixels of the page, like 560,280,880,520");
    await page.screenshot({ path: out, clip: { x, y, width, height }, fullPage: true, animations: "allow", type: "png" });
  } else {
    await page.screenshot({ path: out, fullPage: !!args.full, animations: "allow", type: "png" });
  }
  const size = await page.evaluate(() => ({ w: innerWidth, h: document.documentElement.scrollHeight }));
  console.log(`plate  ${show(out)}  (${args.selector ? (args.opaque ? "element" : "element, cut out: show it as .plate.cutout") : args.clip ? `clip ${args.clip}` : args.full ? `full page, ${size.w}×${size.h}` : `${viewport.width}×${viewport.height}`} at ${scale}×)`);

  if (args.words) {
    const read = await (args.selector ? page.locator(args.selector).first() : page.locator("body")).evaluate(readWords);
    const file = out.replace(/\.png$/i, "") + ".words.txt";
    fs.writeFileSync(file, read.blocks.map((b) => `${(b.label ? "label" : `${b.size}px`).padStart(6)}  ${b.text}${b.kind ? `   ← ${b.kind}` : ""}`).join("\n") + "\n");
    console.log(`words  ${show(file)}  (every word on it: ask of each line who needs it)`);
    for (const warning of read.warnings) console.log(`  ! ${warning}`);
  }

  if (args.brand) {
    const brand = await page.evaluate(readBrand);
    const base = out.replace(/\.png$/i, "");
    // The logos as files: inline SVGs saved whole, linked icons fetched.
    const saved = [];
    for (const [i, logo] of brand.logos.entries()) {
      if (logo.svg?.startsWith("<svg")) {
        const svg = logo.svg.includes("xmlns=") ? logo.svg : logo.svg.replace("<svg", '<svg xmlns="http://www.w3.org/2000/svg"');
        fs.writeFileSync(`${base}.logo-${i + 1}.svg`, svg);
        saved.push(`${base}.logo-${i + 1}.svg`);
      }
    }
    for (const [i, href] of brand.icons.entries()) {
      try {
        const response = await context.request.get(href);
        if (!response.ok()) continue;
        const ext = (response.headers()["content-type"] ?? "").includes("svg") ? "svg" : href.split("?")[0].split(".").pop().slice(0, 4) || "png";
        fs.writeFileSync(`${base}.icon-${i + 1}.${ext}`, await response.body());
        saved.push(`${base}.icon-${i + 1}.${ext}`);
      } catch {}
    }
    const file = base + ".brand.json";
    fs.writeFileSync(file, JSON.stringify({ url, ...brand, files: saved.map((f) => path.basename(f)) }, null, 2));
    console.log(`brand  ${show(file)}  (read it from the product's own site: a portfolio or case-study page gives that page's brand)`);
  }
} finally {
  await browser.close();
}

function slug(value) {
  const { hostname, pathname } = new URL(value);
  return `${hostname}${pathname}`.replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "").toLowerCase() || "page";
}

async function scrollThrough(page) {
  await page.evaluate(async () => {
    const step = innerHeight * 0.8;
    for (let y = 0; y < document.documentElement.scrollHeight; y += step) {
      scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 120));
    }
    scrollTo(0, 0);
    await new Promise((r) => setTimeout(r, 300));
  });
}

// Runs in the page: what it tells about its brand, without guessing beyond what's there.
function readBrand() {
  const meta = (name) => document.querySelector(`meta[name="${name}"], meta[property="${name}"]`)?.content ?? null;
  const abs = (href) => (href ? new URL(href, location.href).href : null);
  // Any CSS colour (rgb, oklch, lab, color()) as sRGB hex, by painting a pixel with it; mostly-clear ones skipped.
  const ctx = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  const toHex = (value) => {
    if (!value || value === "transparent") return null;
    ctx.clearRect(0, 0, 1, 1);
    ctx.fillStyle = "#000";
    ctx.fillStyle = value;
    ctx.fillRect(0, 0, 1, 1);
    const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data;
    if (a < 128) return null;
    return "#" + [r, g, b].map((n) => n.toString(16).padStart(2, "0")).join("");
  };

  // Colours by how much of the first screens they cover (backgrounds) and how often they're text.
  const area = new Map();
  const text = new Map();
  for (const el of document.querySelectorAll("body, body *")) {
    const rect = el.getBoundingClientRect();
    if (!rect.width || !rect.height || rect.top > innerHeight * 3) continue;
    const style = getComputedStyle(el);
    if (style.visibility === "hidden" || style.display === "none") continue;
    const bg = toHex(style.backgroundColor);
    if (bg) area.set(bg, (area.get(bg) ?? 0) + rect.width * Math.min(rect.height, innerHeight));
    if ([...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) {
      const fg = toHex(style.color);
      if (fg) text.set(fg, (text.get(fg) ?? 0) + 1);
    }
  }
  const top = (map, n) => [...map.entries()].sort((a, b) => b[1] - a[1]).slice(0, n).map(([hex]) => hex);

  // Custom properties that hold colours: often the brand's own palette, by name.
  const variables = {};
  for (const sheet of document.styleSheets) {
    let rules;
    try {
      rules = sheet.cssRules;
    } catch {
      continue; // another origin's sheet
    }
    for (const rule of rules ?? []) {
      if (!rule.style || !/^(:root|html|body|\[data-theme.*\]|\.dark|\.light)$/.test(rule.selectorText ?? "")) continue;
      for (const prop of rule.style) {
        if (!prop.startsWith("--")) continue;
        const value = rule.style.getPropertyValue(prop).trim();
        if (/^(#[0-9a-f]{3,8}|rgba?\(|hsla?\(|oklch\(|oklab\(|lab\(|lch\(|color\()/i.test(value) && Object.keys(variables).length < 80) variables[`${rule.selectorText} ${prop}`] = value;
      }
    }
  }

  const font = (selector) => {
    const el = document.querySelector(selector);
    if (!el) return null;
    const s = getComputedStyle(el);
    return { family: s.fontFamily, weight: s.fontWeight, size: s.fontSize, letterSpacing: s.letterSpacing };
  };

  // Logo candidates: marked as a logo, or a picture in the link home; not the UI's little icons.
  const logos = [...document.querySelectorAll("[class*='logo' i] svg, [class*='logo' i] img, [id*='logo' i] svg, [id*='logo' i] img, img[alt*='logo' i], svg[aria-label*='logo' i], a[href='/'] svg, a[href='/'] img, header svg, header img")]
    .filter((el, i, all) => all.indexOf(el) === i)
    .filter((el) => !/lucide|icon|chevron|arrow/i.test(el.getAttribute("class") ?? "") && el.getBoundingClientRect().width >= 20)
    .slice(0, 6)
    .map((el) => (el.tagName.toLowerCase() === "img" ? { img: abs(el.currentSrc || el.src), alt: el.alt } : { svg: el.outerHTML.length < 20000 ? el.outerHTML : "(svg too large to inline)" }));

  // A mark built in HTML and CSS has no svg or img to find: the link home is where it usually is.
  const home = document.querySelector("header a[href='/'], nav a[href='/'], a[href='/'], a[href='./']");
  const homeLink = home ? { html: home.outerHTML.slice(0, 4000), text: home.textContent.trim().replace(/\s+/g, " ") } : null;

  return {
    title: document.title,
    description: meta("description") ?? meta("og:description"),
    themeColor: meta("theme-color"),
    ogImage: abs(meta("og:image")),
    icons: [...document.querySelectorAll("link[rel*='icon']")].map((l) => abs(l.getAttribute("href"))),
    headings: [...document.querySelectorAll("h1, h2")].slice(0, 8).map((h) => h.textContent.trim().replace(/\s+/g, " ")).filter(Boolean),
    colors: { backgrounds: top(area, 6), text: top(text, 4), variables },
    fonts: { h1: font("h1"), h2: font("h2"), body: font("body"), button: font("button, .button, [class*='btn']"), mono: font("code, pre") },
    // Every family the site loads as a web font (a mono it loads may be used nowhere on this page).
    fontFaces: [...new Set([...document.fonts].map((f) => `${f.family.replace(/["']/g, "")} ${f.weight} ${f.style}`))].slice(0, 40),
    radius: getComputedStyle(document.querySelector("button, .button, [class*='btn'], input") ?? document.body).borderRadius,
    logos,
    homeLink,
  };
}
