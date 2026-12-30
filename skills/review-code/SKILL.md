---
name: review-code
description: "Perform a strictly read-only adversarial code review backed by reproducible proof or exact call-chain traces, or critically evaluate incoming PR review comments. Use when reviewing a PR, branch, commit, module, or external reviewer feedback. Do NOT use to self-verify and clean up your own just-edited work before commit (use verify-work) or to plan new features (use plan-change)."
license: MIT
metadata:
  stage: verify
  scope: core
---

# Review Code (Adversarial & Proof-Backed)

Find **real, demonstrable defects and structural traps** without bikeshedding—or stress-test incoming PR review comments without blind sycophancy.

## Iron Laws

1. **Strictly read-only**: Do NOT modify, reformat, or stage working-tree repository files during review.
2. **A finding nobody proved is just an opinion**: Drop vague `"might fail if..."` speculation and style/naming nitpicks. Every finding must carry either:
   - **Executable non-destructive proof**: An existing check or a throwaway `/tmp` micro-repro command + raw failure output (delete any `/tmp` scratch file afterward); or
   - **Exact execution trace**: `file:line` caller → callee hops + concrete input/state values that break the invariant.
3. **Zero sycophancy on external review comments**: When evaluating feedback from human reviewers or bots, never reflexively agree. Verify each claim against real callers, types, and git history first; mark invalid suggestions `dismissed` with proof.

## Mode Selection

### Mode A: Review a Diff, Branch, PR, or Module
1. **Guard context on large targets**: For multi-file PRs or broad module audits in subagent-capable hosts, dispatch independent read-only adversarial subagents (*"Attempt to break this change; report only findings with repro output or exact file:line trace"*) so confirmation bias and grep noise stay out of the main thread.
2. **Audit across Two Lenses** (consult `references/review-lenses.md`):
   - **Lens 1 — Behavior, Contracts & Security**: Broken callers, silent data corruption, partial-failure/retry bugs, race conditions, auth/injection/path-traversal holes.
   - **Lens 2 — Structural Depth**: Shallow pass-through wrappers, duplicated state ownership, boolean-flag soup, and hidden temporal coupling.
3. **Prove or Drop**: Attempt non-destructive verification on candidate bugs; discard anything that turns out safe once full callers/guards are traced.

### Mode B: Triage External PR Review Comments
1. Inspect the exact lines and callers referenced by each reviewer or bot comment.
2. Classify every comment into `must-fix`, `consider`, or `dismissed` with `file:line` or command evidence.
3. Present the triage table and wait for user confirmation before editing any code.

## Review Output Format

- **Verdict**: `APPROVE` | `APPROVE WITH NOTES` | `REQUEST CHANGES`
- **Findings** (ordered `P1` → `P2` → `P3`; if none survive proof, write `"No blocking, logic, or structural defects found"`—never pad with nitpicks):
  - **`[P1|P2|P3] <Concise Defect Title>`** (`<file>:<line>`)
    - **Triage**: `must-fix` | `consider` | `dismissed`
    - **Proof / Failure Trace**: Exact repro command + output, or concrete input trace showing what breaks.
    - **Fix Direction**: Minimal structural or behavioral remedy in 1–2 lines.
- **Verification Gaps** *(optional)*: Anything critical that could not be executed locally (e.g., prod DB migration lock behavior).
