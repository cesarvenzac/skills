---
name: identity
description: Designs a brand identity system, evolves an existing one, or refines one made before (keeping its idea, atom and palette), at the level of the best independent brand studios - one graphic idea taken from what the product does, an atom, a palette, typography, a mark when wanted, and the system applied across a web hero, posters, social posts, slides, tickets, icons, product cards and a board of them all, with the identity in motion. Delivers tokens, SVGs, a brand book and rendered applications. Use it whenever someone wants a brand, a rebrand, a visual identity, a design language, brand guidelines, a logo direction, or a product to "look like a real brand", even if they never say "identity". To present existing work without changing it, use the showcase skill instead.
compatibility: Node 18+ and Playwright with Chromium (npx playwright install chromium) to render; ffmpeg for the identity in motion.
---

# Identity

Designs a brand as a system: one idea, taken from what the product does, drawn as an **atom** (a
small shape or motif), set in a few colours and one family of type, then applied a dozen ways until
every application is finished and all of them are plainly one family. The bar is the identity work
the best independent brand studios post.

It works in HTML: the brand book and the applications are a **set** (`assets/set.html`, laid out with
the kit in `assets/set.css`, generative graphics from `assets/generative.js`), shot as 4K images by
`scripts/shoot.mjs`; motion is cut by `scripts/montage.mjs` and filmed by `scripts/film.mjs`.
Paths are relative to this skill's directory; call it `$SKILL` in commands.

## 1. Check the tools

```sh
node -v                                      # 18 or later
node -e "require('playwright')" && echo ok   # from the project, or installed globally
ffmpeg -version | head -1                    # for the identity in motion
```

Missing Playwright: `npm i -D playwright && npx playwright install chromium`.

## 2. Understand the product, then agree the brief

If the project already has `brand/` (a `direction.md`, a `set.html`), or the user wants to improve an
identity they made before, follow "Refine an identity already made" below instead of this step and
the next.

Read what exists: the product's site (`node "$SKILL/scripts/grab.mjs" <url> --out brand/plates/site.png
--brand` gives its colours, the fonts it loads, its logo and icons as files), its README or docs, its
UI, and any page that shows its current identity (a case study: add `--full`, it's often below the
fold). Work out, in a few lines: what it does, for whom, what it should feel like, what it must not
look like.

Then settle with the user, in one short message, only what you can't decide:

- **Evolve or start over.** Default: evolve (keep the name, the mark and what's recognisable; give it
  an idea, a system and finish). Start over only when asked.
- **What's fixed.** Name, logo, a colour, a typeface the company owns.
- **Where it'll be seen first.** A launch on X, a website, a deck, print.

## 3. The idea

Read `references/art-direction.md` before designing: it holds the bar and the reasons. Then write
`brand/direction.md`:

- What the product does, in one sentence.
- **The graphic idea** it becomes, and the **atom** that carries it (art-direction §2 has the move,
  with examples). Note the two other ideas you considered and why this one won.
- Palette: two neutrals and one to three accents, with hex values and roles.
- Type: one display family (and why: serif or grotesk), a text face, a mono; weights.
- The voice: three to five words, and two lines of copy written in it.
- The applications you'll design (at least six) and the board.
- **Decided**: what's settled with the user, added to as it's agreed, so a later session knows what
  not to reopen.

Show the user the idea and the atom before building everything, when they're around to answer.

## 4. Build the identity

Make `brand/`, copy `assets/set.html`, `assets/set.css` and `assets/generative.js` into it (never over
a set that's already there), and build in `brand/set.html`, following `references/applications.md`:

1. **Foundations**: the atom (SVG `<symbol>` or a generative layer), the tokens in `:root`, the fonts
   (Google Fonts or `@font-face`, licensed for the use).
2. **The brand book's pages**: cover, idea, atom, colour, type, and the mark when it's in scope (a
   wordmark in the display face, a symbol from the atom; it has to work at 16 px).
3. **Applications**: a web hero, a poster, social posts or slides, an icon set, a product card with
   the product's real copy and numbers, and whatever else suits it (tickets, a chart, merchandise).
   Each finished, each using the atom or unmistakably the brand.
4. **The board**: 6 to 12 of the applications as tiles on one 4096-wide picture.

## 5. Shoot, look, fix

```sh
node "$SKILL/scripts/shoot.mjs" brand/set.html        # every shot → brand/out/<id>.png at 2×
```

Open `brand/out/_sheet.png`, then the board and each application at full size, and go through
`references/review.md`. Fix every warning (`soft:` plates, fonts that fell back, and the labels it
flags: eyebrows, codes, years). Read `brand/out/_words.txt`, every word in the identity in one file,
and cut what nobody needs (`references/slop.md`). Two passes at least, then a cold read by fresh eyes
(review.md, "Slop").

## 6. The identity in motion

```sh
node "$SKILL/scripts/montage.mjs" brand/out/cover.png brand/out/web.png brand/out/poster.png … --each 0.3
node "$SKILL/scripts/film.mjs" brand/set.html --shot loop --seconds 6 --loop
```

A montage of the applications in hard cuts, and the atom moving as a loop (`applications.md`, "The
identity in motion"). Each film comes with a strip of 12 evenly spaced frames (`loop.strip.png`):
judge it there first. Films render frame by frame and take minutes, so work out a loop on stills
before filming it (`shoot.mjs --only loop --at 0.5`, every half second), and run films in the
background.

## 7. Hand over

Write `brand/tokens.css` (and `tokens.json`) with the final values. Export the mark, the atom and
the icons from the set as files, one per colourway (`mark.svg`, `mark-dark.svg`…), with PNGs for
favicons and app icons:

```sh
node "$SKILL/scripts/export.mjs" brand/set.html "#mark=brand/mark.svg" "#mark-dark=brand/mark-dark.svg" \
  "#atom=brand/atom.svg" "#app-icon=brand/app-icon.svg" --png 16,32,180,512
```

Look at the 16 px favicon: if it blurs, draw a version snapped to whole pixels and export that.
Then give the user: the idea in two lines, the files with their sizes, what's still a proposal, and
what would make it stronger. To show the product itself in the new identity, the showcase skill
renders it.

## Refine an identity already made

When there's an identity the user likes and wants better, the job is to improve it, not to design it
again.

- **It's the brief.** Read `brand/direction.md`, `brand/tokens.css` and `brand/set.html`. Don't
  re-derive the idea from the product's site, don't propose other ideas, and never copy the starter
  set over theirs.
- **What's settled stays**: the idea, the atom, the palette, the type, the mark, and anything on the
  direction's Decided list, unless the user names it. Changes go where they point.
- **Look before touching.** Shoot the set as it is (`shoot.mjs brand/set.html --out brand/out-before`)
  and go through `references/review.md` and `references/slop.md` on it. With the user's own asks
  first, that's the list of what to improve. Show it to them in a few lines when they're around.
- **Only the exports left** (tokens, mark files, rendered pages, no set): rebuild the set from them
  first, matching the renders, then improve it.
- Then as usual: build (step 4) on their set, shoot, look and fix (5), motion if it changed (6), and
  hand over (7) with the before and after of each frame that changed, and the Decided list brought
  up to date.

## Ground rules

- Original work only: nothing borrowed from another company's identity, and never another studio's
  name or work cited as the model.
- Real copy and data from the product; never lorem ipsum; no invented people in photographs. If the
  session has a connector to the product's own data, ask the user before reading from it; public
  pages are fine.
- Typefaces licensed for the use: open-source (Google Fonts) or ones the brand owns.
- Nothing in a frame a viewer doesn't need: no eyebrows, invented codes, stamped years, pills or
  ornaments (`references/slop.md`).
- Keep `brand/`: the set, the direction and the tokens are the source of the identity.

## Files

- `scripts/grab.mjs`: plates and brand facts from a URL. `scripts/shoot.mjs`: the set as 2× stills, a
  contact sheet, every word in `_words.txt`, and warnings (soft plates, fallback fonts, text cut or
  overlapping, near-bleeds, labels that read as slop).
  `scripts/montage.mjs`: hard-cut films. `scripts/film.mjs`: animated shots, filmed.
  `scripts/export.mjs`: SVGs and PNGs of the mark, the atom and the icons.
- `assets/set.html`: the brand book to start from. `assets/set.css`: the layout kit.
  `assets/generative.js`: rays, strands, grids, dot matrices, cells, and the helpers to write your own.
- `references/art-direction.md`: the bar and how to meet it. Read before designing.
- `references/applications.md`: every page and application, the board, motion, with markup.
- `references/review.md`: what to check before handing over.
- `references/slop.md`: what makes work look generated, and how to look for it.
