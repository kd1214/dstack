---
name: sync-rules
description: "Bootstrap, prune, and synchronize repository AGENTS.md and CLAUDE.md instruction files with verified commands, real smoke-test recipes, and session landmines under a strict 100-line budget. Use when initializing project agent rules, trimming bloated instruction files, or recording a repo-specific pitfall. Do NOT use for app business rules, linter configs, or skill tuning (use tune-skill)."
license: MIT
metadata:
  stage: tune
  scope: extra
  effort: light
---

# Sync Rules (`AGENTS.md` Bootstrap, Pruning & Landmine Capture)

Keep a repository's agent instructions **short, executable, and drift-free** so every future session gets maximum signal at minimum token cost.

## Iron Laws

1. **Structure first, prose last (4-Tier Enforcement Ladder)**: Fix recurring mistakes at the highest practical layer—**Architectural elimination** (single state owner, hide internals so bad imports fail) > **Type system / Lint / CI gate** > **Automated behavior test** > **Prose rule in `AGENTS.md` (last resort)**.
2. **Prove & retire rules**: When encoding a mistake structurally, prove the new check rejects a minimal copy of the past mistake while valid code passes. If an existing `AGENTS.md` rule gets violated again, escalate it to a structural tier—and **delete the prose rule** once the mistake becomes structurally impossible.
3. **Hard `≤ 100`-line budget & zero directory dumps**: `AGENTS.md` loads on every turn—bloat degrades agent compliance. NEVER include `ls` / `tree` folder listings, generic language tutorials, or restatements of obvious filenames.
4. **Every command must be verified (`exit 0`)**: Inspect real build configs (`package.json`, `Makefile`, `Cargo.toml`, `pyproject.toml`, `.github/workflows/*`) and actually run safe verification commands before documenting them. Flag any command that requires unavailable secrets/services explicitly.
5. **One canonical file across hosts**: Put canonical instructions in `AGENTS.md`. If the repo also uses `CLAUDE.md`, keep `CLAUDE.md` as a minimal `@AGENTS.md` import or symlink per repo convention—never maintain two diverging copies.

## Model Delegation (Fast Subagent Preferred for Mode A)

When bootstrapping or pruning `AGENTS.md` (Mode A) in a host that supports spawning a faster/cheaper subagent (`flash` / `haiku` / fast tier), delegate build/CI manifest scanning and safe `exit 0` command verification to it, then review the ≤100-line draft before writing. Keep Mode B architectural/code enforcement changes on the main model.

## Mode Selection

### Mode A: Bootstrap or Prune `AGENTS.md`
1. Audit existing `AGENTS.md` / `CLAUDE.md` (if any), build/test manifests, and CI workflows.
2. Delete stale commands, dead file paths, directory-tree dumps, generic filler, and prose rules already enforced by types, lints, or tests.
3. Write or update `AGENTS.md` (`≤ 100` lines) around 4 high-leverage sections:
   - **Verified Commands**: Exact install, typecheck, lint, single-test, and full-test commands.
   - **Real-Surface Smoke Recipe**: Exact local command(s) `verify-work` can run to exercise the real CLI, server endpoint, or UI artifact beyond mocked tests.
     - *Progressive Feature Map for multi-surface apps*: Keep smoke commands inline in `AGENTS.md` for small or CLI repos. For multi-page web apps or multi-endpoint services that would overflow 100 lines, scan routes, CLI commands, APIs, E2E specs, and flags to generate or refresh `docs/feature-map.md` and add a 1-line pointer in `AGENTS.md`. Record only **Reach** (entrypoint/auth/flags) → **Drive** (steps/inputs) → **Observable Proof** (external output/UI state), never internal source paths. On refresh, prune retired flows and add new flows without weakening existing expectations.
   - **Architecture Boundaries**: 3–6 non-obvious module invariants or source-of-truth rules.
   - **Repo Landmines**: Sharp repo-specific footguns (generated files never to hand-edit, required env/sandbox flags, migration traps).
4. Show `git diff` for user review before committing.

### Mode B: Capture a Session Landmine (`Correct & Reflect`)
Use right after a repo-specific quirk caused a mistake or wasted time in the current session:
1. Walk the **4-Tier Enforcement Ladder** from top to bottom—if a structural boundary, lint rule, type constraint, or test can block the mistake, implement and prove it against the past failure instead of adding prose.
2. If an already-documented `AGENTS.md` rule was ignored, escalate it structurally and delete the obsolete prose line once enforced.
3. Only when tooling cannot catch the pitfall, add 1–2 concrete lines under **Repo Landmines** (pruning obsolete lines to stay `≤ 100` lines) and present `git diff`.
