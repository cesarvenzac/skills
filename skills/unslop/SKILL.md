---
name: unslop
description: Finds and cuts AI slop from visual work - eyebrow labels over headlines, invented serials, codes and years, tags strung with dots, pills and badges, a card round everything, gradients, glass and glows, fake browser and terminal chrome, numbered steps, generated taglines - in a website, a landing page, an app screen, a deck, posters, a board, a brand identity or a set of launch images. Reads the work cold, as pictures and words, lists every tell with where it is, cuts it from the source, and shows before and after. Use it whenever something looks AI-made, generic, templated, cluttered or "too much", when someone asks to clean up, declutter, simplify or polish a design, or for a second look before shipping visuals an agent made, even if they never say "slop". It removes and simplifies; to redesign a brand use the identity skill, to present work the showcase skill.
compatibility: Node 18+ and Playwright with Chromium (npx playwright install chromium) to render pages and sets; pictures alone need neither.
---

# Unslop

Slop is what an agent adds when nobody decided it: things that look like design and say nothing. A
line of small capitals over every headline, a serial number on a card that has none, the year in a
corner, a pill that says "New", a gradient behind it all. Each is cheap, and together they're how
people tell generated work at a glance. This skill finds them in finished work and takes them out.
It cuts and simplifies; it doesn't redesign.

The tells, by kind, and how to look for them are in `references/slop.md`: read it before looking.
Paths are relative to this skill's directory; call it `$SKILL` in commands.

## 1. The work, as pictures and words

Make `unslop/` in the project (or the current folder) and get the work as people see it, into
`unslop/before/`:

```sh
# A page: a URL, a local dev server, an HTML file. --words lists every word on it, labels marked.
node "$SKILL/scripts/grab.mjs" https://example.com --full --words --out unslop/before/home.png
node "$SKILL/scripts/grab.mjs" https://example.com --viewport 390x844 --scale 3 --full --words --out unslop/before/home-phone.png

# A set made by the showcase or identity skill (an HTML page of [data-shot] sections):
node "$SKILL/scripts/shoot.mjs" brand/set.html --out unslop/before
```

shoot.mjs gives every frame, a contact sheet (`_sheet.png`) and every word in `_words.txt`. Pictures
someone hands you (exports, screenshots, a deck as images) go into `unslop/before/` as they are; read
their words yourself. Both scripts warn about the labels they can see (eyebrows, codes, years,
strung tags): each warning is a finding to judge.

Then find the **source**, if there is one, without reading it yet: the set, the components that
render the page (search the repo for the words in the words file), the deck's file. That's where the
fixes go.

## 2. Read it cold

Before opening the source, the brief or the conversation that made the work, look at it as a
stranger would: the contact sheet or each picture at feed size, then at full size. For each frame,
say what it's for and the first three things the eye lands on. Then go through `references/slop.md`
section by section on every frame, and read the words file top to bottom, asking of each line who
needs it.

Write `unslop/findings.md`, one line per tell: the frame, the thing (quote its words), which tell
(the section of slop.md), and the fix, most often "cut". Put first what costs the work most.

Handed only pictures and asked for findings (a cold read for another agent): stop here and return
the list.

## 3. The brand's own, or added

Before cutting, check where each finding came from. The brand's own stays: its tagline, the labels
its real product shows, its own gradient or pills, screenshots of its real UI (never retouched).
Look at its site (`grab.mjs <url> --brand`), its product, its guidelines or `brand/direction.md`.
Mark those "kept: the brand's own". If one of the brand's own lines reads as generated, tell the
user rather than rewrite it. What's left was added by whoever made the frames, and goes.

## 4. Cut, then look again

Edit the source. **Cut first**, then look at what's left: usually the frame needs nothing back.
Where it does, it wants more space, a bigger line or the work shown larger, never a new ornament.

- Don't replace a cut label with another, or one invented number with another.
- If a cut label said something a reader needs (it isn't out yet), say it in the line, the lede or
  the button.
- Don't redesign. The idea, palette, type, layout system and words that are the brand's stay; a
  change bigger than cutting and simplifying is a proposal for the user (or the identity skill's
  work).
- What you can't edit (a live site with no source here, pictures only): list the fixes instead.

Render again into `unslop/after/`, with the same commands and names, and go through slop.md once
more on the new pictures: each cut uncovers the next layer. Two passes at least.

## 5. Before and after

```sh
node "$SKILL/scripts/compare.mjs" unslop/before unslop/after --out unslop/compare
```

Each pair side by side, before on the left, and `_compare.png` with all of them. Hand over: what was
cut and changed (from `findings.md`), what was kept and why (the brand's own, a label a reader
needs), what's left for the user to decide (their own lines that read as generated, bigger changes),
and the compare pictures.

## Ground rules

- Cut, don't decorate: nothing added to replace what went.
- The brand's own is never slop; the product's real screens are never retouched.
- No invented content of any kind: no number, name, quote or code, even to fill a gap a cut left.

## Files

- `references/slop.md`: the tells, by kind, and how to look. Read it first.
- `scripts/grab.mjs`: a page as a picture (any viewport, light or dark, a part of it), `--words` for
  every word on it and warnings about its labels.
- `scripts/shoot.mjs`: a set's frames as stills, a contact sheet, `_words.txt`, warnings.
- `scripts/compare.mjs`: before and after, side by side.
