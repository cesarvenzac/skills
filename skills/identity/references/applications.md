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
| `s-4x5`, `s-1x1`, `s-9x16` | | social posts, stories |

Fields are flat fills: `f-paper`, `f-night`, `f-accent`, `f-accent-2`, `f-accent-3`, `f-flat`.
`.lines` adds a hairline grid. Set the brand's tokens in the set's `:root` (see `assets/set.html`),
and write the same values to `brand/tokens.css`.

## The brand book's own pages

Each a 16:9 shot, flat, the margin in, one thing per page:

- **Cover**: the mark or wordmark large, a one-line statement, a mono label (the year, a version).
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

**Social card, slide, event card.** A tile or shot with `c-poster`: a label at the head, a line at
the foot, the atom between. Turned a few degrees in a collage.

**Ticket or card.** A small tile: mono labels top and bottom, the mark or a big line in the middle,
a `.rule.dashed` as the tear line.

**Icon set.** A 3×3 or 4×3 CSS grid of inline SVG icons drawn with the atom's geometry, one stroke
weight (`stroke="currentColor"`), each captioned with a `.label`.

**Product card.** The product's key moment redrawn in the identity's type and colour with its real
copy and numbers: a `.hair` box, a header with a `.label`, rows of real data, one accent showing
the result. Reads at feed size where a screenshot doesn't, and animates (a row filling, a value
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
| `strand(el, …)` | particles along a smooth path, a few labelled with values | `path`, `count`, `spread`, `sizes`, `colors`, `labels`, `labelColor`, `seed`, `grow` (seconds: a loop) |
| `grid(el, …)` | hairline perspective: `floor`, `tunnel`, or `flat` cells | `mode`, `vanish`, `lines`, `depth`, `cell`, `color`, `opacity` |
| `matrix(el, …)` | a grid of dots, filled or ringed | `cols`, `rows`, `filled` (a share, or `[col, row]` pairs), `color`, `ring`, `seed`, `blink` (seconds) |

Seeded (the same picture every run); anything that moves is a Web Animation, whole at time 0, so
stills show it at rest and films play it on the film's clock. When the atom is none of these,
draw it as inline SVG (and animate it with CSS or `element.animate`) the same way.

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

`--cols`, `--rows`, `--gap` (1.3cqmin), `--bleed` (4cqmin past each edge), `--board`,
`--tile-radius` (0). Tiles on the outer rows and columns are cut by the edge: keep their labels and
type toward the inside. Alternate fields: dark, light, accent.

A collage (`.c-collage`) places tiles by hand in percent of the picture (`--x`, `--y`, `--w`, `--h`,
`--r` to turn one), cards and photographs overlapping: for warm, human, printed brands.

## The identity in motion

- **Montage**: every application, one after another in hard cuts, 0.25 to 0.4 s each, 2 to 4 s in
  all, at 60 fps (1920×1080 for X, `--size 3840x2160` for a portfolio). Shoot the applications as
  16:9 frames, then: `node scripts/montage.mjs out/cover.png out/web.png out/poster.png … --each 0.3`.
- **The atom moving**: a loop of a few seconds, the atom changing state (assembling, filling,
  sweeping), filmed from a shot of the set:
  `node scripts/film.mjs brand/set.html --shot atom --seconds 6 --loop`. Every animation's period
  must divide the film's length; its time 0 is the still.
- **A living board**: the board filmed the same way, its generative tiles moving in place
  (`--size 3840x3120` for 4K across; it renders slowly, so try 2 seconds first).
