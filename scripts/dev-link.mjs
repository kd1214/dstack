#!/usr/bin/env node
/**
 * Symlink dstack skills/* into ~/.agents/skills/ with atomic preflight conflict detection
 * and automatic pruning of stale symlinks pointing to renamed/retired skills in this repo.
 */

import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
export const DEFAULT_ROOT = path.resolve(path.dirname(__filename), "..");
export const DEFAULT_TARGET = path.join(os.homedir(), ".agents", "skills");

function isInsideDir(baseDir, targetPath) {
  const r = path.relative(baseDir, targetPath);
  return r !== "" && r !== ".." && !r.startsWith(`..${path.sep}`) && !path.isAbsolute(r);
}

export function linkSkills({
  rootDir = DEFAULT_ROOT,
  targetDir = DEFAULT_TARGET,
  force = false,
} = {}) {
  const resolvedRoot = path.resolve(rootDir);
  const resolvedTarget = path.resolve(targetDir);
  const skillsDir = path.join(resolvedRoot, "skills");

  if (!fs.existsSync(skillsDir) || !fs.statSync(skillsDir).isDirectory()) {
    return {
      ok: false,
      linked: [],
      pruned: [],
      conflicts: [],
      error: `Missing skills directory: ${skillsDir}`,
    };
  }

  const realSkillsDir = fs.realpathSync(skillsDir);
  const skillEntries = fs
    .readdirSync(skillsDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && !entry.name.startsWith("."));

  const conflicts = [];
  for (const entry of skillEntries) {
    const dst = path.join(resolvedTarget, entry.name);
    try {
      const st = fs.lstatSync(dst);
      if (!st.isSymbolicLink() && !force) {
        conflicts.push({ name: entry.name, dst });
      }
    } catch (e) {
      if (e.code !== "ENOENT") throw e;
    }
  }

  if (conflicts.length > 0) {
    return { ok: false, linked: [], pruned: [], conflicts };
  }

  fs.mkdirSync(resolvedTarget, { recursive: true });
  const linkType = process.platform === "win32" ? "junction" : "dir";
  const linked = [];
  const activeNames = new Set(skillEntries.map((e) => e.name));

  for (const entry of skillEntries) {
    const src = path.join(skillsDir, entry.name);
    const dst = path.join(resolvedTarget, entry.name);
    try {
      const st = fs.lstatSync(dst);
      if (st.isSymbolicLink()) {
        fs.unlinkSync(dst);
      } else {
        fs.rmSync(dst, { recursive: true, force: true });
      }
    } catch (e) {
      if (e.code !== "ENOENT") throw e;
    }
    fs.symlinkSync(src, dst, linkType);
    linked.push({ name: entry.name, src, dst });
  }

  const pruned = [];
  for (const entry of fs.readdirSync(resolvedTarget, { withFileTypes: true })) {
    if (activeNames.has(entry.name)) continue;
    const dst = path.join(resolvedTarget, entry.name);
    let st;
    try {
      st = fs.lstatSync(dst);
    } catch {
      continue;
    }
    if (!st.isSymbolicLink()) continue;

    const rawLink = fs.readlinkSync(dst);
    const resolvedLink = path.resolve(path.dirname(dst), rawLink);
    const belongsToThisRepo =
      isInsideDir(skillsDir, resolvedLink) || isInsideDir(realSkillsDir, resolvedLink);
    if (belongsToThisRepo && !fs.existsSync(resolvedLink)) {
      fs.unlinkSync(dst);
      pruned.push({ name: entry.name, dst, target: resolvedLink });
    }
  }

  return { ok: true, linked, pruned, conflicts: [] };
}

function parseCliArgs(argv) {
  let rootDir = DEFAULT_ROOT;
  let targetDir = DEFAULT_TARGET;
  let force = false;

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--force") {
      force = true;
    } else if (arg === "--target") {
      if (i + 1 >= argv.length || !argv[i + 1]) throw new Error("Missing value for --target");
      targetDir = path.resolve(argv[++i]);
    } else if (arg.startsWith("--target=")) {
      const val = arg.slice("--target=".length);
      if (!val) throw new Error("Missing value for --target");
      targetDir = path.resolve(val);
    } else if (arg === "--root") {
      if (i + 1 >= argv.length || !argv[i + 1]) throw new Error("Missing value for --root");
      rootDir = path.resolve(argv[++i]);
    } else if (arg.startsWith("--root=")) {
      const val = arg.slice("--root=".length);
      if (!val) throw new Error("Missing value for --root");
      rootDir = path.resolve(val);
    } else {
      throw new Error(`Unknown argument: ${arg}`);
    }
  }
  return { rootDir, targetDir, force };
}

function isCliEntry() {
  if (!process.argv[1]) return false;
  try {
    return fs.realpathSync(process.argv[1]) === fs.realpathSync(__filename);
  } catch {
    return false;
  }
}

if (isCliEntry()) {
  let opts;
  try {
    opts = parseCliArgs(process.argv.slice(2));
  } catch (e) {
    console.error(`ERROR ${e.message}`);
    console.error("Usage: node scripts/dev-link.mjs [--force] [--target <dir>] [--root <dir>]");
    process.exit(1);
  }

  const res = linkSkills(opts);
  if (!res.ok) {
    if (res.error) {
      console.error(`ERROR ${res.error}`);
    }
    for (const c of res.conflicts) {
      console.error(`ERROR ${c.dst} exists and is not a symlink.`);
    }
    if (res.conflicts.length > 0) {
      console.error(
        "Move/back up outside ~/.agents/skills (do NOT leave .bak folders inside ~/.agents/skills), or re-run: npm run dev:link -- --force"
      );
    }
    process.exit(1);
  }

  for (const item of res.linked) {
    console.log(`linked ${item.dst} -> ${item.src}`);
  }
  for (const item of res.pruned) {
    console.log(`pruned stale link ${item.dst} -> ${item.target}`);
  }
}
