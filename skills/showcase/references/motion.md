# Motion

Two tools. `scripts/montage.mjs` cuts stills and clips into a film of hard cuts: the most common way
work is shown in motion, and quick to make. `scripts/film.mjs` films with Closeup
(`@cesarvenzac/closeup`). Closeup holds
the page's clock and makes the take a frame at a time, so the motion is perfectly even however
slow the machine; it draws a macOS-like cursor that plays scripted moves at a hand's pace, and its
camera can close in on each click and on typing, the close-up drawn sharp (the page is enlarged,
never the video). film.mjs films at 2× and scales down, so takes are crisp at 1080p.

## Contents

1. Four kinds of film
2. Montage
3. Loops
4. Reveals
5. Walkthroughs of the real product
6. Moves
7. Timing and easing
8. Checking a film
9. Formats

## 1. Four kinds of film

| kind | what moves | from | length |
| --- | --- | --- | --- |
| **Montage** | the frames of the series (screens, pages, the board, the logo) in hard cuts | stills and clips, `montage.mjs` | 2 to 4 s |
| **Walkthrough** | the real product, used by the cursor, the camera closing in | the product's URL (or a dev server), laid into a set slot | 8 to 15 s |
| **Loop** | something that already moves in the brand (its animated mark, a live element) | a shot of the set, no cursor | 4 to 8 s, joins seamlessly |
| **Reveal** | the frame's parts arriving, then holding | a shot of the set | 4 to 6 s |

A launch post is often a walkthrough plus stills, or a montage of the series.

## 2. Montage

Cuts every 0.25 to 0.4 s (`--each 0.3`), the last frame held a little longer (`--hold 0.8`), 2 to 4
seconds in all, at 60 fps: 1920×1080 by default (what X and most feeds play), `--size 3840x2160`
for a website, a portfolio or a deck. The rhythm does the work: frames that each read in a glance
(one idea, big), alternating fields (light, dark, accent), the logo or the board last.

```sh
node montage.mjs out/home.png out/editor.png out/detail.png out/walk.mp4:2 out/board.png --each 0.3 --hold 0.9
```

- Each still is fitted to the film: filled edge to edge when its shape is close to 16:9, otherwise
  shown whole on `--bg` with a margin (a poster, a board). `--fit cover` or `--fit contain` forces one
  for all. Frames shot at 16:9 fill the screen: the strongest montages are mostly those.
- A clip goes in whole, for the seconds after a colon (`walk.mp4:2`), or from a time after an @
  (`walk.mp4@3.5:2`: two seconds from 3.5 s).
- Cutting the same frames again at another pace takes seconds: try 0.25, 0.3 and 0.4.

## 3. Loops

Motion as a change of state, not decoration: something already in the brand moving (its mark's
animation, a live element of the product), or a frame breathing slowly.

- Animate with CSS `@keyframes … infinite`. Every animation in the shot must have a
  period that divides the film's length: a 6 s film takes periods of 1, 1.5, 2, 3 and 6 s.
- Film with `--seconds` set to that length and `--loop`. film.mjs drives the set's animations
  from Closeup's clock, frame by frame: the film's first frame is animation time 0, the same
  moment shoot.mjs shoots as the still, and a whole number of periods later the last frame runs
  into the first.
- No entrance animations (`.in`) in a loop: they play once and break the join. To stagger loops
  (the same motion passing along a row), offset them with **negative** `animation-delay`
  (`-0.2s`, `-0.4s`…): they're already under way at time 0, so the join holds. A positive delay
  holds the start back and breaks it.
- Ease loops with `var(--ease-in-out)` or keyframes that rest at both ends; linear only for
  continuous rotation or scrolling patterns.
- Grain is noise, and noise is what GIFs compress worst: a grained 6 s loop makes a 5 MB GIF.
  For a GIF, film a copy of the shot with `--grain: 0`; keep the grain in the MP4.

```sh
node film.mjs showcase/set.html --shot mark --seconds 6 --loop --gif
```

## 4. Reveals

The composition arriving: plates rising into place on a spring, the headline after, then a hold.

- Put `.in` on what arrives (rises 4cqh and settles on `--spring` in 0.9 s) or `.in-fade`;
  stagger with `--d` (0.06 to 0.12 s apart). Two or three things arriving, not ten.
- Hold the finished frame at least 1.5 s: film with `--seconds` = last arrival + 2.
- The first frame is animation time 0: empty, if everything arrives. Many feeds show the first
  frame as the thumbnail: post a still alongside, or make a `--poster` from the end.

## 5. Walkthroughs of the real product

Film the product itself (a deployed URL, or `http://localhost:3000` from the project's dev
server) with the cursor using it, then lay the footage into a designed shot:

```sh
node film.mjs https://app.example.com/demo --pick "#composer" --moves showcase/walk.moves.json \
  --zoom 1.5 --into showcase/set.html --slot walk --poster 4
```

- `--pick` is the element filmed: the part of the product that tells the story, not the whole
  page. `--padding 0.06` leaves a little room round it, and takes in whatever surrounds it. A
  border of the element's own, or of its container, shows as a frame inside the slot's: pick the
  element inside it, keep `--padding` small, or take the border off for the film with
  `--css ".card{border:0}"` (or `--hide` what intrudes).
- `--keep-raw` keeps the take (`out/<slot>.raw.mp4`). To try the footage in a changed set (another
  headline, field or slot size) without filming again:
  `node film.mjs --take showcase/out/walk.raw.mp4 --into showcase/set.html --slot walk` (seconds).
- `--zoom 1.5` closes in on each click and on typing, then draws back; `2` for small targets;
  `1` for none. The point clicked stays where it is in the frame as the camera closes in, so a
  click near the frame's edge is filmed half cut off: keep targets in the middle two thirds of
  the picked element (pick a larger element, or scroll the target toward the middle first).
- `--viewport` (1440x900) is the page's layout size. Closeup enlarges the page round the pick until
  it fills the window, then captures at 2×: a small pick comes out three or four times its size, so
  it stays sharp. film.mjs scrolls the pick into view first.
- For a 4K montage, re-lay the kept take at 4K (`--take out/walk.raw.mp4 --into … --slot walk
  --size 3840x2160 --out out/walk-4k.mp4`) and cut from it (`out/walk-4k.mp4@3:2`, two seconds from 3 s).
- In the set, the slot shot is an ordinary composition with a `.plate.slot` where the footage
  goes, its `--aspect` set to the picked element's width / height (film.mjs reports both).
- One story per film: three to five actions that show one thing the product does. The film
  starts from a page that's already in its state: `--files "input[type=file]=demo.mp4"` loads a
  file into a tool, `--prepare state.mjs` runs Playwright steps first (log in, open the right
  view, seed data), `--ready ".preview"` waits for the result to show. What the viewer should
  see happen goes in the moves; everything before it goes in the preparation.
- Sites that check `event.isTrusted` ignore scripted events; CSS `:hover` rules are copied so
  hover styles still show.
- Be honest about time. Closeup holds the page's clock, but work that runs off it (a worker, the
  network, a WASM encoder) goes on at its real pace, so a 30-second job can finish in 2 seconds
  of film. If speed is part of what the film claims, say nothing about speed, or film it live.
- Animated GIF, WebP and PNG pictures play on the browser's own time, which Closeup doesn't hold:
  film.mjs decodes each one on the page (and any that appears during the take) and plays its frames
  on the film's clock, so they don't race or strobe. Video elements Closeup holds itself.
- The picked element is framed from its size when the take starts. If something appears inside it
  and makes it grow (a result below a button), fix its size for the film
  (`--css "#tool{min-height:870px}"`); film.mjs warns when it grew.
- Code of your own that runs during a take (`--prepare` sets it up) must size things from layout
  (`getComputedStyle`, `offsetWidth`), not from `getBoundingClientRect()`: the camera scales the page
  while it's close, and the measured boxes with it.

A concept that doesn't exist as a product yet can be built as live HTML inside a set shot and
filmed with `--shot … --moves`: the cursor clicks and types into it the same way.

## 6. Moves

A JSON file, its points written so you never compute pixels:

```json
{
  "start": [0.78, 0.9],
  "moves": [
    { "to": "button.like", "do": "click", "hover": 0.3, "wait": 0.8 },
    { "to": "input[name=title]", "do": "type", "text": "Nimbus", "wait": 1.2 },
    { "to": { "selector": ".list", "u": 0.5, "v": 0.8 }, "do": "scroll", "by": 480, "wait": 0.6 },
    { "to": [0.5, 0.5], "wait": 1 }
  ]
}
```

- A point is a CSS selector (its centre; the point follows the element if layout moves),
  `{ "selector", "u", "v" }` (0 to 1 across and down its box), `[u, v]` (a share of the filmed
  element), or `{ "x", "y" }` in page pixels.
- A selector is looked for again as its move starts, so a move can go to something that only
  appears during the take (a result, a download button); film.mjs says which ones it couldn't
  find before filming. Leave the move before it a `wait` long enough for it to appear.
- `do`: `move` (just go there and rest: hovering), `click`, `type` (clicks, then types `text`
  into what that focused, a character at a time), `scroll` (`by` page pixels, down when
  positive; a scroller under the point scrolls, else the page).
- `hover`: seconds resting before acting, to show the hover state. `wait`: seconds after.
  `duration`: seconds the move takes (otherwise a hand's pace, Fitts's law).
- `start`: where the cursor is on the first frame (default `[0.78, 0.9]`, low right).
- A script drawn in Closeup's own editor (⌥⇧C on a page with Closeup installed, then Export) is
  read as is: pass its JSON to `--moves`.

## 7. Timing and easing

- After each action, wait 0.6 to 1.2 s for its result to land; end on the result with 1 s or more.
- Type short text (under 20 characters): typing is slow to watch.
- Durations: things arriving 0.6 to 0.9 s, fades 0.4 to 0.8 s, loops 3 to 8 s per period.
- Easing: `--spring` for arrivals (settles with a 1% overshoot), `--ease-out` for fades,
  `--ease-in-out` for loops. Never the browser's default `ease`; never bounce.
- Closeup rests 0.6 s before the first move and 0.8 s after the last. A film of a set without
  moves (a loop, a reveal) is cut to `--seconds` from after the first rest; a film with moves
  keeps both rests.

## 8. Checking a film

Look at it before handing it over. film.mjs and montage.mjs write a strip of 12 frames, evenly
spaced, beside every film (`walk.strip.png`): open it first. Every frame should be a good still;
dead holds, clutter and drift show at once. For a closer look, pull single frames:

```sh
ffmpeg -v error -ss 0 -i out/walk.mp4 -frames:v 1 out/_check-0.png
ffmpeg -v error -ss 3 -i out/walk.mp4 -frames:v 1 out/_check-3.png
ffmpeg -v error -sseof -0.05 -i out/walk.mp4 -frames:v 1 out/_check-end.png
```

- Each action visibly lands (the like fills, the text appears) and the camera frames it.
- For a loop, the first and last frames match (compare `_check-0` and `_check-end`).
- No half-loaded state, cookie banner or scrollbar in any frame.
- Rendering takes 20 to 45 seconds of work per second of film (a light set at the low end, a
  real product page at the high end), so a 12-second walkthrough can take 9 minutes. Run takes in
  the background with a long timeout, get the moves right on a short take first, and use `--take`
  to re-lay footage rather than filming it again.

## 9. Formats

- **MP4** (always): H.264, yuv420p, 60 fps, faststart, silent, at the shot's size (1920×1080 for a
  16:9 shot) or `--size`. What X, LinkedIn, Slack and decks take.
- `--gif`: 24 fps, up to 960 wide, one palette per take: for READMEs and docs.
- `--webm`: VP9, for a website's `<video>`.
- `--poster 2.5`: a PNG of the frame at 2.5 s: the thumbnail, or a still for the series.
