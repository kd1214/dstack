---
name: evolve-skill
description: "Turn a real skill failure, missed trigger, or repeated correction into a minimal regression case and surgical skill patch. Use when a skill misfired, undertriggered, or let an agent cut corners. Do NOT use to build a brand-new skill from scratch (use skill-creator) or for normal feature coding."
license: MIT
metadata:
  layer: meta
  tier: core
---

# Evolve Skill (Regression-First)

Fix skills through an engineered **Red → Green → Validate** loop—never blindly tack `NEVER do X` onto a `SKILL.md` without capturing the failure case first.

## Step 1: Locate Source Repository (Deterministic 3-Step Discovery)

Check in strict order to determine whether you have access to the local `dstack` source repo (identified by containing `<repo>/scripts/validate.mjs`, `<repo>/skills/`, and `<repo>/evals/`):

1. Current working directory or its Git root (`git rev-parse --show-toplevel`).
2. `realpath` of the currently loaded `evolve-skill` directory (or the target skill's installed directory in the active host, e.g., `~/.agents/skills/`, `~/.claude/skills/`, `.agents/skills/`, `.claude/skills/`), checking ancestor directories (`../..` for `skills/<name>`, or `../../../..` for `domains/<stack>/skills/<name>`) for `<repo>/scripts/validate.mjs`, `<repo>/skills/`, and `<repo>/evals/` (automatically follows chained symlinks created via `npm run dev:link`).
3. Environment variable `$DSTACK_REPO`.

Branch strictly based on the discovery result:
- **Found** → follow **Mode A (Maintainer Mode)**.
- **Not Found** → follow **Mode B (Standalone Consumer Fallback)**.

---

## Mode A: Maintainer Mode (Local `dstack` Repo Found)

1. **Diagnose the exact failure**: Classify as **Trigger failure** (missed trigger or false trigger → `triggers.json`) or **Behavior failure** (skill activated but violated a constraint → `evals.json`).
2. **Write the regression case first (Red)**:
   - Trigger issue → append `{"query": "<realistic sanitized prompt>", "should_trigger": true|false, "regression_source": "<YYYY-MM-DD-short-slug>"}` to `<repo>/evals/<target>/triggers.json`.
   - Behavior issue → append a new eval entry with unique integer `id`, `prompt`, `expected_output`, `files`, concrete `expectations`, and `regression_source` to `<repo>/evals/<target>/evals.json`.
3. **Apply a surgical patch (Green)**:
   - Prefer tightening `description` boundaries (`Use when` / `Do NOT use`) or fixing ambiguous instructions over adding length.
   - Move detailed checklists into `references/` if `SKILL.md` approaches 300 lines.
   - Keep frontmatter strictly inside the Flat YAML Subset: single-line double-quoted `description` (`"..."`), use single quotes `'...'` instead of escaped `\"`, and avoid `|`/`>` block scalars or `<`/`>` angle brackets (required for `skill-creator` compatibility).
4. **Run L0 gate & review**:
   - Run `node <repo>/scripts/validate.mjs` and require exit code `0`.
   - Present `git diff` to the user for review; never auto-commit or push without confirmation.
   - **L2 `skill-creator` bridge (for major rewrites or description tuning)**:
     - Trigger evals: pass `--eval-set <repo>/evals/<target>/triggers.json --skill-path <repo>/<skill-dir>` explicitly to `scripts.run_eval` or `scripts.run_loop`. On L1 seed sets (`<16` queries), use `scripts.run_eval` or `scripts.run_loop --holdout 0`; expand to 16–20 balanced near-miss queries (8–10 positive / 8–10 negative) before running `scripts.run_loop` with default `--holdout 0.4`. When writing back `best_description`, keep single-line `"..."` (replace inner `"` with `'`, no `>-`/`|` or `<`/`>`) and re-run `node <repo>/scripts/validate.mjs`.
     - Behavioral evals: direct `skill-creator` to read/write `<repo>/evals/<target>/evals.json` (resolving any `files` entries relative to `<repo>/evals/<target>/`) and NEVER create `<skill-dir>/evals/`.

---

## Mode B: Standalone Consumer Fallback (No Local `dstack` Repo)

**Iron Law**: NEVER edit copy-installed files inside host skill directories (e.g., `~/.agents/skills/<target>/` or `~/.claude/skills/<target>/`)—`npx skills` updates will silently overwrite your changes.

1. Explicitly tell the user you are running in **Standalone Fallback Mode** (no local `dstack` source checkout detected).
2. Capture the lesson safely in the current project instead: propose a minimal rule patch for the project's `AGENTS.md` or project-local `.agents/skills/` (only with user confirmation).
3. Output a ready-to-file upstream snippet containing:
   - A `triggers.json` or `evals.json` regression entry matching `skill-creator` schema;
   - The minimal proposed diff for the upstream `SKILL.md`.
