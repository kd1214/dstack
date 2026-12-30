---
name: scope-design
description: "Frame non-trivial engineering changes, map blast radius, and lock minimal execution slices before editing code. Use when starting a feature, refactor, or multi-file change whose product goal is known. Do NOT use for open-ended product discovery (use grill-me), trivial one-line fixes, or post-code verification."
license: MIT
metadata:
  layer: frame
  tier: core
---

# Scope & Design

Lock down **what changes, what must NOT break, and the smallest safe slice** before writing production code.

## Hard Rules

1. **Read-only phase**: Do NOT edit business source code while running this skill. Inspect code, git history, types, and tests only.
2. **Proportional ceremony**: Match output depth to actual risk. Never write a 2-page RFC for a 10-line fix.
3. **Do not invent product requirements**: If the *what/why* itself is still ambiguous (unclear user flow, conflicting product goals), stop and ask the user to resolve decisions first (or suggest `grill-me`) instead of guessing.

## Mode Selection

- **Quick Scope (auto-downgrade)**: Single-module change, ≤3 files, no public API / schema / auth / build impact → output a **5-line summary** (Goal, Files, Non-goal, Edge case, Verify command) and ask to proceed.
- **Full Scope**: Multi-file change, shared interface/type change, refactor, migration, or risky bugfix → follow the workflow below.

## Full Scope Workflow

1. **Read the actual code first**: Trace callers, callees, types, tests, and config. Never plan from assumptions.
2. **Map the Blast Radius**: For changes touching shared modules, schemas, auth, persistence, or build configs, consult `references/blast-radius.md` to ensure no downstream impact is missed.
3. **Define the Contract** using this exact compact structure:
   - **Goal**: 1–2 sentences on the exact outcome.
   - **Non-Goals (Out of Scope)**: Explicitly list tempting adjacent refactors or cleanup you will NOT touch.
   - **Blast Radius & Invariants**: Affected entrypoints/callers/data contracts and invariants that must remain true.
   - **Minimal Execution Slices**: Ordered vertical steps (each small, testable, and reversible).
   - **Verification Plan**: Exact commands or assertions that will prove the change works.
4. **Surface Unknowns Early**: List any blocking ambiguity as sharp, bounded questions (max 3) before implementation begins.

## Red Flags (Stop & Re-check)

- Jumping straight into editing files while "still figuring out the impact."
- Listing vague verification like "make sure tests pass" instead of concrete commands.
- Sneaking unrelated cleanup or speculative abstractions ("for future extensibility") into the plan.
