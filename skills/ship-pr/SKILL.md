---
name: ship-pr
description: "Stage changes safely into atomic commits with git guardrails and package a concise, evidence-backed pull request. Use when committing verified work, splitting messy working-tree edits into logical commits, pushing a branch, or creating and updating a PR. Do NOT use before verifying code changes work (use verify-work first) or for pausing unfinished sessions (use write-handoff)."
license: MIT
metadata:
  stage: ship
  scope: core
  effort: light
---

# Ship PR (Safe Commits & High-Signal Delivery)

Package verified work into **clean atomic commits and a cold-reviewer-friendly PR** without leaking junk files or writing AI fluff.

## Hard Git Guardrails

1. **No shipping unverified changes**: Confirm tests and real-surface verification have already run on the final working tree. If changes are unverified, run `verify-work` first (or stop and ask the user).
2. **Never blind-stage**: NEVER run `git add .`, `git add -A`, or `git commit -a`. Always inspect `git status -s` and `git diff` first, and stage explicit file paths (or hunks) per commit.
3. **Block secrets & residue**: Refuse to stage `.env*`, credentials, tokens, build outputs, editor swap files, or temporary debug fixtures.
4. **Protect hooks & remote history**: NEVER pass `--no-verify` or run `git reset --hard`. NEVER run `git push --force`; only use `--force-with-lease` on a feature branch when the user explicitly requests rewriting branch history.
5. **Confirm remote side effects**: Unless the user's prompt already explicitly told you to push and open/update the PR, show the commit plan + PR draft and confirm before executing `git push` or `gh pr create` / `gh pr edit`.

## Model Delegation (Fast Subagent Preferred)

When the host supports spawning a faster/cheaper subagent (e.g., `flash` / `haiku` / fast tier) with workspace access, delegate `git status`/`git diff` auditing, atomic commit slicing, and PR body drafting to it—passing in any verification commands/outputs already observed in the main thread—while keeping user confirmation and remote push guardrails enforced. Otherwise run inline on the current model.

## Workflow

### Step 1: Audit Working Tree & Plan Atomic Commits
- Run `git status -s`, `git branch --show-current`, and `git diff` (plus `git diff --cached`).
- If working directly on `main` / `master` and preparing a PR, create or switch to a descriptive feature branch first (unless the user asked to commit to `main`).
- Split independent concerns (e.g., refactor vs. feature vs. docs) into ordered atomic commits where each commit builds cleanly.
- Write concise imperative commit titles explaining *why* (`fix(validate): resolve repo root from script path instead of cwd`), never vague noise (`update files`, `fix issues`).

### Step 2: Shape a High-Signal PR Body (Zero AI Puffery)
Write direct, factual prose—no `"seamlessly"`, `"robust"`, `"comprehensive"`, or `"not just X—it's Y"` filler:

```markdown
## Summary & Why
- <2–4 concise bullets (or a small table) stating the problem and exact change>

## Verification Evidence
- `<exact command 1>` -> `<exit 0 / key output>`
- `<real-surface check>` -> `<observed concrete result>`

## Merge Dangers & Rollback
- <One-way doors: DB migrations, new env vars, breaking API/CLI contracts, rollout order; or `None — additive/reversible via git revert`>
```

### Step 3: Deliver Cleanly
- **When `gh` CLI is authenticated and remote exists**: Push branch (`git push -u origin <branch>`) and run `gh pr create` (or `gh pr edit` if a PR already exists for the branch), returning the PR URL.
- **When offline, non-GitHub, or `gh` unavailable**: Complete the local atomic commit(s) and output the exact `git push` command plus a ready-to-paste Markdown PR title and body.
