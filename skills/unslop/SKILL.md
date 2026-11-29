---
name: unslop
description: Finds and cuts AI slop from visual work - eyebrow labels over headlines, invented serials, codes and years, tags strung with dots, pills and badges, a card round everything, gradients, glass and glows, fake browser and terminal chrome, numbered steps, generated taglines - in a website, a landing page, an app screen, a deck, posters, a board, a brand identity or a set of launch images. Reads the work cold, as pictures and words, lists every tell with where it is, checks what's the brand's own, cuts the rest from the source, and shows before and after. Use it whenever something looks AI-made, generic, templated, cluttered or "too much", when someone asks to clean up, declutter, simplify or polish a design, or for a second look before shipping visuals an agent made, even if they never say "slop". It removes and simplifies; to redesign a brand use the identity skill, to present work the showcase skill.
compatibility: Node 18+ and Playwright with Chromium (npx playwright install chromium) to render pages and sets; ffmpeg to cut handed pictures and films into pieces to read.
---

# Unslop

Slop is what an agent adds when nobody decided it: things that look like design and say nothing. A
line of small capitals over every headline, a serial number on a card that has none, the year in a
corner, a pill that says "New", a gradient behind it all. Each is cheap, and together they're how
people tell generated work at a glance. This skill finds them in finished work and takes them out.
It cuts and simplifies; it doesn't redesign.

The tells, by kind, and how to look for them are in `references/slop.md`: read it before looking.
Paths are relative to this skill's directory; call it `$SKILL` in commands.

Which steps run depends on what you have:

- **The source** (a set, a site's code, a deck's file): every step.
- **Pictures only**, or work you can't edit (a live site with no code here): steps 1 to 3, ending
  with `findings.md`; the fixes are listed, not made.
- **A cold read for another agent** (you were handed pictures and asked for findings): steps 1 and
  2, then return the list as text. The agent that asked sorts it and writes it down.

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

shoot.mjs gives every frame, a contact sheet (`_sheet.png`) and every word in `_words.txt`. Both
scripts warn about the labels they can see (eyebrows, codes, years, strung tags): each warning is a
finding to judge, not a verdict.

**Pictures someone hands you** (exports, screenshots, a deck as images, GIFs, videos) go into
`unslop/before/` as they are. A board's labels are a few pixels high, too small to read whole, so
cut them into pieces:

```sh
node "$SKILL/scripts/look.mjs" unslop/before --out unslop/look
```

Large stills become tiles at their own resolution; a GIF or a video becomes a strip of 12 frames and
the frames themselves. Read every piece, and write `unslop/before/_words.txt` yourself as you go:
every word, picture by picture, the small capitals marked as labels.

Then find the **source**, if there is one, without reading it yet: the set, the components that
render the page (search the repo for the words in the words file), the deck's file. That's where the
fixes go.

## 2. Read it cold

Before opening the source, the brief or the conversation that made the work, look at it as a
stranger would: the contact sheet or each picture at feed size, then the pieces at full size. Then
go through `references/slop.md` on every frame, and above all its last section, "How to look": every
word, the thumb test, is it true, the counts. Note each tell: the picture, the thing (quote its
words, or say what it is and where it sits), and which section of slop.md it is.

From a strip you can judge what a film shows (labels on every frame, a frame that can't be read at
its size, whether the motion says the idea), not how it moves: easing, bounce and staggered
entrances need the film itself, watched.

## 3. The brand's own, or added

Before cutting anything, check where each finding came from. The brand's own stays: its lines, the
labels and codes its real product shows, its own gradient or pills, screenshots of its real UI
(never retouched). What counts as evidence, best first:

- the product itself (a demo account, a local run), its source, or the code its site ships (a
  site's scripts show how it writes a key, a date, a price);
- its public pages (`grab.mjs <url> --brand --words`), its guidelines, `brand/direction.md`;
- the brand's other work handed to you alongside.

When none of these settles it (the product is behind a sign-in, say), mark it **unverified: ask**
rather than guess either way. If one of the brand's own lines or labels reads as generated, keep it
and tell the user; whether to change it is theirs to decide. Check, too, whether a line is the
brand's own *shortened*: a sentence cut down into a slogan ("It reads your site and writes drafts;
you publish." becoming "Agents draft. You publish.") goes back to the original.

Now write `unslop/findings.md`, picture by picture, most costly first: what takes the eye from the
work, what repeats across frames, what reads most generated, and anything untrue, before the rest.
One line per tell: where, the thing, the slop.md section, and the fix, most often "cut". Mark what
stays and why (**kept**: the brand's own, or a label a reader needs), what you could argue either
way (**judgment**), and what's **unverified**.

## 4. Cut, then look again

Edit the source. **Cut first**, then look at what's left: usually the frame needs nothing back.
Where it does, it wants more space, a bigger line or the work shown larger, never a new ornament.

- Don't replace a cut label with another, or one invented number with another.
- If a cut label said something a reader needs (it isn't out yet), say it in the line, the lede or
  the button.
- Don't redesign. The idea, palette, type, layout system and words that are the brand's stay; a
  change bigger than cutting and simplifying is a proposal for the user (or the identity skill's
  work). Judgments and unverified findings go to the user, not into the cut.

Render again into `unslop/after/`, with the same commands and names, and go through slop.md once
more on the new pictures: each cut uncovers the next layer. Two passes at least.

## 5. Before and after

```sh
node "$SKILL/scripts/compare.mjs" unslop/before unslop/after --out unslop/compare
```

Each pair side by side, before on the left, and `_compare.png` with all of them. Hand over: what was
cut and changed (from `findings.md`), what was kept and why, the judgments and unverified findings
for the user to decide, and the compare pictures.

## Ground rules

- Cut, don't decorate: nothing added to replace what went.
- The brand's own is never slop; the product's real screens are never retouched.
- No invented content of any kind: no number, name, quote or code, even to fill a gap a cut left.

## Files

- `references/slop.md`: the tells, by kind, and how to look. Read it first.
- `scripts/grab.mjs`: a page as a picture (any viewport, light or dark, a part of it), `--words` for
  every word on it and warnings about its labels.
- `scripts/shoot.mjs`: a set's frames as stills, a contact sheet, `_words.txt`, warnings.
- `scripts/look.mjs`: handed pictures cut into tiles to read, films into a strip and frames.
- `scripts/compare.mjs`: before and after, side by side.
