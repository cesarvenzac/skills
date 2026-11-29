# identity

An agent skill that designs a brand identity system, or evolves an existing one, at the level of
the best independent brand studios. Ask your agent to "give the product a real brand", "rebrand
this", or "make a visual identity for the launch", and it:

1. **studies the product**: what it does, for whom, what exists already (`grab.mjs --brand`);
2. **finds the idea**: a graphic language taken from what the product does, carried by an atom (a
   small shape or motif), with a palette of two neutrals and a few accents, one type family and a
   mono, a voice;
3. **builds the system** as an HTML set: the brand book's pages (cover, idea, atom, colour, type,
   mark) and at least six finished applications (web hero, poster, social, icons, a product card
   with real data…), with generative rays, particle strands, perspective grids and dot matrices;
4. **shoots** it at 2×, including a 4096-wide board of the applications, and reviews it twice or more;
5. **puts it in motion**: a montage of the applications in hard cuts, the atom as a loop;
6. **hands over** `brand/`: direction, tokens (CSS and JSON), mark and atom SVGs, the set, the renders.

To present the product in its identity, use the [showcase](../showcase) skill.

## Needs

Node 18 or later, Playwright with Chromium, and ffmpeg for the films (as for showcase).
