# Slop

What an agent adds to a design when nobody decided it: things that look like design and say
nothing. Each one is cheap to make, and together they're how people spot generated work at a
glance. One test covers all of them: **cover the thing with your thumb**. If the frame loses nothing
a viewer needs, it goes. Cutting is the fix nine times in ten; swapping one ornament for another
isn't a fix.

The brand's own isn't slop. A pill, a gradient or a line of mono capitals that the brand's site or
product really uses belongs to the brand: showcase keeps it, identity can choose to keep or drop it.
Check where a thing came from before cutting it, and say which tells you kept and why.

## Contents

1. Labels
2. Words
3. Type
4. Colour and surface
5. Containers and furniture
6. Brand books
7. Motion
8. How to look

## 1. Labels

The commonest tell, and the one people name first. **Default: no label.** A label is there only
when a viewer needs it to read something else: the unit or name of a number (`MB`, `BEFORE`,
`VISITS THIS WEEK` over its figure), an axis, the name of the file a tool is working on, a price's
period, a swatch's name and value on the colour page, the date and place on a ticket. Anything else
in small capitals is furniture.

- **Eyebrows.** A small line in capitals over a headline: `OPENING SOON`, `HOW IT WORKS`,
  `THE IDEA`, `INTRODUCING X`, `FEATURES`. The headline already says it. If the fact matters (it's
  not out yet), say it in the line, the lede or the button ("Join the waitlist").
- **A label in every tile's corner.** The same furniture repeated across a board is a template,
  not a system.
- **Tags strung with dots**: `BRAND · IDENTITY · 2026`, `AGENTS · BETA · CONNECT`, `ICONS · 7 × 7`.
  Three tags say less than one fact.
- **Invented facts.** Codes and serials (`KEY-7F3A······91C2`), invoice and reference numbers
  (`INV 0418`, `REF 22`), figure numbers (`FIG. 1.30`), versions the product doesn't have,
  coordinates, timestamps, `EST. 2024`, `YOURS SINCE MARCH 2026`. Put there to look technical or
  "real"; a viewer reads them as filler.
- **The year stamped** on covers, posters and tiles. Keep a date only when it's the news: an event,
  a release.
- **Naming what's in plain sight**: `ICONS` over icons, `LOGO` under the logo, `PALETTE` over
  swatches, `THE TEAM` over a photograph of the team.
- **Bullets and status dots** before a label (a coloured square, a pulsing dot, `●`), and captions
  under every icon on a board.
- **Corner furniture**: a URL in one corner, a tagline in the other, a page number in a third, on
  every frame.

shoot.mjs and `grab.mjs --words` flag the eyebrows, codes, years and strung tags they can see, and
list every word in `_words.txt`; the rest need a look.

## 2. Words

- **The generated cadence.** Two short sentences in counterpoint ("Ship faster. Stress less."
  "Agents draft. You decide."); three fragments ("Fast. Private. Free."); "Not X, but Y"; "No X.
  No Y. Just Z."; "X, reimagined"; "Where X meets Y"; "The future of X"; "Built for X"; "Everything
  you need to X".
- **The vocabulary**: elevate, unlock, empower, seamless, effortless, supercharge, streamline,
  next-level, game-changing, magic, delightful, robust, blazing fast; "your" in every line.
- **Punctuation**: an em dash or an ellipsis in a headline, an exclamation mark, Title Case
  Headlines, a sparkle (✨) or any emoji used as an icon, an arrow (→) after every link and button.
- **Invented proof**: testimonials and the people who said them, "Trusted by 10,000 teams", logo
  walls of customers, "99.9%", "10× faster", ratings, growth percentages nobody measured.
- **Lorem ipsum**, "Your headline here", placeholder names (Jane Doe, Acme), `you@example.com` left
  in the finished frame where a real field would hold a real value.

The brand's own line stays even when it fits a pattern: say so to the user rather than rewrite it.
Lines written new are written in the brand's voice, and flagged as new.

## 3. Type

- An italic word for emphasis in a headline, or a serif italic dropped into a sans line.
- Text filled with a gradient; text with a glow or a shadow.
- Tracking pulled tight past optical on display, or every small line set in tracked-out capitals.
- A fashionable display face that isn't the brand's.
- More than four type sizes in one frame; three greys of body text.
- Everything centred: a centred label over a centred headline over a centred lede over two centred
  buttons, on every frame.

## 4. Colour and surface

- A purple-to-blue gradient, aurora blobs, blurred orbs, a mesh behind everything.
- Glass: blurred translucent panels, white at 5 percent on dark.
- Glows, drop shadows on every card, inner shadows, a soft shadow under flat UI.
- One colour at several opacities standing in for a palette; grey text on a grey field.
- Dark mode with one neon accent, to look technical.
- Grain, noise, a dot grid or a line grid laid under a frame because it was empty, not because the
  brand draws grids.

## 5. Containers and furniture

- A card round everything, a border round every card, the same radius on every corner of the page.
- Three cards in a row, each an icon, a title and two lines (the feature grid); numbered steps
  `01 02 03`.
- Pills, chips and badges as decoration: `New`, `Beta`, `✦ AI`, `v2.0`, a row of tags.
- Ornaments: sparkles, asterisks, plus signs, crosshairs, registration marks, corner brackets,
  arrows pointing at nothing, construction circles over a mark that wasn't built that way.
- Fake chrome: browser windows with traffic lights, terminal windows, code for a product that isn't
  code, a phone or laptop mockup standing in for an idea, 3D tilts, floating screens.
- Tickers and marquees, "scroll" cues, hairlines between every element.
- A bento of cards each holding an icon and a sentence. (A board's tiles are different: each is a
  finished application.)

## 6. Brand books

- Pages that explain instead of showing: values ("Bold. Honest. Human."), mood words with no
  consequence, meanings attached to shapes after the fact ("the three circles stand for…").
- Do and don't pages full of invented misuses.
- Merchandise mockups (tote bags, caps, mugs) standing in for applications the brand will use.
- Every page with the same header strip, section number and page count.

## 7. Motion

- Every element fading in and sliding up, staggered; springs that bounce; parallax.
- Counters counting up to numbers that aren't real; typing effects; pulsing glows.
- A loop that moves but doesn't say the idea.

## 8. How to look

1. **Cold, first.** Look at the contact sheet as a stranger before opening the source. Name the
   first three things the eye lands on in each frame. If one is a label, an ornament or a container,
   it's taking attention from the work.
2. **Every word.** Read `_words.txt` (shoot.mjs) or `<plate>.words.txt` (`grab.mjs --words`) top to
   bottom. For each line, say who needs it. Strike the ones nobody needs.
3. **The thumb test** on every element that isn't the work itself.
4. **Count**, per frame: labels, type sizes, colours, radii, borders, shadows. Each count higher
   than the frame needs is a place to cut.
5. **Cut first.** Then look again: the frame usually needs nothing back. Where it does, it wants
   more space, a bigger line or the work larger, never a new ornament.
6. **Shoot again** and put before and after side by side. A cleaner frame looks emptier for a
   second and better from then on.

Fresh eyes find more than the maker's. Where the agent can start a subagent, hand it only the
rendered pictures, the words file and this list, not the source, the direction or the conversation,
and ask for every tell with where it is. Then decide each one against the brand's own.
