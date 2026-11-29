# showcase

An agent skill that renders existing work (brands, products, sites, apps, designs) into
studio-grade images and videos, without changing it. Ask your agent for "launch visuals for X", "a
board of everything we've made", "a hero shot of the dashboard" or "a short clip of the editor in
use", and it:

1. **grabs** sharp plates of the real work (a page, a component, a region, light and dark, put in a
   state worth showing first) and reads the brand from it: colours, typefaces, radius, logo;
2. **directs**: the brand as found, a shot list, the films, written down;
3. **builds a set**: an HTML page of shots at exact sizes, from a flat kit of fields, plates, boards
   and compositions, in the brand's own colours and type;
4. **shoots** every shot at 2× (3840×2160 for 16:9, 4096 wide for a board) and reviews the contact
   sheet, fixing what doesn't meet the bar, twice or more;
5. **films**: montages in hard cuts, and walkthroughs of the live product with
   [Closeup](https://cesarvenzac.com/closeup)'s drawn cursor and a camera that closes in on clicks,
   laid into a designed frame.

Render, don't rebrand: to design the brand itself, use the [identity](../identity) skill.

## Needs

- Node 18 or later
- Playwright with Chromium: `npm i -D playwright && npx playwright install chromium`
- ffmpeg, for films: `brew install ffmpeg` or `apt install ffmpeg`

Closeup is fetched from npm on first use unless the project already has it.

## The scripts on their own

```sh
node scripts/grab.mjs https://example.com --selector ".card" --scale 4 --out showcase/plates/card.png
node scripts/shoot.mjs showcase/set.html
node scripts/montage.mjs showcase/out/board.png showcase/out/hero.png showcase/out/detail.png --each 0.3
node scripts/film.mjs https://example.com --pick "#app" --moves walk.json --zoom 1.5 --into showcase/set.html --slot walk
```

Each prints its options when run without arguments. [SKILL.md](SKILL.md) is the agent's guide;
[references/](references) holds the art direction, the compositions, motion and the review list.
