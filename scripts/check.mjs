#!/usr/bin/env node
// Checks every skill as the Agent Skills format and the marketplace expect: run by CI, and by hand
// before a release (node scripts/check.mjs). No dependencies.

import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { root, SHARED } from "./sync.mjs";

const problems = [];
const problem = (where, what) => problems.push(`${where}: ${what}`);

// Shared tooling: each skill's copy the same as shared/'s.
for (const [file, skills] of Object.entries(SHARED)) {
  const source = fs.readFileSync(path.join(root, "shared", file));
  for (const skill of skills) {
    const copy = path.join(root, "skills", skill, file);
    if (!fs.existsSync(copy) || !source.equals(fs.readFileSync(copy))) problem(`skills/${skill}/${file}`, "differs from shared/: edit shared/ and run node scripts/sync.mjs");
  }
}

const marketplace = JSON.parse(fs.readFileSync(path.join(root, ".claude-plugin/marketplace.json"), "utf8"));
const listed = new Set();
for (const plugin of marketplace.plugins) {
  for (const skill of plugin.skills ?? []) {
    listed.add(path.resolve(root, skill));
    if (!fs.existsSync(path.join(root, skill, "SKILL.md"))) problem(`marketplace ${plugin.name}`, `${skill} has no SKILL.md`);
  }
}

for (const name of fs.readdirSync(path.join(root, "skills"))) {
  const dir = path.join(root, "skills", name);
  if (!fs.statSync(dir).isDirectory()) continue;
  const where = `skills/${name}`;
  const file = path.join(dir, "SKILL.md");
  if (!fs.existsSync(file)) {
    problem(where, "no SKILL.md");
    continue;
  }
  const text = fs.readFileSync(file, "utf8");
  const front = /^---\n([\s\S]*?)\n---\n/.exec(text);
  if (!front) {
    problem(where, "SKILL.md doesn't start with --- frontmatter ---");
    continue;
  }
  const field = (key) => new RegExp(`^${key}:\\s*(.+)$`, "m").exec(front[1])?.[1].trim();
  const skillName = field("name");
  const description = field("description");
  if (skillName !== name) problem(where, `name is "${skillName}", the folder is "${name}": they must match`);
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(skillName ?? "") || skillName.length > 64) problem(where, "name must be lowercase words joined by hyphens, at most 64 characters");
  if (!description) problem(where, "no description");
  else if (description.length > 1024) problem(where, `description is ${description.length} characters (at most 1024)`);
  if (/[<>]/.test(description ?? "")) problem(where, "description can't contain < or >");
  const lines = text.split("\n").length;
  if (lines > 500) problem(where, `SKILL.md is ${lines} lines: move detail into references/ (aim under 500)`);
  if (!listed.has(dir)) problem(where, "not listed in .claude-plugin/marketplace.json");
  // Every path the skill names in backticks exists.
  for (const [, ref] of text.matchAll(/`((?:scripts|references|assets)\/[\w./-]+)`/g)) {
    if (!fs.existsSync(path.join(dir, ref))) problem(where, `mentions ${ref}, which doesn't exist`);
  }
  for (const script of fs.existsSync(path.join(dir, "scripts")) ? fs.readdirSync(path.join(dir, "scripts")) : []) {
    if (!/\.(m?js)$/.test(script)) continue;
    try {
      execFileSync(process.execPath, ["--check", path.join(dir, "scripts", script)], { stdio: "pipe" });
    } catch (error) {
      problem(`${where}/scripts/${script}`, String(error.stderr).split("\n").slice(0, 4).join(" "));
    }
  }
}

if (problems.length) {
  console.error(problems.map((p) => `✗ ${p}`).join("\n"));
  process.exit(1);
}
console.log(`✓ ${listed.size} skill${listed.size === 1 ? "" : "s"} checked`);
