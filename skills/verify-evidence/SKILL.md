---
name: verify-evidence
description: "Verify code changes with fresh command output, audit git diff against acceptance criteria, and strip AI slop before completion. Use when finishing a task, before committing or opening a PR, or right after debugging/refactoring before claiming anything is done or fixed. Do NOT use for pre-code planning or cross-session handoffs."
license: MIT
metadata:
  layer: verify
  tier: core
---

# Verify with Evidence

Prevent premature "done" claims and AI code bloat by enforcing **fresh proof + diff audit + de-slop cleanup** before handoff or commit.

## Iron Laws

1. **No claim without fresh evidence**: Never state "tests pass", "build succeeds", or "bug is fixed" unless you executed the exact verification command **after the final edit** and observed its exit code and output.
2. **Scope fidelity**: Do not expand scope or add new features during verification. Only fix broken checks or remove slop introduced by the current change.
3. **Fail loudly**: If a check cannot run (missing credentials, sandbox/network limit, unavailable environment), mark it **UNVERIFIED** with the exact reason—never infer or fabricate a pass.

## Workflow

### Step 1: Audit the Diff
- Inspect `git status` and `git diff` (staged + unstaged).
- Verify every modified file belongs to the requested task; flag stray formatting churn, accidental edits, or untracked junk files.
- Check each acceptance criterion or bug reproduction condition against the actual diff.

### Step 2: Strip AI Slop (Scoped to Your Diff)
- Review your changed lines against `references/anti-slop.md`.
- Remove redundant narrating comments, single-caller pointless wrappers, unused imports/variables, leftover debug prints, and silent catch-all fallbacks that hide bugs.
- Keep existing untouched code clean—do not go on a repo-wide cleanup crusade.

### Step 3: Run Real Verification Commands
- Run the project's actual checks in order of fast feedback: typecheck / lint → targeted tests → full relevant test suite / build.
- If you made any de-slop edits in Step 2, **re-run verification after those edits**.

### Step 4: Emit a Concise Verification Receipt
Output a tight, scannable receipt:
- **Verdict**: `PASS` | `BLOCKED` | `PASS WITH UNVERIFIED GAPS`
- **Criteria Check**: Bullet list mapping each requirement → verified status.
- **Evidence**: Exact command(s) run + exit code + key output lines.
- **Cleanup**: Brief note of any slop/stray edits removed (or `None`).
- **Residual Risks / Unverified**: Honest list of anything not executed or edge cases remaining.

## Red Flags (Reject Your Own Output)

- Phrases like "should work", "looks good", "passes as expected" without command output.
- Citing a test run from *before* your last edit.
- Leaving `console.log`, `TODO` placeholders, or defensive `try/catch { return null }` hacks in the diff.
