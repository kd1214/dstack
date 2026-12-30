---
name: try-prototype
description: "Run isolated throwaway prototypes to validate technical assumptions or benchmark 2-3 competing approaches on real execution before committing to a design. Use when choosing between libraries, architectures, or algorithms where prose debate is unreliable. Do NOT use to edit production working-tree files, discover fuzzy product goals (use grill-me), or scope a decided design (use plan-change)."
license: MIT
metadata:
  stage: plan
  scope: extra
---

# Try Prototype (Isolated Spike & Arena Comparison)

Replace speculative pros/cons tables with **small, runnable throwaway code and real execution numbers**—without touching the production working tree.

## Iron Laws

1. **Zero working-tree pollution (`stage: plan` rule)**: Execute exclusively inside `/tmp/dstack-proto-<slug>-*` or a disposable `git worktree` on a temporary branch. NEVER modify files, install temporary packages, or leave artifacts in the user's active working tree.
2. **Same ruler for every candidate**: Lock objective evaluation criteria (exact workload, edge-case inputs, pass/fail thresholds) *before* running candidates.
3. **Explain every number**: Never report a bare latency, memory, or throughput figure without a baseline, noise/warmup check, and a 1-line explanation of *why* the metric moved.
4. **Clean teardown**: Stop background processes and remove temporary worktrees before finishing (keep lightweight `/tmp` scripts only if the user asks to inspect them).

## Mode Selection

### Mode A: Single Assumption Probe
Use when one uncertain API, query, runtime behavior, or edge case blocks planning:
1. Write the smallest self-contained reproduction/probe (`≤ 50` lines) in `/tmp/dstack-proto-<slug>/`.
2. Execute it and capture raw exit codes, stdout/stderr, and edge-case behavior.
3. Report whether the assumption holds or breaks, then hand off directly to `plan-change`.

### Mode B: Arena Mode (2–3 Competing Approaches)
Use when choosing between 2–3 plausible libraries, data structures, or architectures:
1. **Define the shared harness**: Create one common input fixture and objective check script in `/tmp/dstack-proto-<slug>/harness`.
2. **Run candidates independently**: Implement each candidate minimally (in subagent-capable hosts, run candidates in parallel subagents inside separate `/tmp` subdirectories or disposable worktrees).
3. **Benchmark & break-test**: Run the exact same harness against every candidate and record real execution outputs, code size/complexity, and failure modes.
4. **Select & Graft (`Arena Grafting`)**:
   - Pick the strongest winning base.
   - Explicitly identify any superior edge-case guard, ergonomics, or interface idea from the losing candidates worth **grafting** onto the winner.

## Output Format

- **Question Tested & Harness**: Exact assumption/options + workload run.
- **Measured Results**: Compact comparison table (raw metrics, edge-case pass/fail, lines/dependencies, failure modes).
- **Winner & Grafted Takeaways**: Chosen approach + any specific detail grafted from runner-up candidates + ready next step for `plan-change`.
