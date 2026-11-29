# Art direction

The bar is how the best independent brand studios present work: big, sharp, flat, arranged with
care, in the work's own colours and type. Showcase reaches that finish **without changing the
work**. It's opinionated on purpose: a presentation that hedges looks like a template.

## Contents

1. Render, don't rebrand
2. The work, big and sharp
3. Flat presentation
4. The frames
5. Boards
6. Words
7. Composition
8. Texture
9. Sizes and delivery
10. Tells of template work

## 1. Render, don't rebrand

Everything that is the brand comes from the brand: the logo, the colours, the typefaces, the
illustrations, the copy, the product. What a showcase adds is presentation only: the frame, the
field behind the work (one of the brand's own colours, or a neutral), the crop, the scale, the
arrangement, the motion.

- Read the brand from the work: `grab.mjs --brand` on the product's own site (a portfolio or
  case-study page about it reports that page's brand, not the product's), the site's CSS variables
  and font files, the repo's tokens and assets, the brand's existing posts and decks.
- Don't invent motifs, illustrations, colours or a new graphic language. If the brand has none
  worth showing, show the product well; designing a system is the identity skill's job.
- When something the presentation needs is missing (a logo file, a dark version), use what exists
  and say what's missing, rather than making one up.

## 2. The work, big and sharp

- **Crop to what matters.** At feed size (about 600 pixels wide) a whole 1440-pixel page shows its
  body text at under 6 pixels: grey lines. Grab the component (`--selector`), the region (`--clip`)
  or the state that carries the frame's idea, and show it large. The work's key text should be at
  least 3cqmin tall in the shot (about 10 pixels in a 560-pixel-wide feed); rows of smaller UI read
  as grey lines however sharp they are.
- **Sharp.** Plates at `--scale 3` or `4`; shoot.mjs warns `soft:` when one is drawn larger than its
  pixels. Close-ups need the part grabbed alone at a high scale.
- **In use.** The product with real content in a state worth showing (`--files`, `--prepare`,
  `--ready`), never empty, never lorem ipsum, never fake data.
- **Faithful.** The screen as it is: no retouched copy, no invented features, no numbers it doesn't
  show.
- **Behind a login.** Ask for a demo account (then `--prepare` signs in) or run the product locally
  with sample data. Failing that, use what the owners publish themselves (the marketing site, a case
  study's live drawings of the app), and say in the hand-over that the screens are those, not
  captures of the product.

## 3. Flat presentation

- Fields are flat fills of the brand's own colours (its background, its dark, its accent) or of a
  neutral (near-black, a mid grey, an off-white). No lit backgrounds or glows that aren't the brand's.
- No drop shadows by default: a hairline edge (the plate's ring) separates a light screen from a light
  field. A soft shadow (`.lift`) only if a whole series wants it.
- No mockup devices, tilted 3D screens or perspective unless they say something (a phone frame for
  a mobile product). Straight on, big, crisp reads as confident.

## 4. The frames

- **One per frame**: one screen, page, component or asset, centred on a field with a generous margin
  (12 to 18 percent), flat. A series alternates the brand's light and dark fields. 16:9, or a tall
  5:6 for a set.
- **Running off**: the work larger than the frame, cut by the bottom or side edge by 15 percent or
  more, with a line of the brand's own words above it.
- **Detail**: one component, huge (`.plate.cutout` for an element grabbed on its own).
- **Close-up**: the camera in on a part of the work, edge to edge (`.c-closeup`).
- **Board**: everything together (section 5).
- **Film frame**: a designed frame with a slot the product's footage plays in (`motion.md`).

## 5. Boards

A board shows the whole body of work in one picture, the way studios post an identity.

- What goes on it is what exists: the product's screens and states, pages of the site, components,
  the logo on its colours, the brand's own posts, decks, illustrations, its OG image.
- 4096 pixels wide (`.s-board`, `.s-board-wide`), tiles on a grid running off every edge, on black
  or a mid grey, even gutters (1 to 1.5 percent of the width), square corners unless the brand is
  round.
- Tiles of different sizes; each holds one thing, cropped to read; fields alternate the brand's own.
- Keep important content away from the tiles cut by the edge.

## 6. Words

- The brand's own words: its tagline, headings from its site, its product's copy. Don't write new
  taglines; if the user asks for launch copy, write it in the brand's voice and say it's new.
- Few: three to seven words in a frame, in the brand's display face, light to medium weight, big.
- Captions: rarely. A frame that needs one to be understood usually needs a closer crop; what it
  shows goes in the post's text. If one goes in, it says what the frame shows, small, at the margin,
  not a tagline in one corner and a URL in the other.
- Labels (`.label`): almost never. Only where a viewer needs one to read the work (a number's name,
  the file a tool is working on), and never over a headline. Captions in every corner and labels
  made up to look technical are the commonest tell of generated work (`slop.md` §1).

## 7. Composition

- **Margins.** Everything at an edge sits on the margin (`--m`, 6.5 percent of the short side).
- **Bleed decisively**, or not at all: 15 percent or more.
- **One idea per frame**, one hero; anything else under half its weight.
- **Density varies on purpose** across a series: the board (everything), the product moment, the
  detail, the quiet one (the logo on its colour).

## 8. Texture

As the brand: clean for digital brands (`--grain: 0` or the default trace); grain only where the
brand itself is printed or warm. Real photographs only, the brand's own.

## 9. Sizes and delivery

- Boards 4096 px wide; single frames 3840×2160 (16:9), 2160×2700 (4:5), or 2528×3012 (5:6 sets).
- Films at 60 fps, 1920×1080 for X and feeds (X plays nothing larger), 3840×2160 for a site, a
  portfolio or a deck.
- X shows a single image nearly whole; posts of two to four are cropped: keep each frame's subject
  inside its middle 70 percent, or post one per tweet.

## 10. Tells of template work

`slop.md` lists what makes work look generated and how to look for it. In a showcase the brand's
own is never slop; everything the series adds round it is held to that list.
