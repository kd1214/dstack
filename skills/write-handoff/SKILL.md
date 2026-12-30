---
name: write-handoff
description: "Write a cold-start cross-session or cross-agent handoff snapshot separating verified facts, key decisions, dead ends, and the next atomic step. Use when ending a session, switching models or tools, or pausing unfinished work. Do NOT use to compact an ongoing chat in-place (use host /compact) or to package finished commits and pull requests (use ship-pr)."
license: MIT
metadata:
  stage: ship
  scope: core
---

# Write Handoff

Produce a high-signal, cold-start snapshot so a fresh session, another model, or future-you can resume in 30 seconds without repeating dead ends.

## Hard Rules

1. **Fact vs. Hypothesis separation**: Never mix verified observations (files read, commands run, commit SHAs, exact error outputs) with unverified guesses. Label open assumptions explicitly.
2. **Preserve decision & dead-end trail**: Record *what was decided + why + evidence pointer*, and document approaches that already failed so the next session never repeats them.
3. **Zero business Git pollution**:
   - **Default**: Output the handoff directly in the conversation (touch zero files on disk).
   - **Only when the user explicitly asks to save to disk**:
     - Inside a Git repo: resolve `<git-dir>` via `git rev-parse --git-dir` and write `<git-dir>/dstack-handoff.md` (works across standard repos and Git worktrees; invisible to `git status`).
     - Outside a Git repo: write `/tmp/dstack-handoff-<dirname>.md`.
     - Never create `HANDOFF.md` inside the repository working tree unless the user explicitly asks to commit it.

## Handoff Template

Keep the snapshot tight (target ≤60 lines) and anchored in exact file paths, symbols, and commands:

```markdown
# Handoff: <Task / Goal in 1 line>

## Current State
- **Branch / Working Dir**: `<branch>` @ `<abs-path>`
- **Dirty Files**: `<exact list from git status -s, or clean>`
- **Done & Verified**:
  - <fact + exact command / file:line / commit proof>

## Key Decisions & Rationale
- <decision> — <why + constraint or evidence pointer>

## Dead Ends (Do Not Repeat)
- <approach tried> -> <exact failure output or root reason>

## Open Questions / Unverified Assumptions
- <explicitly unverified hypothesis or pending user decision>

## Next Atomic Step
1. <exact first file to inspect or command to execute>
2. <immediate follow-up action>
```

## Resuming from a Saved Handoff

When asked to resume a saved handoff in a Git repo, inspect `$(git rev-parse --git-dir)/dstack-handoff.md`, verify `git status -s` still matches the recorded state, and execute directly from **Next Atomic Step**.
