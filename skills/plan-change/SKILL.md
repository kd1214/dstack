---
name: plan-change
description: "Plan non-trivial code changes by comparing structural shapes, mapping blast radius, and slicing work before editing files. Use when starting a feature, refactor, migration, or multi-file change whose product goal is clear. Do NOT use for open-ended product discovery (use grill-me), prototype benchmarking (use try-prototype), trivial one-line fixes, or post-code verification."
license: MIT
metadata:
  stage: plan
  scope: core
---

# Plan Change

Lock down **the right data/interface shape, what must NOT break, and the smallest risk-first slices** before touching production code.

## Hard Rules

1. **Read-only phase**: Do NOT edit working-tree business source code while running this skill. Inspect code, git history, types, and tests only.
2. **Proportional ceremony**: Match output depth to actual risk. Never write a 2-page RFC for a 10-line fix.
3. **Route upstream ambiguity cleanly**:
   - If *what/why* product decisions are still fuzzy, stop and ask the user (or suggest `grill-me`) instead of inventing requirements.
   - If 2–3 competing libraries or technical routes need real execution benchmarks to decide, suggest `try-prototype` before locking the plan.

## Mode Selection

- **Quick Plan (auto-downgrade)**: Single-module change, ≤3 files, no public API / schema / auth / build impact → output a **5-line summary** (`Goal`, `Files`, `Non-goal`, `Edge case`, `Verify command`) and ask to proceed.
- **Full Plan**: Multi-file change, shared interface/type change, state machine change, refactor, migration, or risky bugfix → follow the workflow below.

## Full Plan Workflow

1. **Align in your own words (`In Your Own Words`)**: On nuanced or multi-part requests, start with 2–3 plain sentences restating the real problem, desired outcome, and implicit constraints in your own words (never parroting the prompt) so misunderstandings surface before designing.
2. **Read actual callers & history first**: Trace callers, callees, types, tests, and config from real files—never plan from assumptions.
3. **Compare Shapes & Apply Structural Discipline**:
   - **Sketch ≥2 concrete shapes**: Write actual type definitions, state schemas, or function signatures for at least 2 candidate designs and explain why the chosen shape wins.
   - **Single state owner & explicit states**: Ensure every piece of state has one owner (no synced duplicates). Replace boolean-flag soup (`isLoading && !isError && isRetrying`) with explicit discriminated unions or state transitions.
   - **Subtract before you add**: If the target code already has 2+ stacked workarounds or special-case flags, redesign or delete the leaky boundary rather than adding a 3rd patch flag.
4. **Map the Blast Radius**: Consult `references/blast-radius.md` whenever touching shared modules, schemas, legacy workarounds, auth, persistence, or build configs.
5. **Emit the Plan Contract** in this compact structure:
   - **Goal**: 1–2 sentences on the exact outcome.
   - **Chosen Shape (vs. Rejected Alternative)**: Concrete signature/type sketch + 1-line tradeoff rationale.
   - **Non-Goals (Out of Scope)**: Tempting adjacent refactors or cleanup you will NOT touch.
   - **Blast Radius & Invariants**: Affected callers/contracts and the core invariants that must stay true.
   - **Risk-First Execution Slices**: Ordered vertical steps (riskiest assumption proven first; each slice small, testable, and reversible).
   - **Verification Plan**: Exact test + real-surface commands that will prove the change works.
6. **Surface Blocking Unknowns Early**: Ask at most 3 sharp, bounded questions before coding starts.

## Red Flags (Stop & Re-check)

- Jumping straight into editing files while "still figuring out the impact."
- Presenting only one design shape on a structural change or stacking another boolean flag onto messy state.
- Listing vague verification like "make sure tests pass" instead of exact commands.
