---
name: session-handoff
description: "Create a structured cross-session or cross-agent handoff snapshot separating verified facts, dead ends, and the next atomic step. Use when ending a session, switching models/tools, or pausing work to resume later. Do NOT use to compress context in-place inside an ongoing chat (use host /compact) or to write PR descriptions."
license: MIT
metadata:
  layer: flow
  tier: core
---

# Session Handoff

Produce a high-signal, cold-start snapshot so a fresh session, another model, or future-you can resume in 30 seconds without re-discovering dead ends.

## Hard Rules

1. **Fact vs. Hypothesis separation**: Never mix verified observations (files read, commands run, exact error outputs) with unverified guesses. Label assumptions explicitly.
2. **Record dead ends**: Document approaches already tried and why they failed so the next agent does not repeat them.
3. **Zero business Git pollution**:
   - **Default**: Output the handoff directly in the conversation (touch zero files).
   - **Only when the user asks to save to disk**:
     - Inside a Git repo: resolve `<git-dir>` via `git rev-parse --git-dir` and write `<git-dir>/dstack-handoff.md` (safe for both standard repos and Git worktrees; invisible to `git status` and `.gitignore`).
     - Outside a Git repo: write `/tmp/dstack-handoff-<dirname>.md`.
     - Never create `HANDOFF.md` in a repository working tree unless the user explicitly asks to commit it.

## Handoff Template

Keep the entire snapshot concise (target ≤60 lines) and grounded in exact paths/symbols:

```markdown
# Handoff: <Task / Goal in 1 line>

## Current State
- **Branch / Working Dir**: `<branch>` @ `<abs-path>`
- **Dirty Files**: `<exact list from git status -s, or clean>`
- **Done & Verified**:
  - <fact + exact command/file proof>

## Key Decisions & Constraints
- <decision and brief rationale>

## Dead Ends (Do Not Repeat)
- <what was tried -> exact failure/reason>

## Open Questions / Unverified Assumptions
- <explicitly unverified item or pending user choice>

## Next Atomic Step
1. <exact first file to read or command to run>
2. <immediate follow-up action>
```

## Resuming from a Saved Handoff

If the user asks to resume a saved handoff in a Git repo, check `$(git rev-parse --git-dir)/dstack-handoff.md` first, verify `git status` still matches, and proceed directly from **Next Atomic Step**.
