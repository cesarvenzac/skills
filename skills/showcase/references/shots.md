# Shots

Every composition and part in `assets/set.css`, when to use it, and the markup to start from. A shot is `<section data-shot="id" class="shot SIZE FIELD COMPOSITION">`. A
tile (inside a board, a collage or a grid) takes the same field and composition classes and is a
container of its own. Set anything particular inline (`style="--plate-w: 64cqw"`).

## Contents

- Sizes, fields
- One per frame
- Board, collage, grid
- Product shots: hero, float, detail, closeup, tilt, stack, split, phone, slot
- Parts and type

## Sizes

| class | CSS px | at 2× | for |
| --- | --- | --- | --- |
| `s-board` | 2048×1664 | 4096×3328 | a system board |
| `s-board-wide` | 2048×1152 | 4096×2304 | a wide board |
| `s-16x9` | 1920×1080 | 3840×2160 | single frames on X, LinkedIn, decks |
| `s-4x5` | 1080×1350 | 2160×2700 | a tall post |
| `s-5x6` | 1264×1506 | 2528×3012 | a tall set of applications, one per frame |
| `s-poster` | 1240×1754 | 2480×3508 | posters (paper proportions) |
| `s-1x1` | 1080×1080 | 2160×2160 | square |
| `s-9x16` | 1080×1920 | 2160×3840 | stories, reels |
| `s-3x2`, `s-og`, `s-banner` | | | case studies, link previews, an X header |

A size of your own: set `width`, `height` and `--q` (a hundredth of the shorter side, in px).

## Fields

`f-flat` (`--field`), `f-paper`, `f-night` (turns ink, lines and rings light), `f-accent`,
`f-accent-2`, `f-accent-3`: flat fills, set to the brand's own colours in the set's `:root`. That's
the default for everything. Text on the dark takes `--night-ink` and `--night-ink-2` (derived from
`--paper` unless set); text on each accent takes `--accent-ink`, `--accent-2-ink`, `--accent-3-ink`. `.lines` lays a hairline grid over a
field and `.dots` a dot grid (`--cell`, `--dot`), when the brand uses one.
`f-studio`, `f-glow` and `f-mesh` are lit or graded: only when the brand itself looks like that.

## One per frame

One screen, page, component or asset, centred, flat, on one of the brand's fields:

```html
<section data-shot="composer" class="shot s-5x6 f-night c-float" style="--plate-w: 72cqw; --plate-h: 70cqh">
  <div class="plate"><img src="plates/composer@3x.png" alt=""></div>
</section>
```

A series of these alternates the brand's light and dark fields.

## Board

Everything the brand has made, in one picture: screens, pages, components, the logo on its colours,
its own posts and decks, as tiles on a grid running off every edge.

```html
<section data-shot="board" class="shot s-board c-board" style="--cols: 4; --rows: 3; --board: #0d0d0d">
  <div class="canvas">
    <div class="tile f-accent c-lockup" style="grid-column: span 2"><div class="mark">… the logo's SVG …</div></div>
    <div class="tile f-night c-float"><div class="plate"><img src="plates/editor.png" alt=""></div></div>
    <div class="tile f-paper c-detail"><div class="plate cutout"><img src="plates/card.png" alt=""></div></div>
    <div class="tile f-paper" style="grid-column: span 2; grid-row: span 2"><img src="plates/home.png" alt="" style="width: 100%"></div>
    <div class="tile f-night c-float" style="grid-row: span 2"><div class="plate"><img src="plates/mobile.png" alt=""></div></div>
    <div class="tile f-accent-2 c-float"><div class="plate"><img src="plates/og.png" alt=""></div></div>
    <div class="tile f-paper c-detail"><div class="plate cutout"><img src="plates/toast.png" alt=""></div></div>
  </div>
</section>
```

`--cols`, `--rows`, `--gap` (1.3cqmin), `--bleed` (4cqmin, how far the grid runs past each edge),
`--board` (the colour between tiles), `--tile-radius` (0). `--bleed` is in hundredths of the board's
shorter side (4). Tiles on the outside rows and columns lose part of themselves to the edge: mark
the sides it cuts (`.edge-l` `.edge-r` `.edge-t` `.edge-b`) and put the tile's content in a `.safe`,
the part that shows, so a full-tile picture or artboard sits whole and pins stay clear of the cut:
`<div class="tile f-paper edge-l edge-t"><div class="safe">…</div></div>`. On a tile's own styles (its background, padding), cq units still measure
the shot; inside it, they measure the tile.

## Collage

Tiles placed by hand, in percent of the picture, some turned: for a brand's printed things,
photographs, event material, when the brand is warm and human.

```html
<section data-shot="events" class="shot s-16x9 c-collage" style="--board: #e9e7e2">
  <div class="tile f-night" style="--x: 52; --y: 6; --w: 44; --h: 58">… a photograph …</div>
  <div class="tile f-paper" style="--x: 8; --y: 30; --w: 30; --h: 34; --r: -4deg">… a ticket …</div>
</section>
```

## Grid

A few tiles inside the margin with even gutters, for a frame that shows three or four parts
side by side. `--cols`, `--gutter`.

## Product shots

Flat by default; add `.lift` to a plate for a soft shadow in the field's hue (for a whole series).

**Hero**: a line on top, the work running off the bottom.

```html
<section data-shot="hero" class="shot s-16x9 f-paper c-hero">
  <div class="top"><h1 class="headline" style="--size: 7cqmin">Three to seven words.</h1></div>
  <div class="plate" style="--plate-w: 66cqw"><img src="plates/app-top.png" alt=""></div>
</section>
```

**Hero, centred** (`.c-hero.center`): the line and the work as one block in the middle, nothing
running off. **Float**: the work whole, in the middle (`--plate-w`, `--plate-h`). **Detail**: one component
large: grab it with `--selector` (it comes out cut out, transparent round its own corners) and
show it as `.plate.cutout`. **Closeup**: edge to edge, `.lens` with `--zoom`, `--fx`, `--fy`; the
plate needs `--zoom` × 3840 pixels across (shoot.mjs warns when it hasn't). **Tilt**: laid back in
space (`--rx`, `--ry`, `--rz`, `--tx`, `--ty`, `--plate-w`). **Stack**: layers pulled apart
(`--i` per layer, `--gap`; `.c-stack.drawn` outlines them like a technical drawing). **Split**: two
versions side by side, two `.half`. **Phone**: `.phone` round a tall plate (grab with
`--viewport 390x844 --scale 3`).

**Slot**: where footage of the live product goes, filled by `film.mjs … --into set.html --slot id`.
Give it the footage's aspect ratio.

```html
<section data-shot="walk" class="shot s-16x9 f-paper c-hero">
  <div class="top"><h1 class="headline" style="--size: 6cqmin">What the clip shows.</h1></div>
  <div class="plate slot" style="--aspect: 624 / 366; width: 66cqw"></div>
</section>
```

`.plate.crop` (`--crop: 4 / 3`, `--fx`, `--fy`) cuts a plate to another shape; `.plate.bare` has no
frame at all, for marks and illustrations.

## Parts and type

- `.label` (mono capitals, only where a viewer needs one: a number's name, a file name; `--label`
  for its colour), `.rule` (`.dashed`), `.hair` (a hairline box), `.lines` (a hairline grid). (`.nav` and `.btn` are for
  drawing applications, which is the identity skill's work.)
- `.headline` (`--size`, `--measure` in ch, `--leading`), `.lede`, `.meta`, `.wordmark`, `.mono`.
- `.pin-tl` `.pin-tr` `.pin-bl` `.pin-br`: at a corner, the margin in.
- `.in`, `.in-fade` (entrances, `--d` delays), `.float` (a slow loop, `--period`).
