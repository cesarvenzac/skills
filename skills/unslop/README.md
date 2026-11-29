# unslop

An agent skill that finds and cuts AI slop from visual work: the line of small capitals over every
headline, the invented serial on a card, the year in a corner, words strung with dots, pills and
badges, a card round everything, gradients, glass and glows, fake browser chrome, generated
taglines. Ask your agent to "unslop this", "clean up the landing page", "this looks AI-made, fix
it" or "give the launch visuals a second look", and it:

1. **renders** the work as people see it (a page at desktop and phone size, a set of frames, or the
   pictures you give it, cut into tiles small type can be read in) and lists every word on it,
   labels marked;
2. **reads it cold**, as a stranger, before opening the source, against a list of tells by kind:
   labels, words, type, colour, containers, brand books, motion;
3. **sorts** what's the brand's own (it stays) from what was added (it goes), checking the product,
   its site and the code it ships, and asking where none of them settles it;
4. **cuts** it from the source, looks again, and cuts the next layer;
5. **shows** before and after side by side, with what was cut, what was kept and why.

It removes and simplifies; it doesn't redesign. The [identity](../identity) and
[showcase](../showcase) skills carry the same list and run the same checks on their own work.

## Needs

- Node 18 or later
- Playwright with Chromium, to render pages and sets: `npm i -D playwright && npx playwright install chromium`
- ffmpeg, to cut handed pictures and films into pieces: `brew install ffmpeg` or `apt install ffmpeg`

## The scripts on their own

```sh
node scripts/grab.mjs https://example.com --full --words --out unslop/before/home.png
node scripts/shoot.mjs brand/set.html --out unslop/before
node scripts/look.mjs unslop/before --out unslop/look
node scripts/compare.mjs unslop/before unslop/after --out unslop/compare
```

Each prints its options when run without arguments. [SKILL.md](SKILL.md) is the agent's guide;
[references/slop.md](references/slop.md) is the list of tells.
