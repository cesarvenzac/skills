# Review

Nothing leaves without being looked at. After every shoot, read `out/_sheet.png` (the whole series
at the size a feed shows it, films by their posters), then each shot at full size. Judge it as the
person scrolling past, then as the designer who'd post it. Fix, shoot again. Two passes at least;
most good series take three.

## Faithful

- **The brand's own.** Every colour, typeface, logo and graphic in a frame comes from the brand. Name
  where each came from if you can't see it at once (`brand.json`, the repo, the site).
- **The product as it is.** Real screens, real copy, real numbers, real states. Nothing retouched,
  nothing invented, no feature it doesn't have.
- **Its words.** Headlines are the brand's own lines, or flagged as new copy.

## At feed size (the contact sheet)

- **The one idea.** Say what each frame shows in a few words. If you can't, it has two: split it.
- **Legible.** The work's key text and any headline read at this size (key text 3cqmin or more).
  Grey lines mean crop closer or cut the frame.
- **Hook.** The first frame would stop a thumb: the board, or the best product moment.
- **One series.** The same margins, type, radius and treatment; fields and density varied on purpose.
- **Centre-safe**, for frames posted two to four to a tweet: subject and text inside the middle
  70 percent. A frame posted alone can use its edges.

## At full size (each shot)

- **Sharp and clean.** No warnings from shoot.mjs: soft plates, fallback fonts, text cut by an edge or
  overlapping other text, pictures cut by only a little, an `<svg>` fallen back to 150 px. Then zoom
  in on the plates' type: it can't read inside pictures.
- **Fonts.** No `font … isn't available` warnings.
- **Edges.** On the margin, or bled off by 15 percent or more. Nothing almost touches an edge; on a
  board, nothing important in the part of a tile the edge cuts.
- **Clean plates.** No scrollbars, cookie banners, focus rings, half-loaded images, debug bars, or a
  frame inside a frame (an element's own border inside the plate's).
- **Flat and honest.** No shadows, glows, gradients, devices or tilts the series didn't choose.

## Slop

Go through `slop.md` on every frame, keeping in mind what's the brand's own (`brand.json`, its
site, its product): that stays. What the series added (the frame, the field, captions, labels,
words) has to pass. Read `out/_words.txt` and ask of every line you added who needs it. Then get a
cold read: where you can start a subagent, give it only `out/_sheet.png`, the full-size stills,
`out/_words.txt` and `slop.md`, and ask for every tell with where it is. Cut what it finds that
isn't the brand's own.

## Saying what's done

Give each file's path and size, one line on what each frame is for, what was missing from the brand
(a logo file, a dark version) and how you handled it, and what would make the series better.
Don't call a series final while a check above fails; say which fails and why.
