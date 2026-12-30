---
name: verify-work
description: "Verify completed code changes on the real runtime surface with fresh command output, audit git diff against requirements, and strip AI slop before claiming done. Use when finishing coding, debugging, or refactoring before committing or opening a PR. Do NOT use for pre-code planning (use plan-change), read-only adversarial code review (use review-code), or session handoffs."
license: MIT
metadata:
  stage: verify
  scope: core
---

# Verify Work

Prevent premature "done" claims and AI bloat by enforcing **real-surface proof + diff audit + de-slop cleanup** before commit or PR.

## Iron Laws

1. **No claim without fresh evidence**: Never state "tests pass", "build succeeds", or "bug is fixed" unless you executed the exact command **after the final edit** and observed its exit code and output.
2. **Real surface over proxies (`Prove It Works`)**: `"It compiles"`, file timestamps, and heavily mocked unit tests are proxies—not proof. Alongside automated tests, verify the **real artifact directly** whenever locally runnable (execute the real CLI command, hit the real local endpoint, inspect actual generated files/DB/UI output; check `AGENTS.md` and `docs/feature-map.md` if present for smoke-test recipes and user-facing contracts).
3. **Scope fidelity**: Do not expand scope or add features during verification. Only fix broken checks or strip slop introduced by the current diff.
4. **Fail loudly & explain numbers**: If a check cannot run (missing credentials, sandbox/network limit), mark it **UNVERIFIED** with the exact reason—never fabricate a pass. When reporting performance metrics, include the baseline and explain *why* the number moved.

## Workflow

### Step 1: Audit the Diff
- Inspect `git status` and `git diff` (staged + unstaged).
- Confirm every modified or untracked file belongs to the task; revert stray formatting churn or remove accidental scratch residue.
- Cross-check each acceptance criterion or bug reproduction case against the actual diff.

### Step 2: Strip AI Slop (Diff-Scoped)
- Review changed code and docs against `references/anti-slop.md`.
- Remove narrating comments, single-caller pass-through wrappers, unused imports/variables, debug logs, silent `catch {}` fallbacks, and AI filler prose.
- Leave unrelated existing code untouched.

### Step 3: Run Fast Checks & Real-Surface Proof
- Execute project checks from fastest to deepest: typecheck / lint → targeted tests → full relevant suite / build → **real-surface smoke check**.
- **Feature Map sync & regression guard**: If `docs/feature-map.md` exists and covers a touched user flow, exercise its **Reach → Drive → Observable Proof** steps. Treat unintended breaks as a **regression bug** and fix the code (never weaken map expectations to pass). When the task intentionally adds or changes UX or entrypoints, update `docs/feature-map.md` in the same change and highlight the update in the receipt for user confirmation.
- If Step 2 modified any file, **re-run verification after those cleanup edits**.

### Step 4: Emit a Concise Verification Receipt
Output a tight, scannable receipt:
- **Verdict**: `PASS` | `BLOCKED` | `PASS WITH UNVERIFIED GAPS`
- **Criteria Check**: Requirement → verified status.
- **Evidence**: Exact command(s) + exit code + key output lines (distinguishing test suite vs. real-surface check).
- **Cleanup**: Slop or stray edits removed (or `None`).
- **Residual Risks / Unverified**: Honest list of anything not executed or remaining edge cases.

## Red Flags (Reject Your Own Output)

- Phrases like "should work now", "looks good", or "passes as expected" without fresh command output.
- Trusting mocked unit tests alone when the real CLI, script, or server can be exercised locally in seconds.
- Citing a test run from *before* your last cleanup edit.
- Weakening a test assertion or `docs/feature-map.md` expectation to paper over a failing real-surface check.
