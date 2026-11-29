# Art direction

The bar is the identity work the best independent brand studios post: a system, not a logo; one
idea, drawn from what the product does, applied a dozen ways, each application finished. What that
work does, and how to do it with the set kit. It's opinionated on purpose: an identity that hedges
looks like a template.

## Contents

1. Design a system, not a logo
2. Find the graphic language in what the product does
3. Colour: few, saturated, flat
4. Type: big, light, one family, and labels that carry facts
5. Flat and drawn
6. The product, designed
7. Boards
8. Composition
9. Texture and photographs
10. Sizes and delivery
11. Tells of template work

## 1. Design a system, not a logo

A logo on a mockup says "here is our logo". The work to match says "here is a world": the same
idea applied a dozen ways, each application finished, all of them plainly one family.
Applications to design (markup in `applications.md`):

- a website's hero or a section of it (nav, a big line, a button, one product moment);
- a poster (paper proportions, type at the head, a picture running off the foot);
- a social post, a slide, an event card, a ticket, a sticker, a business card;
- an icon set (8 to 12 drawn the same way, with mono captions);
- a chart or a figure drawn in the brand's style;
- the product's key moment, redrawn as a card (section 6);
- the mark alone, and the mark in motion.

Design at least six, then show them together (a board, section 7) and alone (one per frame). The
product's real screens belong in this too, cropped tight, inside web-section and product tiles.

## 2. Find the graphic language in what the product does

Every strong system has one visual idea taken from what the product does, drawn at every
scale. Name it before laying out anything, in one line in `direction.md`. Examples of the move:

| what the product does | what it becomes |
| --- | --- |
| takes in messy inputs, gives back structure | beams of colour fanning from many sources into one node, then one schema |
| learns from biological data | particle strands, cells, branching paths, each with a measured value |
| designs hardware | exploded isometric layers, technical line drawings, macro renders of surfaces |
| builds worlds, 3D, simulations | perspective tunnels and wire floors running to a vanishing point |
| connects tools | coloured icon tiles snapping into a list, lines joining boxes |
| books time with people | tickets, stamps, stickers, calendar grids, film photographs of people together |
| makes files smaller, faster, local | blocks dissolving into fewer blocks, a strip of frames, a dial, mist |

Then build that idea as the brand's atom: one shape or motif (an octagon of dots, a pill, a beam,
a bracket, a node and its line) used tiled, cropped huge, as a frame, as an icon, as the thing
that moves. `assets/generative.js` draws four common families (rays, strands, grids, dot
matrices) in the brand's colours; draw anything else as inline SVG or CSS.

## 3. Colour: few, saturated, flat

- Two neutrals (one dark, one light: an ink or aubergine or near-black, and a cream, paper or
  light grey) plus one to three saturated accents. Systems that read as studio work look like:
  deep aubergine, hot pink, coral and cream; electric blue, light grey and black; black, cream
  and three flat accents (blue, green, lilac); black with one neon gradient (orange through
  magenta to violet).
- Start from what the brand already has (`grab.mjs --brand`) when evolving it, then push: a
  site's timid accent is often a stronger colour used sparingly. Starting over, choose from the
  product's idea (section 2), not from a trend.
- Fill whole tiles with an accent. A board alternates fields: dark, light, accent, light, dark.
- Evolving a brand that already owns more colours: a spectrum the brand uses only together, inside
  its motif (five mists in the bars), counts as one accent; the others become secondary (charts, a
  single application) or are retired. Write which is which in the direction.
- Flat fills. A gradient appears only as the brand's own (a neon wash, a soft mesh used as an
  image inside a tile), never as a lit background behind everything.
- One secondary text colour (`--ink-2`). Not five greys and three opacities.

## 4. Type: big, light, one family, and labels that carry facts

- One display family for the system: a book-weight serif for research, science, editorial and
  premium brands; a grotesk for tools and products. Weight 300 to 500, not bold. An existing
  wordmark outranks that rule: a serif wordmark wants a serif display beside it (find its kin by
  setting candidate typefaces over the wordmark until the forms match).
- A drawn alphabet the brand owns (letters made of its atom, as SVG) is a display voice of its own:
  keep it for the name, numbers and short words, and set lines in the display face. shoot.mjs's font
  check can't see SVG letters: check those by eye.
- Big lines, few words: three to seven words, set at 7 to 14 percent of the tile's height,
  leading about 1, tracking optical only (`-0.01em` to `-0.02em`).
- Small body copy (one or two sentences, at about a fifth of the headline) only where the
  application would really have it: a web hero's subline, a poster's footnote.
- Mono capitals for labels (`.label`): a version (`V2.20`), a date (`SAT 28 MAR`), a figure number
  (`FIGURE 1.30`), a file name (`INVOICE.PDF`), a state (`DATA CONNECTED`), coordinates. Real
  information, placed at edges and corners, a few per tile at most. A label with nothing to say
  is decoration; leave it out.
- Load the brand's fonts as web fonts; shoot.mjs warns when one fell back.

## 5. Flat and drawn

- No drop shadows by default. Depth comes from drawing: one-point perspective (grids, tunnels),
  isometric exploded views (`.c-stack.drawn`), flat cards overlapping and turned a few degrees.
- Hairlines (`--line`, `.lines`, `.rule`, `.hair`) as structure: a grid behind a frame, a rule under
  a nav, a box round a label. One weight, one colour.
- Icons drawn with one stroke weight, rounded or square to match the atom, captioned in mono.
- Diagrams are welcome if they read at feed size: few boxes, big labels, one idea. A diagram you
  have to zoom into is noise.
- Shadows (`.lift`, `.f-studio`) are for a product-shot series that wants air. Pick that for a
  whole series or not at all.

## 6. The product, designed

- Real product, real copy, real numbers. Never lorem ipsum, never an invented dashboard standing in
  for the product.
- **Redraw its key moment as a card** in the brand's type and colours, with the product's real copy
  and data: "Compress 7 photos, 31 MB saved", "Document → Schema", "3 sites, 12 posts waiting". A
  redrawn card reads at feed size where a screenshot is grey noise, and it can be animated.
- Real screenshots go in tight: a component (`grab.mjs --selector`), a region (`--clip`), inside a
  web-section tile or on a quiet field, never a whole page shrunk into a frame.
- Put the product in a state worth showing first (`--files`, `--prepare`, `--ready`).

## 7. Boards

A board is a mosaic of the system's applications in one picture: the post that says "this is the
identity".

- 4096 pixels wide (`.s-board` 4096×3328, `.s-board-wide` 4096×2304), on black or a mid grey.
- 6 to 12 tiles of different sizes on a grid (`.c-board`), some spanning two columns or rows, the
  grid running off every edge (`--bleed`): tiles cut by the picture's edge say "there's more".
- Even gutters, about 1 to 1.5 percent of the width. Square corners on tiles unless the brand is
  round.
- Every tile a finished application at its own scale (its cq units are the tile's), and its own
  field: alternate dark, light and accent.
- Keep tiles' important content away from the cut edges: a label in the corner of a tile that
  bleeds off the board is cut off with it.
- A looser variant (`.c-collage`): tiles placed freely, a few turned a couple of degrees, cards and
  photographs overlapping, for warmer, more human brands.

## 8. Composition

- **Margins.** In a single frame everything at an edge sits on the margin (`--m`, 6.5 percent of
  the short side). Posters can go tighter (4 percent) with type hugging the head.
- **Bleed decisively.** What runs off an edge runs off by 15 percent or more.
- **One idea per frame**, one hero element; everything else under half its visual weight.
- **Density varies on purpose** across a series: the loud one (accent field, huge line, the atom
  big), the system (a board), the product moment, the quiet one (the mark, alone).
- **Asymmetry** for editorial frames (type at the head left, art running off the foot right);
  **centre** for marks and single statements.

## 9. Texture and photographs

- Clean digital brands: no grain (`--grain: 0`) or a trace (0.05).
- Warm, human, printed brands: paper grain (0.1 to 0.16), photographs with film colour, cards and
  stickers with slightly rough edges.
- Photographs only real ones (the brand's own, the user's). Don't invent people or places.
- Macro renders and 3D only if the brand has them; otherwise draw in line and flat colour.

## 10. Sizes and delivery

- Boards: 4096 px wide. Posters: paper proportions (`.s-poster`). Tall sets: 5:6 (`.s-5x6`).
  Single frames: 16:9 at 3840×2160, or 4:5.
- The identity in motion: a montage of the applications (hard cuts, 0.25 to 0.4 s each, 60 fps,
  1920×1080 for X, 3840×2160 for a portfolio) and the atom moving (a loop), as in `applications.md`.
- X shows a single image nearly whole. Posts of two to four images are cropped: keep each frame's
  subject and text inside its middle 70 percent, or post them one per tweet.

## 11. Tells of template work

Check every frame for these; most templates show three or four:

- pills and tags as decoration, labels that carry no information, numbered sections;
- italic words for emphasis; a display face chosen because it's fashionable, not because it's
  the brand's; tracking pulled tight past optical;
- several shades and opacities of the same colour; borders round every container;
- drop shadows, glows and glass by default; a purple-blue gradient behind everything;
- UI so detailed it can't be read at feed size; diagrams that need zooming;
- a whole page shrunk into a frame; a mockup device standing in for an idea;
- lorem ipsum, placeholder avatars, empty states.
