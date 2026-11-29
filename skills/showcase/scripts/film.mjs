#!/usr/bin/env node
// (Shared by the skills in this repository: edit it in shared/ at the root, then run node scripts/sync.mjs.)
// Films with Closeup: a [data-shot] of a set, or an element of any page (the real product), made a
// frame at a time so the motion is even however slow the machine, optionally with a drawn cursor
// playing moves and the camera closing in on its clicks. Finished with ffmpeg: trimmed, scaled,
// looped, laid into a set's slot, as MP4 (and a GIF, a WebM, a poster frame).
//
// A shot of a set (brand loops, motion designed in HTML, a concept UI the cursor uses):
//   node film.mjs showcase/set.html --shot loop --seconds 6 --loop
//   node film.mjs showcase/set.html --shot demo --moves showcase/demo.moves.json --zoom 1.5
//
// The real product, laid into a designed shot (its .slot marks where the footage goes):
//   node film.mjs https://example.com --pick "#app" --moves walk.json --zoom 1.5 --into showcase/set.html --slot walk
//
// The same take laid into a revised set, without filming again (keep it with --keep-raw):
//   node film.mjs --take showcase/out/walk.raw.mp4 --into showcase/set.html --slot walk
//
// Common: [--out path.mp4] [--size 1920x1080] [--cursor | --no-cursor] [--gif] [--webm] [--poster 1.2]
//         [--viewport 1440x900] [--padding 0.06] [--shape free|16:9|1:1|4:5|9:16] [--zoom 1|1.5|2]
//         [--seconds 6] [--loop] [--scale 2] [--dark] [--closeup dir] [--keep-raw] [--headed]
// --padding is room round the picked element, a share of its own width and height on each side.
// The product's state first: [--hide css] [--css rules] [--files "css=path"] [--prepare steps.mjs]
//         [--ready css] [--wait ms] (see prepare() in lib.mjs)

import { execFileSync, execSync } from "node:child_process";
import fs from "node:fs";
import { createRequire } from "node:module";
import os from "node:os";
import path from "node:path";
import { cacheDir, contentType, ensureDir, fail, hasFfmpeg, holdStill, launch, parseArgs, parseSize, preferDark, prepare, serve, settle, show, strip, usage } from "./lib.mjs";

const args = parseArgs(process.argv.slice(2), ["loop", "gif", "webm", "cursor", "no-cursor", "dark", "headed", "keep-raw"]);
const target = args._[0];
if (!args.take && (!target || (!args.shot && !args.pick))) usage(import.meta.url);
if (args.into && !args.slot) fail("--into needs --slot: the id of the shot whose .slot the footage goes in");

const isUrl = /^https?:\/\//i.test(target ?? "") || /^file:/i.test(target ?? "");
const scale = Number(args.scale ?? 2);
const moves = args.moves ? JSON.parse(fs.readFileSync(path.resolve(args.moves), "utf8")) : null;
const cursor = args["no-cursor"] ? false : args.cursor ? true : !!moves; // drawn when there are moves to watch
const zoom = Number(args.zoom ?? 1);
if (![1, 1.5, 2].includes(zoom)) fail("--zoom is 1 (off), 1.5 or 2");
const seconds = args.seconds !== undefined ? Number(args.seconds) : undefined;
if (args.loop && seconds === undefined) fail("--loop needs --seconds: a whole number of every animation's period");
const closeupDist = args.take ? null : findCloseup(args.closeup);
if (args.take && !hasFfmpeg()) fail("--take needs ffmpeg");
if (!hasFfmpeg() && (args.into || args.loop || args.size || args.gif || args.webm || args.poster !== undefined)) {
  fail("ffmpeg is needed to trim, scale, loop, lay into a set or make GIFs: install it (brew install ffmpeg, apt install ffmpeg)");
}

const name = args.slot ?? args.shot ?? "take";
const setDir = path.dirname(path.resolve(args.into ?? (isUrl || !target ? "." : target)));
const out = path.resolve(args.out ?? path.join(isUrl && !args.into ? "out" : path.join(setDir, "out"), `${name}.mp4`));
ensureDir(path.dirname(out));
const LEAD = 0.6; // Closeup rests this long before a take's first move…
const TAIL = 0.8; // …and this long after its last.

const browser = await launch({ headed: !!args.headed, scale });
const servers = [];
try {
  const take = args.take ? probe(path.resolve(args.take)) : await filmIt();
  const raw = args.take ? path.resolve(args.take) : out.replace(/\.mp4$/i, "") + ".raw.mp4";
  if (!args.take) fs.writeFileSync(raw, take.bytes);
  if (!hasFfmpeg()) {
    fs.renameSync(raw, out);
    console.log(`video  ${rel(out)}  (as filmed: install ffmpeg to trim, scale, loop and make GIFs)`);
  } else {
    if (args.into) await layInto(raw, take);
    else keep(raw, take);
    extras(take);
    if (!args["keep-raw"] && !args.take) fs.rmSync(raw);
  }
} finally {
  await browser.close();
  for (const server of servers) server.close();
}

async function filmIt() {
  let page;
  let selector;
  if (isUrl) {
    const viewport = parseSize(args.viewport, { width: 1440, height: 900 });
    const context = await browser.newContext({ viewport, deviceScaleFactor: scale, colorScheme: args.dark ? "dark" : "light", bypassCSP: true });
    if (args.dark) await preferDark(context);
    page = await context.newPage();
    // Closeup served as if from the page's own origin, so the module loads on any site.
    await page.route("**/__closeup/**", (route) => {
      const file = path.join(closeupDist, new URL(route.request().url()).pathname.split("/__closeup/")[1]);
      if (!fs.existsSync(file)) return route.fulfill({ status: 404 });
      return route.fulfill({ status: 200, contentType: contentType(file), body: fs.readFileSync(file) });
    });
    await page.goto(target, { waitUntil: "networkidle", timeout: 60000 }).catch(() => page.waitForLoadState("load"));
    await settle(page);
    await prepare(page, args);
    selector = args.pick;
  } else {
    const file = path.resolve(target);
    if (!fs.existsSync(file)) fail(`No set at ${file}`);
    const server = await serve(path.dirname(file), { "/__closeup/": closeupDist });
    servers.push(server);
    const context = await browser.newContext({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: scale, colorScheme: args.dark ? "dark" : "light" });
    page = await context.newPage();
    await page.goto(`${server.origin}/${path.basename(file)}`);
    selector = args.pick ?? `[data-shot="${args.shot}"]`;
  }
  page.on("pageerror", (error) => console.error(`page error: ${error.message}`));
  page.on("console", (message) => message.text().startsWith("showcase: ") && console.log(`  ! ${message.text().slice(10)}`));
  await settle(page);

  const element = page.locator(selector).first();
  if (!(await element.count())) fail(`Nothing matches ${selector}`);
  if (isUrl) {
    // Closeup films the element where it is: brought into view first (and woken, if the page
    // pauses what's off screen), then given a moment to settle.
    await element.evaluate((el) => el.scrollIntoView({ block: "center" }));
    await page.waitForTimeout(600);
    await settle(page);
  }
  const box = await element.evaluate((el) => ({ width: el.offsetWidth, height: el.offsetHeight }));
  if (isUrl) console.log(`pick   ${selector}: ${box.width}×${box.height}, aspect ${(box.width / box.height).toFixed(3)} (give a slot aspect-ratio: ${box.width} / ${box.height})`);

  if (!isUrl) {
    // Only this shot on the page, the window its size: the stage then fills the window, and the
    // capture comes out at about 1.7 times the shot's own pixels, to be scaled down sharp.
    await page.evaluate((sel) => {
      const shot = document.querySelector(sel);
      document.body.classList.add("is-filming");
      for (const other of document.querySelectorAll("[data-shot]")) if (other !== shot) other.style.display = "none";
      document.body.style.padding = "0";
      shot.scrollIntoView({ block: "start" });
    }, selector);
    await page.setViewportSize({ width: box.width, height: box.height });
    await settle(page);
  }

  // The take comes back in pieces: a long one is too big for one message.
  const chunks = [];
  await page.exposeFunction("__showcaseChunk", (base64) => void chunks.push(Buffer.from(base64, "base64")));

  console.log(`filming ${selector} (${box.width}×${box.height}${cursor ? ", cursor" : ""}${zoom > 1 ? `, camera ${zoom}×` : ""}): a frame at a time, slower than it plays…`);
  const started = Date.now();
  const ticker = setInterval(() => console.log(`  …${Math.round((Date.now() - started) / 1000)}s`), 20000);
  let take;
  try {
    take = await page.evaluate(inPage, {
      selector,
      moves,
      isUrl,
      // A set's motion is designed for the film: driven frame by frame from Closeup's clock. A
      // film without moves is cut from after Closeup's opening rest, so its time 0 goes there.
      drive: isUrl ? null : { from: moves ? 0 : LEAD },
      options: {
        shape: args.shape ?? "free",
        padding: Number(args.padding ?? 0),
        cursor,
        zoom,
        quality: "high",
        ...(moves ? {} : { seconds: (seconds ?? 6) + 0.1 }),
      },
    });
  } finally {
    clearInterval(ticker);
  }
  const bytes = Buffer.concat(chunks);
  console.log(`take   ${take.width}×${take.height}, ${take.seconds.toFixed(2)}s, ${(bytes.length / 1e6).toFixed(1)} MB, made in ${Math.round((Date.now() - started) / 1000)}s`);
  const grew = Math.max(Math.abs(take.after.width / take.before.width - 1), Math.abs(take.after.height / take.before.height - 1));
  if (grew > 0.02) {
    console.log(`  ! ${selector} changed size during the take (${take.before.width}×${take.before.height} → ${take.after.width}×${take.after.height}): the frame was set from its size at the start, so what grew may be cut off. Fix its size for the film with --css "${selector}{min-height:${take.after.height}px}"`);
  }
  return { ...take, bytes, box };
}

// Runs in the page: Closeup loaded, the moves turned into its script, the take filmed and sent back.
async function inPage({ selector, moves, options, isUrl, drive }) {
  const closeup = await import(isUrl ? `${location.origin}/__closeup/index.js` : "/__closeup/index.js");
  if (!closeup.supportsCapture()) throw new Error("This browser can't film (needs Chromium's Region Capture)");
  const element = document.querySelector(selector);
  const box = element.getBoundingClientRect();

  // Where a move goes: a selector (its centre), { selector, u, v } (a point in its box, 0 to 1),
  // [u, v] (a share across and down the filmed element), or { x, y } in page pixels.
  // A selector that matches nothing yet (a result that appears mid-take) is found again by Closeup
  // as the move starts; until then it stands at the filmed element's centre.
  const point = (p) => {
    if (typeof p === "string") p = { selector: p };
    if (Array.isArray(p)) return { x: box.x + box.width * p[0] + scrollX, y: box.y + box.height * p[1] + scrollY };
    if (p && typeof p.selector === "string") {
      const el = document.querySelector(p.selector);
      const u = p.u ?? 0.5;
      const v = p.v ?? 0.5;
      if (!el) {
        console.warn(`showcase: ${p.selector} isn't on the page yet: it's looked for again when its move starts`);
        return { x: box.x + box.width / 2 + scrollX, y: box.y + box.height / 2 + scrollY, on: { selector: p.selector, u, v } };
      }
      const r = el.getBoundingClientRect();
      return { x: r.x + r.width * u + scrollX, y: r.y + r.height * v + scrollY, on: { selector: p.selector, u, v } };
    }
    if (p && Number.isFinite(p.x) && Number.isFinite(p.y)) return { x: p.x, y: p.y };
    throw new Error(`can't tell where ${JSON.stringify(p)} is`);
  };

  let script;
  if (moves?.version && moves?.steps) {
    script = closeup.parseScript(moves); // exported from Closeup's own script editor
  } else if (moves) {
    const list = Array.isArray(moves) ? moves : moves.moves;
    const start = point(moves.start ?? [0.78, 0.88]);
    let last = start;
    const steps = list.map((m) => {
      const to = m.to !== undefined ? point(m.to) : last;
      last = to;
      const action = m.do ?? "move";
      return {
        to,
        action,
        ...(action === "type" ? { text: String(m.text ?? "") } : {}),
        ...(action === "scroll" ? { scroll: Number(m.by ?? 400) } : {}),
        ...(m.hover ? { hover: m.hover } : {}),
        ...(m.duration !== undefined ? { duration: m.duration } : {}),
        wait: m.wait ?? 0.6,
      };
    });
    script = closeup.parseScript({ version: steps.some((s) => s.action === "scroll") ? 2 : 1, start, steps });
  }
  if (moves && !script) throw new Error("the moves didn't make a script Closeup reads");

  // A set's animations play on the film's time, not the page's: held from load, and once Closeup
  // has taken the page's clock (its own performance.now stands in), set on every frame it draws
  // to that clock's time since the take began, less `drive.from` seconds (before which they show
  // their first state). Paused, Closeup leaves them to us; the page's own later ones it holds.
  if (drive) {
    const animations = document.getAnimations();
    for (const animation of animations) {
      animation.pause();
      animation.currentTime = 0;
    }
    const ownNow = performance.now;
    const roll = () => {
      if (performance.now === ownNow) return void requestAnimationFrame(roll);
      document.documentElement.classList.add("is-rolling");
      const start = performance.now();
      const frame = () => {
        if (performance.now === ownNow) return; // the take is over and the page has its clock back
        const at = performance.now() - start - drive.from * 1000;
        for (const animation of animations) animation.currentTime = at;
        requestAnimationFrame(frame);
      };
      frame();
    };
    requestAnimationFrame(roll);
  }

  holdAnimatedImages();
  const before = { width: element.offsetWidth, height: element.offsetHeight };
  const take = await closeup.film(element, { ...options, ...(script ? { script } : {}) });
  const after = { width: element.offsetWidth, height: element.offsetHeight };
  const bytes = new Uint8Array(await take.blob.arrayBuffer());
  const piece = 1 << 20;
  for (let i = 0; i < bytes.length; i += piece) {
    let text = "";
    const part = bytes.subarray(i, i + piece);
    for (let j = 0; j < part.length; j += 0x8000) text += String.fromCharCode(...part.subarray(j, j + 0x8000));
    await window.__showcaseChunk(btoa(text));
  }
  return { width: take.width, height: take.height, seconds: take.seconds, before, after };

  // An animated GIF, WebP or PNG plays on the browser's own time, which Closeup doesn't hold: made a
  // frame at a time, a take shows it racing and strobing. Each one on the page, now or later in the
  // take, is decoded and drawn on a canvas in its place, timed by performance.now() (the clock
  // Closeup holds), so it plays at its own pace in the film. Static pictures are left alone.
  function holdAnimatedImages() {
    if (typeof ImageDecoder === "undefined") return;
    const done = new WeakSet();
    const swap = async (img) => {
      if (done.has(img)) return;
      done.add(img);
      try {
        const response = await fetch(img.currentSrc || img.src);
        const type = response.headers.get("content-type")?.split(";")[0] || "image/gif";
        if (!/gif|webp|png|avif/.test(type) || !(await ImageDecoder.isTypeSupported(type))) return;
        const decoder = new ImageDecoder({ data: await response.arrayBuffer(), type });
        await decoder.tracks.ready;
        const count = decoder.tracks.selectedTrack?.frameCount ?? 1;
        if (count < 2) return;
        const frames = [];
        for (let i = 0; i < count; i++) {
          const { image } = await decoder.decode({ frameIndex: i });
          frames.push({ bitmap: await createImageBitmap(image), ms: Math.max(20, (image.duration ?? 100000) / 1000) });
          image.close();
        }
        const total = frames.reduce((sum, f) => sum + f.ms, 0);
        const canvas = document.createElement("canvas");
        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;
        canvas.className = img.className;
        canvas.setAttribute("style", img.getAttribute("style") ?? "");
        // Sized from the layout, never from a box measured mid-take (the camera scales those).
        const css = getComputedStyle(img);
        canvas.style.width = css.width;
        canvas.style.height = css.height;
        canvas.style.objectFit = css.objectFit;
        const ctx = canvas.getContext("2d");
        img.style.display = "none";
        img.after(canvas);
        const start = performance.now();
        const draw = () => {
          if (!canvas.isConnected) return;
          let t = (performance.now() - start) % total;
          let i = 0;
          while (t >= frames[i].ms && i < frames.length - 1) t -= frames[i++].ms;
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(frames[i].bitmap, 0, 0);
          requestAnimationFrame(draw); // looked up each time: Closeup's, once it holds the clock
        };
        draw();
      } catch {
        // Another origin's picture, or one this browser can't decode: left as it is.
      }
    };
    const look = () => {
      for (const img of document.images) {
        if (done.has(img)) continue;
        if (img.complete && img.naturalWidth) swap(img);
        else img.addEventListener("load", () => swap(img), { once: true });
      }
    };
    look();
    new MutationObserver(look).observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ["src"] });
  }
}

// ── Finishing ──────────────────────────────────────────────────────────────

/** A take filmed before: its size and length, read by ffprobe. */
function probe(file) {
  if (!fs.existsSync(file)) fail(`No take at ${file}`);
  const json = JSON.parse(execFileSync("ffprobe", ["-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height:format=duration", "-of", "json", file], { encoding: "utf8" }));
  return { width: json.streams[0].width, height: json.streams[0].height, seconds: Number(json.format.duration), box: null };
}

/** How long the finished film lasts: the seconds asked for a set's motion, or the whole take. */
function length(take) {
  return trimArgs().length ? seconds ?? 6 : take.seconds;
}

function ffmpeg(...a) {
  execFileSync("ffmpeg", ["-v", "error", "-y", ...a], { stdio: "inherit" });
}
/** H.264 every player and site takes: yuv420p, the index up front, no sound. */
function h264() {
  return ["-c:v", "libx264", "-preset", "slow", "-crf", "14", "-pix_fmt", "yuv420p", "-movflags", "+faststart", "-an"];
}
function even(n) {
  return Math.round(n / 2) * 2;
}
function rel(file) {
  return show(file);
}
/**
 * A film of a set without moves (a loop, a reveal) is cut to the seconds asked from after Closeup's
 * opening rest, where its animations' time 0 was put: its first frame is the set's still, and a
 * loop of a whole number of periods joins up. A film with moves keeps the cursor's rests.
 */
function trimArgs() {
  return !isUrl && !moves && !args.take ? ["-ss", String(LEAD), "-t", String(seconds ?? 6)] : [];
}

/** The take as kept: scaled down from the 2× capture with Lanczos (sharper than filming at size), H.264, yuv420p, faststart. */
function keep(raw, take) {
  const size = parseSize(args.size, isUrl ? null : take.box);

  const fit = size ? `scale=${even(size.width)}:${even(size.height)}:flags=lanczos,setsar=1` : "scale=trunc(iw/2)*2:trunc(ih/2)*2";
  ffmpeg(...trimArgs(), "-i", raw, "-vf", fit, "-r", "60", ...h264(), out);
  console.log(`video  ${rel(out)}  (${size ? `${even(size.width)}×${even(size.height)}` : "as filmed"}, ${length(take).toFixed(2)}s${args.loop ? ", a loop" : ""})`);
}

/**
 * The footage laid into a set: the shot rendered as a still with its .slot empty (the slot's own
 * shadow and corners kept), the take scaled to cover the slot, cut to its rounded corners, on top.
 */
async function layInto(raw, take) {
  const setFile = path.resolve(args.into);
  const server = await serve(path.dirname(setFile));
  servers.push(server);
  const context = await browser.newContext({ viewport: { width: 2400, height: 1600 }, deviceScaleFactor: 1 });
  const page = await context.newPage();
  await page.goto(`${server.origin}/${path.basename(setFile)}`);
  await settle(page);
  const shot = page.locator(`[data-shot="${args.slot}"]`).first();
  if (!(await shot.count())) fail(`${path.basename(setFile)} has no [data-shot="${args.slot}"]`);
  await holdStill(page);
  const layout = await shot.evaluate((el) => {
    const slot = el.querySelector(".slot, [data-slot]");
    if (!slot) return null;
    for (const child of slot.children) child.style.visibility = "hidden";
    const s = el.getBoundingClientRect();
    const r = slot.getBoundingClientRect();
    return { width: s.width, height: s.height, x: r.x - s.x, y: r.y - s.y, w: r.width, h: r.height, radius: getComputedStyle(slot).borderTopLeftRadius };
  });
  if (!layout) fail(`[data-shot="${args.slot}"] has no .slot: add <div class="plate slot" style="aspect-ratio: …"></div> where the footage goes`);

  const size = parseSize(args.size, { width: layout.width, height: layout.height });
  const k = size.width / layout.width;
  await page.setViewportSize({ width: Math.ceil(layout.width) + 100, height: Math.ceil(layout.height) + 100 });
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "showcase-"));
  const still = path.join(tmp, "still.png");
  const mask = path.join(tmp, "mask.png");
  await context.close();
  // The still and the mask, at the output's size.
  const sharp = await browser.newContext({ viewport: { width: Math.ceil(layout.width) + 100, height: Math.ceil(layout.height) + 100 }, deviceScaleFactor: k });
  const p2 = await sharp.newPage();
  await p2.goto(`${server.origin}/${path.basename(setFile)}`);
  await settle(p2);
  await holdStill(p2);
  await p2.evaluate((id) => {
    const slot = document.querySelector(`[data-shot="${id}"] .slot, [data-shot="${id}"] [data-slot]`);
    for (const child of slot.children) child.style.visibility = "hidden";
  }, args.slot);
  await p2.locator(`[data-shot="${args.slot}"]`).first().screenshot({ path: still, animations: "disabled" });
  const W = even(size.width);
  const H = even(size.height);
  const sx = Math.round(layout.x * k);
  const sy = Math.round(layout.y * k);
  const sw = even(layout.w * k);
  const sh = even(layout.h * k);
  // The mask drawn in output pixels at exactly the footage's whole-pixel box: drawn at the slot's
  // fractional position instead, its soft edge would let the footage's transparent padding through.
  const radius = parseFloat(layout.radius) * k || 0;
  const maskPage = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  await maskPage.setContent(
    `<body style="margin:0;background:#000"><div style="position:absolute;left:${sx}px;top:${sy}px;width:${sw}px;height:${sh}px;border-radius:${radius}px;background:#fff"></div></body>`,
  );
  await maskPage.screenshot({ path: mask, clip: { x: 0, y: 0, width: W, height: H } });
  await maskPage.close();
  await sharp.close();
  const aspect = (take.width / take.height) / (layout.w / layout.h);
  console.log(`slot   ${(layout.w / layout.h).toFixed(3)}:1, footage ${(take.width / take.height).toFixed(3)}:1`);
  if (Math.abs(aspect - 1) > 0.01) console.log(`  ! they differ by ${(Math.abs(aspect - 1) * 100).toFixed(1)}%: the footage is cropped to fill the slot. Give the slot aspect-ratio: ${take.width} / ${take.height} to show it whole.`);
  ffmpeg(
    "-loop", "1", "-framerate", "60", "-i", still,
    ...trimArgs(), "-i", raw,
    "-loop", "1", "-framerate", "60", "-i", mask,
    "-filter_complex",
    [
      `[0:v]scale=${W}:${H}:flags=lanczos,setsar=1[bg]`,
      `[1:v]fps=60,scale=${sw}:${sh}:force_original_aspect_ratio=increase:flags=lanczos,crop=${sw}:${sh}:(iw-${sw})/2:0,format=rgba,pad=${W}:${H}:${sx}:${sy}:color=white@0[v]`,
      `[2:v]scale=${W}:${H},format=gray[m]`,
      `[v][m]alphamerge[vm]`,
      `[bg][vm]overlay=0:0,format=yuv420p`,
    ].join(";"),
    // The still and the mask loop for ever: the film ends with the footage.
    "-t", String(length(take)),
    ...h264(), out,
  );
  fs.rmSync(tmp, { recursive: true, force: true });
  console.log(`video  ${rel(out)}  (${W}×${H}, laid into ${path.basename(setFile)} → ${args.slot})`);
}

function extras(take) {
  console.log(`strip  ${show(strip(out))}  (12 frames, evenly spaced: look at this first)`);
  if (args.poster !== undefined) {
    const poster = out.replace(/\.mp4$/i, ".poster.png");
    ffmpeg("-ss", String(Number(args.poster) || 0), "-i", out, "-frames:v", "1", poster);
    console.log(`poster ${rel(poster)}`);
  }
  if (args.webm) {
    const webm = out.replace(/\.mp4$/i, ".webm");
    ffmpeg("-i", out, "-c:v", "libvpx-vp9", "-crf", "32", "-b:v", "0", "-deadline", "good", "-cpu-used", "4", "-row-mt", "1", "-an", webm);
    console.log(`webm   ${rel(webm)}`);
  }
  if (args.gif) {
    const gif = out.replace(/\.mp4$/i, ".gif");
    const width = Math.min(960, take.box?.width ?? 960);
    const palette = path.join(os.tmpdir(), `showcase-palette-${process.pid}.png`);
    ffmpeg("-i", out, "-vf", `fps=24,scale=${width}:-2:flags=lanczos,palettegen=stats_mode=diff`, palette);
    ffmpeg("-i", out, "-i", palette, "-lavfi", `fps=24,scale=${width}:-2:flags=lanczos[x];[x][1:v]paletteuse=dither=sierra2_4a:diff_mode=rectangle`, gif);
    fs.rmSync(palette, { force: true });
    console.log(`gif    ${rel(gif)}`);
  }
}

/** Closeup's built files: as given, from the project's node_modules, or fetched once from npm into a cache. */
function findCloseup(explicit) {
  const distOf = (dir) => (fs.existsSync(path.join(dir, "dist", "index.js")) ? path.join(dir, "dist") : fs.existsSync(path.join(dir, "index.js")) ? dir : null);
  if (explicit) return distOf(path.resolve(explicit)) ?? fail(`No built Closeup in ${explicit} (expected dist/index.js; run npm run build there)`);
  try {
    const pkg = createRequire(path.join(process.cwd(), "noop.js")).resolve("@cesarvenzac/closeup/package.json");
    const dist = distOf(path.dirname(pkg));
    if (dist) return dist;
  } catch {}
  const cached = path.join(cacheDir(), "node_modules", "@cesarvenzac", "closeup");
  if (!distOf(cached)) {
    console.log(`fetching @cesarvenzac/closeup from npm into ${cacheDir()} (once)`);
    ensureDir(cacheDir());
    execSync(`npm install --silent --no-audit --no-fund --prefix "${cacheDir()}" @cesarvenzac/closeup@^1`, { stdio: "inherit" });
  }
  return distOf(cached) ?? fail("Couldn't get @cesarvenzac/closeup: install it in the project (npm i -D @cesarvenzac/closeup) or pass --closeup <dir>");
}
