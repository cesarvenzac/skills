/*
 * Generative graphics for a set: hairline grids, rays, particle strands and dot matrices, drawn as
 * SVG (sharp at any scale) into an element, coloured from the brand, the same on every run (seeded).
 * Anything that moves moves through the Web Animations API, so shoot.mjs holds it still and
 * film.mjs plays it on the film's clock like the set's CSS. A loop's time 0 is its finished state:
 * the still shows the whole picture, the film takes it apart and puts it back.
 *
 *   <div class="gen" id="beams"></div>
 *   <script type="module">
 *     import { rays } from "./generative.js";
 *     rays("#beams", { from: [0.1, 0.55], to: [[1, -0.1], [1, 1.1]], colors: ["#1f6bff", "#4c7a2c", "#a79bff"] });
 *   </script>
 *
 * Points are shares of the element: [0, 0] its top left, [1, 1] its bottom right (beyond is fine).
 */

const NS = "http://www.w3.org/2000/svg";

/** A seeded random number generator (mulberry32): the same seed, the same picture. */
export function random(seed = 1) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const gaussian = (rand) => Math.sqrt(-2 * Math.log(1 - rand())) * Math.cos(2 * Math.PI * rand());

/** An SVG filling `target` (an element or a selector), in its own CSS pixels. */
function canvas(target) {
  const el = typeof target === "string" ? document.querySelector(target) : target;
  if (!el) throw new Error(`generative: nothing matches ${target}`);
  if (getComputedStyle(el).position === "static") el.style.position = "relative";
  const w = el.offsetWidth;
  const h = el.offsetHeight;
  const svg = document.createElementNS(NS, "svg");
  svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
  svg.setAttribute("preserveAspectRatio", "none");
  svg.style.cssText = "position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none";
  el.append(svg);
  return { svg, w, h, at: ([u, v]) => [u * w, v * h] };
}

function add(parent, name, attrs) {
  const node = document.createElementNS(NS, name);
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
  parent.append(node);
  return node;
}

/**
 * Hairline grids. "floor": a plane running to a horizon; "tunnel": four walls running to a
 * vanishing point; "flat": square cells. Thin lines in one colour, the frame's quiet structure.
 */
export function grid(target, { mode = "floor", vanish = [0.5, 0.36], lines = 16, depth = 12, cell = 0.08, color = "currentColor", width = 1, opacity = 0.35 } = {}) {
  const { svg, w, h, at } = canvas(target);
  const g = add(svg, "g", { stroke: color, "stroke-width": width, fill: "none", opacity, "vector-effect": "non-scaling-stroke" });
  const [vx, vy] = at(vanish);
  // Depth lines spaced as a plane's are seen: close together near the horizon, far apart near the eye.
  const depths = Array.from({ length: depth }, (_, k) => 1 / (1 + k * 0.55));
  if (mode === "flat") {
    const step = cell * Math.min(w, h);
    for (let x = (w / 2) % step; x <= w; x += step) add(g, "line", { x1: x, y1: 0, x2: x, y2: h });
    for (let y = (h / 2) % step; y <= h; y += step) add(g, "line", { x1: 0, y1: y, x2: w, y2: y });
    return svg;
  }
  if (mode === "floor") {
    for (let i = 0; i <= lines; i++) {
      const x = -w + (3 * w * i) / lines;
      add(g, "line", { x1: vx, y1: vy, x2: x, y2: h * 1.6 });
    }
    const rows = add(g, "g", {});
    for (const d of depths) add(rows, "line", { x1: -w, y1: vy + (h - vy) * d, x2: 2 * w, y2: vy + (h - vy) * d });
    return svg;
  }
  // Tunnel: rectangles shrinking toward the vanishing point, and the lines that join their corners.
  const frames = add(g, "g", {});
  for (const d of depths) {
    const x0 = vx - vx * d;
    const y0 = vy - vy * d;
    add(frames, "rect", { x: x0, y: y0, width: vx + (w - vx) * d - x0, height: vy + (h - vy) * d - y0 });
  }
  for (let i = 0; i <= lines; i++) {
    const t = i / lines;
    for (const [x, y] of [[t * w, 0], [t * w, h], [0, t * h], [w, t * h]]) add(g, "line", { x1: vx, y1: vy, x2: vx + (x - vx) * 1.4, y2: vy + (y - vy) * 1.4 });
  }
  return svg;
}

/**
 * Rays: a fan of coloured bands from a point to a segment, like light or data leaving a source.
 * `to` is the segment's two ends; `colors` repeat across the bands; `outline` strokes their edges.
 */
export function rays(target, { from = [0.08, 0.5], to = [[1.05, -0.15], [1.05, 1.15]], count = 9, colors = ["currentColor"], outline = null, width = 1, sweep = 0 } = {}) {
  const { svg, at } = canvas(target);
  const [fx, fy] = at(from);
  const [a, b] = to.map(at);
  const g = add(svg, "g", {});
  for (let i = 0; i < count; i++) {
    const p = (k) => [a[0] + ((b[0] - a[0]) * k) / count, a[1] + ((b[1] - a[1]) * k) / count];
    const [x1, y1] = p(i);
    const [x2, y2] = p(i + 1);
    const band = add(g, "polygon", {
      points: `${fx},${fy} ${x1},${y1} ${x2},${y2}`,
      fill: colors[i % colors.length],
      ...(outline ? { stroke: outline, "stroke-width": width, "stroke-linejoin": "round" } : {}),
    });
    // A sweep: the bands light one after another and settle, the whole fan whole at time 0.
    if (sweep) {
      const start = 0.25 + (0.5 * i) / count;
      band.animate(
        [{ opacity: 1, offset: 0 }, { opacity: 1, offset: 0.15 }, { opacity: 0.15, offset: 0.25 }, { opacity: 0.15, offset: start }, { opacity: 1, offset: Math.min(0.95, start + 0.06) }, { opacity: 1, offset: 1 }],
        { duration: sweep * 1000, iterations: Infinity, easing: "ease-in-out" },
      );
    }
  }
  return svg;
}

/**
 * A strand: particles scattered along a smooth path, thick at its core, thinning out, a few of
 * them labelled with a value: data, cells, signal. `path` is a list of points the curve passes
 * through. With `grow` (seconds), it unravels from its end and regrows along the path, a loop.
 */
export function strand(target, { path = [[0, 0.9], [0.35, 0.65], [0.6, 0.35], [1, 0.12]], count = 420, spread = 0.035, sizes = [1.5, 5], colors = ["currentColor"], labels = 8, labelColor = "currentColor", font = "var(--font-mono, monospace)", seed = 7, grow = 0 } = {}) {
  const { svg, w, h, at } = canvas(target);
  const rand = random(seed);
  const pts = path.map(at);
  const curve = (t) => catmullRom(pts, t);
  const dots = add(svg, "g", {});
  const s = Math.min(w, h);
  const made = [];
  for (let i = 0; i < count; i++) {
    const t = rand();
    const [x, y] = curve(t);
    const [dx, dy] = curve(Math.min(1, t + 0.001));
    const len = Math.hypot(dx - x, dy - y) || 1;
    const off = gaussian(rand) * spread * s;
    const r = sizes[0] + (sizes[1] - sizes[0]) * Math.pow(rand(), 2.2);
    const dot = add(dots, "circle", { cx: x + (-(dy - y) / len) * off, cy: y + ((dx - x) / len) * off, r, fill: colors[Math.floor(rand() * colors.length)] });
    made.push([t, dot]);
  }
  const marks = add(svg, "g", { "font-family": font, "font-size": Math.max(9, s * 0.016), fill: labelColor });
  for (let i = 0; i < labels; i++) {
    const t = (i + 0.5) / labels;
    const [x, y] = curve(t);
    const text = (0.05 + rand() * 0.9).toFixed(2);
    const pad = s * 0.006;
    const fs = Math.max(9, s * 0.016);
    const box = add(marks, "rect", { x: x + s * 0.012, y: y - fs * 0.8 - pad, width: fs * 0.62 * text.length + 2 * pad, height: fs + 2 * pad, fill: "none", stroke: labelColor, "stroke-width": 1 });
    const label = add(marks, "text", { x: x + s * 0.012 + pad, y: y + pad * 0.2 });
    label.textContent = text;
    made.push([t, box], [t, label]);
  }
  if (grow) {
    for (const [t, node] of made) {
      const gone = 0.08 + 0.22 * (1 - t); // unravels from the end
      const back = 0.35 + 0.55 * t; // regrows from the start
      node.animate(
        [{ opacity: 1, offset: 0 }, { opacity: 1, offset: gone }, { opacity: 0, offset: gone + 0.02 }, { opacity: 0, offset: back }, { opacity: 1, offset: Math.min(0.97, back + 0.02) }, { opacity: 1, offset: 1 }],
        { duration: grow * 1000, iterations: Infinity },
      );
    }
  }
  return svg;
}

function catmullRom(pts, t) {
  const n = pts.length - 1;
  const f = Math.min(n - 1e-9, Math.max(0, t * n));
  const i = Math.floor(f);
  const u = f - i;
  const p0 = pts[Math.max(0, i - 1)];
  const p1 = pts[i];
  const p2 = pts[i + 1];
  const p3 = pts[Math.min(n, i + 2)];
  const c = (a, b, c2, d) => 0.5 * (2 * b + (-a + c2) * u + (2 * a - 5 * b + 4 * c2 - d) * u * u + (-a + 3 * b - 3 * c2 + d) * u * u * u);
  return [c(p0[0], p1[0], p2[0], p3[0]), c(p0[1], p1[1], p2[1], p3[1])];
}

/**
 * A dot matrix: a grid of dots, some filled, the rest drawn as rings: a state, a pattern, a
 * pixel mark. `filled` is a share (filled at random, seeded) or a list of [col, row] to fill.
 * With `blink` (seconds), dots swap state in place, the pattern back at time 0.
 */
export function matrix(target, { cols = 5, rows = 3, filled = 0.4, color = "currentColor", ring = 1.5, gap = 0.6, seed = 3, blink = 0 } = {}) {
  const { svg, w, h } = canvas(target);
  const rand = random(seed);
  const pitch = Math.min(w / cols, h / rows);
  const r = (pitch / 2) * (1 - gap * 0.5);
  const ox = (w - pitch * cols) / 2 + pitch / 2;
  const oy = (h - pitch * rows) / 2 + pitch / 2;
  const on = Array.isArray(filled) ? new Set(filled.map(([c, rr]) => `${c},${rr}`)) : null;
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const full = on ? on.has(`${col},${row}`) : rand() < filled;
      const dot = add(svg, "circle", { cx: ox + col * pitch, cy: oy + row * pitch, r: full ? r : r - ring / 2, fill: full ? color : "none", stroke: full ? "none" : color, "stroke-width": ring });
      if (blink && rand() < 0.3) {
        const at = 0.2 + rand() * 0.5;
        dot.animate([{ fillOpacity: full ? 1 : 0 }, { fillOpacity: full ? 1 : 0, offset: at }, { fillOpacity: full ? 0 : 1, offset: at + 0.02 }, { fillOpacity: full ? 0 : 1, offset: Math.min(0.96, at + 0.3) }, { fillOpacity: full ? 1 : 0, offset: Math.min(0.98, at + 0.32) }, { fillOpacity: full ? 1 : 0 }], { duration: blink * 1000, iterations: Infinity });
        if (!full) dot.setAttribute("fill", color);
      }
    }
  }
  return svg;
}
