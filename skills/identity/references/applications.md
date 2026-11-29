# Applications

How to build the identity's applications, its board and its motion with `assets/set.css` and
`assets/generative.js`. A shot is `<section data-shot="id" class="shot SIZE FIELD COMPOSITION">`; a
tile (inside a board, a collage or a grid) takes the same field and composition classes and is a
container of its own: inside it, cq units are hundredths of the tile.

## Contents

- Sizes and fields
- The brand book's own pages: cover, idea, atom, colour, type, mark
- Applications: web section, poster, social card, slide, ticket, icon set, product card
- Generative layers
- Board and collage
- The identity in motion

## Sizes and fields

| class | at 2× | for |
| --- | --- | --- |
| `s-board` / `s-board-wide` | 4096×3328 / 4096×2304 | the board |
| `s-16x9` | 3840×2160 | brand book pages, web sections, slides |
| `s-poster` | 2480×3508 | posters |
| `s-5x6` | 2528×3012 | one application per frame, a tall set |
| `s-4x5` / `s-1x1` / `s-9x16` | 2160×2700 / 2160×2160 / 2160×3840 | social posts, stories |

Fields are flat fills: `f-paper`, `f-night`, `f-accent`, `f-accent-2`, `f-accent-3`, `f-flat`.
`.lines` adds a hairline grid. Set the brand's tokens in the set's `:root` (see `assets/set.html`),
and write the same values to `brand/tokens.css`.

## The brand book's own pages

Each a 16:9 shot, flat, the margin in, one thing per page:

- **Cover**: the mark or wordmark large, and a one-line statement. Nothing in the corners.
- **Idea**: what the product does in a sentence, then the graphic idea it becomes, with the atom drawn
  large beside it.
- **Atom**: the atom at four scales or four uses (tiled, cropped huge, as a frame, as an icon).
- **Colour**: the palette as flat fields, sized by use (the main neutral biggest), each with its
  name, hex and role in mono.
- **Type**: the display face set huge (the brand's name or a line), the text face and the mono
  beside it, with their names, weights and sizes.
- **Mark** (when it's in scope): the mark on light, on dark, on the accent, and at 16 px.

## Applications

**Web section.** A top bar, one big line, a subline, a button, one product moment.

```html
<div class="tile f-paper lines" style="grid-column: span 2; grid-row: span 2">
  <div class="nav"><span class="wordmark">Brand</span><span>Product</span><span>Docs</span><span class="btn">Start</span></div>
  <div style="position: absolute; left: var(--m); top: 18cqmin">
    <h2 class="headline" style="--size: 8cqmin">Three to seven words.</h2>
    <p class="lede" style="margin-top: 2cqmin">One sentence, the product's own.</p>
  </div>
  <div class="plate cutout" style="position: absolute; right: -6cqmin; bottom: -8cqmin; width: 70cqmin"><img src="plates/card.png" alt=""></div>
</div>
```

**Poster.** Paper proportions, type at the head, the atom or art filling the middle or running
off the foot, a URL or a line at the foot.

```html
<section data-shot="poster" class="shot s-poster f-accent-2 c-poster" style="--ink: #fff; --m: calc(4.5 * var(--q))">
  <h1 class="headline" style="--size: 16cqmin">Name</h1>
  <div class="art bleed"><div class="gen" id="poster-art"></div></div>
  <span class="label">brand.com</span>
</section>
```

**Social card, slide, event card.** A tile or shot with `c-poster`: a line, the atom, and the one
fact the post exists for (a date, a place, a price) if it has one. No label over the line. Turned a
few degrees in a collage.

**Ticket or card.** A small tile: the mark or a big line in the middle, a `.rule.dashed` as the tear
line, and in mono only what a real ticket or card carries (a date, a place, a seat, a plan's
period). No invented numbers or codes to make it look real.

**Icon set.** A 3×3 or 4×3 CSS grid of inline SVG icons drawn with the atom's geometry, one stroke
weight (`stroke="currentColor"`). Named with a `.label` on the icon page only; on the board and in
use, no captions.

**Product card.** The product's key moment redrawn in the identity's type and colour with its real
copy and numbers: a `.hair` box, a header in the product's own words, rows of real data, one accent
showing the result. Reads at feed size where a screenshot doesn't, and animates (a row filling, a value
counting).

**Chart or figure.** The product's real numbers drawn with the atom: pills for bars, dots for
points, mono axis labels.

## Generative layers

`assets/generative.js` draws SVG into a `.gen` element (it fills its parent; `.gen.inline` for one
sized by you):

```html
<div class="gen" id="beams"></div>
<script type="module">
  import { rays, strand, grid, matrix } from "./generative.js";
  rays("#beams", { from: [0.1, 0.55], to: [[1.05, -0.1], [1.05, 1.1]], count: 9, colors: ["#1f6bff", "#4c7a2c", "#a79bff"] });
</script>
```

Points are shares of the element (`[0, 0]` top left, `[1, 1]` bottom right; beyond is fine).

| call | draws | options worth knowing |
| --- | --- | --- |
| `rays(el, …)` | a fan of coloured bands from a point to a segment | `from`, `to` (the segment's ends), `count`, `colors`, `outline`, `sweep` (seconds: a loop) |
| `strand(el, …)` | particles along a smooth path, a few tagged with real values if you pass them | `path`, `count`, `spread`, `sizes`, `colors`, `values`, `labelColor`, `seed`, `grow` (seconds: a loop) |
| `grid(el, …)` | hairline perspective: `floor`, `tunnel`, or `flat` cells | `mode`, `vanish`, `lines`, `depth`, `cell`, `color`, `opacity` |
| `matrix(el, …)` | a grid of dots, filled or ringed | `cols`, `rows`, `filled` (a share, or `[col, row]` pairs), `color`, `ring`, `shape` (`circle`, `square`, `rounded`), `seed`, `blink` (seconds) |
| `cells(el, …)` | a bitmap on a square grid: pixel marks, stepped shapes, charts counted in cells, a drawn alphabet | `bitmap` (rows of characters, `.` empty), `colors` (per character), `style`: `merged` (one shape, every corner eased in and out by `radius`), `tiles`, `rings` (`empty` rings the gaps too), `runs` (each run a pill, single cells dots, `thickness` per row) |

Seeded (the same picture every run); anything that moves is a Web Animation, whole at time 0, so
stills show it at rest and films play it on the film's clock. When the atom is none of these, write
its generator the same way: `canvas(el)` gives an SVG in the element's own pixels and `add(parent,
name, attrs)` adds to it; keep a glyph table or a bitmap in data, so letters, icons and numbers all
come from one drawing rule.

Components of your own: a card made a container (`container-type`) has the same catch as a shot:
its own padding and gap in cq units measure its parent. Size those from the shot (`var(--q)`) or a
custom property; use cq units only for what's inside it.

## Board and collage

The board is the system in one picture: 6 to 12 applications as tiles on a grid running off every
edge, on black or a mid grey.

```html
<section data-shot="board" class="shot s-board c-board" style="--cols: 4; --rows: 3; --board: #0d0d0d">
  <div class="canvas">
    <div class="tile f-accent c-poster" style="grid-column: span 2; --ink: #fff">…</div>
    <div class="tile f-night">…</div>
    <div class="tile f-paper c-lockup">…</div>
    <div class="tile f-paper lines" style="grid-column: span 2; grid-row: span 2">… a web section …</div>
    <div class="tile f-night" style="grid-row: span 2">…</div>
    <div class="tile f-accent-2">…</div>
    <div class="tile f-paper">…</div>
  </div>
</section>
```

`--cols`, `--rows`, `--gap` (1.3cqmin), `--bleed` (4: hundredths of the board's shorter side, past
each edge), `--board`, `--tile-radius` (0). Alternate fields: dark, light, accent.

Tiles on the outer rows and columns are cut by the edge. Mark the sides it cuts (`.edge-l`,
`.edge-r`, `.edge-t`, `.edge-b`) and put the tile's content in a `.safe`: the part that shows, a
container of its own, so pins, margins and cq units inside it measure what the viewer sees:

```html
<div class="tile f-night edge-l edge-t"><div class="safe">
  <span class="label pin-tl">Visits this week</span> …
</div></div>
```

Labels never go under 12 px (`--label-min`); to set one size across tiles of different sizes, size
them from the board: `.label { --size: calc(1.2 * var(--q)); }` in the set's style.

A collage (`.c-collage`) places tiles by hand in percent of the picture (`--x`, `--y`, `--w`, `--h`,
`--r` to turn one), cards and photographs overlapping: for warm, human, printed brands.

## The identity in motion

- **Montage**: every application, one after another in hard cuts, 0.25 to 0.4 s each, 2 to 4 s in
  all (8 to 12 cuts at 0.3 s), at 60 fps (1920×1080 for X, `--size 3840x2160` for a portfolio).
  Shoot the applications as 16:9 frames, then:
  `node "$SKILL/scripts/montage.mjs" brand/out/cover.png brand/out/web.png … --each 0.3`.
- **The atom moving**: a loop of a few seconds, the atom changing state (assembling, filling,
  sweeping), filmed from a shot of its own (a `loop` shot, not the brand book's atom page):
  `node "$SKILL/scripts/film.mjs" brand/set.html --shot loop --seconds 6 --loop`. Every animation's
  period must divide the film's length; its time 0 is the still.
- **The mark in motion** is judged harder than anything else, because it's the most watched:
  - One motion that tells the idea, on paths you could draw by hand: the mark comes apart the way
    the product works and comes back. Not a field of random pieces.
  - The mark whole on the first and last frames (the thumbnail and the loop's joint), held at most
    about 0.6 s in all. The rest of the length is motion: dead holds read as a still that stalled.
  - Centred and large (about 40 percent of the frame's width), alone on its field.
  - Flat colours. No translucency, no pieces sliding over one another except at the instant they
    merge, nothing faded in behind.
  - Ease in and out for travel; a firm settle (a slight overshoot at most) where pieces land, on the
    whole shape once its pieces have merged, so the merged edge stays clean.
  - Work it out on stills before filming: shoot the loop shot `--at` every half second, tile them,
    fix, repeat. A film takes minutes; twelve stills take seconds.
  - Check it on the strip film.mjs writes beside it (`loop.strip.png`, 12 frames): every frame should
    be a good still. A muddle in the middle frames is the usual failure.
- Motion that keeps its drawing: don't `scale` a pill or a rounded cell (its ends squash into
  ellipses): move it, or animate the `stroke-width` of a round-capped `<line>`, or the cells' own
  attributes. Where moving pieces overlap, lay a solid copy of the shape at rest underneath to hide
  the seams.
- **A living board**: the board filmed the same way, its generative tiles moving in place
  (`--size 3840x3120` for 4K across; it renders slowly, so try 2 seconds first).
