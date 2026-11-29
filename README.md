# Skills

Agent skills by [César Venzac](https://cesarvenzac.com): instructions, scripts and assets an
agent loads when a task calls for them. They follow the open
[Agent Skills](https://agentskills.io) format, so they work in Claude Code, on Claude.ai and in
other agents that read it.

| Skill | What it does |
| --- | --- |
| [showcase](skills/showcase) | Renders existing work (a brand, a product, a site, a design) into studio-grade images and videos without changing it: boards of everything a brand has made, single frames, close-ups, montages in hard cuts, and walkthroughs of the live product filmed with [Closeup](https://cesarvenzac.com/closeup). |
| [identity](skills/identity) | Designs a brand identity system, evolves one, or refines one made before: a graphic idea from what the product does, an atom, a palette, type, a dozen finished applications, a board, the identity in motion, tokens and a brand book. |
| [unslop](skills/unslop) | Finds and cuts AI slop from visual work (a site, a deck, a board, an identity, launch images): eyebrow labels, invented codes and years, pills, cards round everything, gradients, glass, fake chrome, generated taglines. Reads it cold, cuts from the source, shows before and after. |

They work together: identity designs the brand, showcase presents the work in it, and unslop takes
out what nobody decided. The first two carry unslop's list of tells and check their own work
against it.

### Made with showcase

Launch visuals for [Deisk](https://cesarvenzac.com/work/deisk) and
[Brume](https://cesarvenzac.com/work/brume), each made by an agent given only the skill and "make
the launch visuals for X". Nothing redesigned: their own colours, typefaces, marks, words and
product.

![Deisk: its own blue, its mark, its Home screen with three sites and their visits](docs/showcase/deisk-home.jpg)

![A board of everything Deisk has made: the mark, the app, the mark's construction, the site plan](docs/showcase/deisk-board.jpg)

![Deisk's launch film: hard cuts through the frames, then its staff badges moving](docs/showcase/deisk-launch.gif)

![A board of everything Brume has made: its mark, dot alphabet, tool icons, Video to GIF in use, palette and patterns](docs/showcase/brume-board.jpg)

![Brume's Video to GIF comparison, large, on its periwinkle](docs/showcase/brume-detail.jpg)

### Made with identity

The same two products, evolved by an agent given only the identity skill and "keep the name and
the mark, make it a real system". Each identity grows out of its own mark.

**Deisk**, "everything on one grid, in cells, and what waits steps forward": the D's eased cells
draw the icons, the charts and the waitlist, and one amber cell means "waits for you".

![Deisk's idea page: the D on its seven-by-seven grid, one amber cell stepping out](docs/identity/deisk-idea.jpg)

![Deisk's identity board: poster, web hero, icons drawn in cells, agents post, invitation, visits counted in cells](docs/identity/deisk-board.jpg)

![Deisk's mark breaking into cells and stepping back together, the amber cell last](docs/identity/deisk-loop.gif)

**Brume**, "mist, settling into lines": the three bars become an alphabet, icons and fields, and
compression is drawn as short bars merging into long ones.

![Brume's cover: its name in the settling bar alphabet, in the five mist colours](docs/identity/brume-cover.jpg)

![Brume's identity board: the bar alphabet, a web hero, the compressor card, tool icons in bars, the Pro key](docs/identity/brume-board.jpg)

## Install

**Claude Code**, as a plugin marketplace (each skill installs on its own):

```
/plugin marketplace add cesarvenzac/skills
/plugin install showcase@cesarvenzac
/plugin install identity@cesarvenzac
/plugin install unslop@cesarvenzac
```

**Any agent that reads Agent Skills** (Claude Code, Codex, Cursor and others), with the
[skills](https://www.npmjs.com/package/skills) CLI:

```sh
npx skills add cesarvenzac/skills
```

**By hand**: copy a skill's folder into `~/.claude/skills/` (for you) or `.claude/skills/` (for
one project).

**Claude.ai**: zip a skill's folder and upload it as a custom skill in Settings. The skills run a
browser to render, so they need an environment that can run Chromium (unslop can work from pictures
alone).

## Make one

Each skill is a folder in `skills/`:

```
skills/<name>/
├── SKILL.md        what it does and when (frontmatter), then how: the agent reads this first
├── scripts/        code the agent runs rather than rewrites
├── references/     detail the agent reads only when SKILL.md sends it there
└── assets/         files that go into what it makes (templates, styles, fonts)
```

- `name` in the frontmatter is the folder's name: lowercase words joined by hyphens.
- `description` says what it does **and when to use it**, in under 1024 characters: it's all an
  agent sees before deciding to load the skill.
- Keep `SKILL.md` under 500 lines; put the rest in `references/` and say when to read each one.
- List it in [`.claude-plugin/marketplace.json`](.claude-plugin/marketplace.json) as a plugin of
  its own.
- Tooling more than one skill uses lives in [`shared/`](shared): edit it there, then copy it into
  the skills with `node scripts/sync.mjs` (each skill folder stays whole, to install on its own).
- Check before pushing:

```sh
node scripts/check.mjs
```

CI runs the same check on every push and pull request.

## Licence

MIT
