---
name: tune-skill
description: "Turn a real skill misfire, missed trigger, or agent shortcut into a regression eval case and surgical skill or validator patch. Use when an installed skill undertriggered, false-triggered, or failed to stop an agent mistake. Do NOT use to create a brand-new skill from scratch (use skill-creator), to sync project AGENTS.md files (use sync-rules), or for normal feature coding."
license: MIT
metadata:
  stage: tune
  scope: core
---

# Tune Skill (Regression-First)

Repair skills through an engineered **Red → Structure/Patch → Validate** loop—never blindly tack `NEVER do X` onto a `SKILL.md` without recording the regression case first.

## Step 1: Locate Source Repository (Deterministic 3-Step Discovery)

Check in strict order to determine whether you have access to the local `dstack` source repo (identified by containing `<repo>/scripts/validate.mjs`, `<repo>/skills/`, and `<repo>/evals/`):

1. Current working directory or its Git root (`git rev-parse --show-toplevel`).
2. `realpath` of the currently loaded `tune-skill` directory (or the target skill's installed directory in the active host, e.g., `~/.agents/skills/`, `~/.claude/skills/`, `.agents/skills/`, `.claude/skills/`), checking ancestor directories (`../..` for `skills/<name>`, or `../../../..` for `stacks/<stack>/skills/<name>`) for `<repo>/scripts/validate.mjs`, `<repo>/skills/`, and `<repo>/evals/` (automatically follows chained symlinks created via `npm run dev:link`).
3. Environment variable `$DSTACK_REPO`.

Branch strictly based on discovery:
- **Found** → follow **Mode A (Maintainer Mode)**.
- **Not Found** → follow **Mode B (Standalone Consumer Fallback)**.

---

## Mode A: Maintainer Mode (Local `dstack` Repo Found)

1. **Diagnose the exact failure**: Classify as **Trigger failure** (missed trigger or false trigger → `triggers.json`) or **Behavior failure** (skill activated but allowed a shortcut → `evals.json`).
2. **Write the regression case first (Red)**:
   - Trigger issue → append `{"query": "<realistic sanitized prompt>", "should_trigger": true|false, "regression_source": "<YYYY-MM-DD-short-slug>"}` to `<repo>/evals/<target>/triggers.json`.
   - Behavior issue → append a new eval entry with unique integer `id`, `prompt`, `expected_output`, `files`, concrete `expectations`, and `regression_source` to `<repo>/evals/<target>/evals.json`.
3. **Encode in structure first, prose second (Green)**:
   - **4-Tier Enforcement Ladder**: Fix at the highest practical layer—**Structural/topology constraint** > **Static gate (`<repo>/scripts/validate.mjs`) + negative unit test (`<repo>/tests/`)** > **Deterministic helper script or template field** > **Prose instruction in `SKILL.md` (last resort)**.
   - **Prove & retire**: When adding a validator check or test, prove it rejects a fixture of the past mistake while valid skills pass. If a `SKILL.md` prose rule was already present and got ignored again, escalate it structurally and delete redundant prose once enforced.
   - **Surgical prose patch**: For judgment rules, tighten `description` boundaries (`Use when` / `Do NOT use`) or sharpen ambiguous workflow steps without bloating line count. Move detailed checklists to `references/` before `SKILL.md` approaches 300 lines.
   - **Flat YAML compliance**: Keep `description` as a single-line double-quoted string (`"..."`), using single quotes `'...'` instead of escaped `\"`, and no `|`/`>` block scalars or `<`/`>` angle brackets.
4. **Run L0 gates & review**:
   - Run `node <repo>/scripts/validate.mjs` and `node --test <repo>/tests/validate.test.mjs`, requiring exit code `0`.
   - Present `git diff` to the user; never auto-commit or push without confirmation.
   - **L2 `skill-creator` bridge (for major rewrites or description tuning)**:
     - Trigger evals: pass `--eval-set <repo>/evals/<target>/triggers.json --skill-path <repo>/<skill-dir>` to `scripts.run_eval` or `scripts.run_loop`. On L1 seed sets (`<16` queries), pass `--holdout 0`; expand to 16–20 balanced near-miss queries before using default `--holdout 0.4`. Re-wrap `best_description` in single-line Flat YAML `"..."` and re-run `validate.mjs`.
     - Behavioral evals: point `skill-creator` explicitly at `<repo>/evals/<target>/evals.json` and NEVER create `<skill-dir>/evals/`.

---

## Mode B: Standalone Consumer Fallback (No Local `dstack` Repo)

**Iron Law**: NEVER edit copy-installed files inside host skill directories (e.g., `~/.agents/skills/<target>/` or `~/.claude/skills/<target>/`)—`npx skills` updates will silently overwrite your edits.

1. State clearly that you are running in **Standalone Fallback Mode** (no local `dstack` source checkout detected).
2. Protect the current project immediately: if the failure reflects a repo-specific quirk, propose encoding it structurally (lint/script/test) or updating `AGENTS.md` (via `sync-rules` if installed) with user confirmation.
3. Output a ready-to-file upstream patch containing:
   - A `triggers.json` or `evals.json` regression entry matching `skill-creator` schema;
   - The minimal proposed diff for the upstream `SKILL.md`.
