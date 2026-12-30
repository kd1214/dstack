---
name: sync-rules
description: "Bootstrap, prune, and synchronize repository AGENTS.md and CLAUDE.md instruction files with verified commands, real smoke-test recipes, and session landmines under a strict 100-line budget. Use when initializing project agent rules, trimming bloated instruction files, or recording a repo-specific pitfall. Do NOT use for app business rules, linter configs, or skill tuning (use tune-skill)."
license: MIT
metadata:
  stage: tune
  scope: extra
---

# Sync Rules (`AGENTS.md` Bootstrap, Pruning & Landmine Capture)

Keep a repository's agent instructions **short, executable, and drift-free** so every future session gets maximum signal at minimum token cost.

## Iron Laws

1. **Structure first, prose last**: Before writing a rule into `AGENTS.md`, ask: *Can a linter rule, compiler/type check, test assertion, or package script enforce this automatically?* Only encode in prose what code and tooling cannot catch.
2. **Hard `≤ 100`-line budget & zero directory dumps**: `AGENTS.md` loads on every turn—bloat degrades agent compliance. NEVER include `ls` / `tree` folder listings, generic language tutorials, or restatements of obvious filenames.
3. **Every command must be verified (`exit 0`)**: Inspect real build configs (`package.json`, `Makefile`, `Cargo.toml`, `pyproject.toml`, `.github/workflows/*`) and actually run safe verification commands before documenting them. Flag any command that requires unavailable secrets/services explicitly.
4. **One canonical file across hosts**: Put canonical instructions in `AGENTS.md`. If the repo also uses `CLAUDE.md`, keep `CLAUDE.md` as a minimal `@AGENTS.md` import or symlink per repo convention—never maintain two diverging copies.

## Mode Selection

### Mode A: Bootstrap or Prune `AGENTS.md`
1. Audit existing `AGENTS.md` / `CLAUDE.md` (if any), build/test manifests, and CI workflows.
2. Delete stale commands, dead file paths, directory-tree dumps, and generic filler.
3. Write or update `AGENTS.md` (`≤ 100` lines) around 4 high-leverage sections:
   - **Verified Commands**: Exact install, typecheck, lint, single-test, and full-test commands.
   - **Real-Surface Smoke Recipe**: Exact local command(s) `verify-work` can run to exercise the real CLI, server endpoint, or UI artifact beyond mocked tests.
   - **Architecture Boundaries**: 3–6 non-obvious module invariants or source-of-truth rules.
   - **Repo Landmines**: Sharp repo-specific footguns (generated files never to hand-edit, required env/sandbox flags, migration traps).
4. Show `git diff` for user review before committing.

### Mode B: Capture a Session Landmine (`Correct & Reflect`)
Use right after a repo-specific quirk caused a mistake or wasted time in the current session:
1. Check whether a test, script, or lint check can block the mistake structurally first.
2. If a concise project instruction is still warranted, add 1–2 concrete lines under **Repo Landmines** (pruning obsolete lines if near the 100-line cap) and present the diff.
