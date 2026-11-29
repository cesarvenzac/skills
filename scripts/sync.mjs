#!/usr/bin/env node
// Copies the tooling the skills share from shared/ into each skill that uses it, so every skill
// folder stays whole on its own (installed alone, it has everything it needs). Edit in shared/,
// then run: node scripts/sync.mjs. scripts/check.mjs fails if a copy has drifted.

import fs from "node:fs";
import path from "node:path";

export const SHARED = {
  "scripts/lib.mjs": ["showcase", "identity", "unslop"],
  "scripts/grab.mjs": ["showcase", "identity", "unslop"],
  "scripts/shoot.mjs": ["showcase", "identity", "unslop"],
  "scripts/montage.mjs": ["showcase", "identity"],
  "scripts/film.mjs": ["showcase", "identity"],
  "assets/set.css": ["showcase", "identity"],
  "references/slop.md": ["showcase", "identity", "unslop"],
};

export const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");

if (import.meta.url === `file://${process.argv[1]}`) {
  for (const [file, skills] of Object.entries(SHARED)) {
    const source = path.join(root, "shared", file);
    for (const skill of skills) {
      const target = path.join(root, "skills", skill, file);
      fs.mkdirSync(path.dirname(target), { recursive: true });
      fs.copyFileSync(source, target);
    }
    console.log(`${file} → ${skills.join(", ")}`);
  }
}
