---
name: trace-code
description: "Trace end-to-end runtime execution and data flows across files with exact file:line hops, and uncover why non-obvious legacy logic exists via git history archaeology. Use when navigating unfamiliar multi-layer flows or checking Chesterton's Fence before modifying weird code. Do NOT use for simple single-file syntax explanations, pre-edit change planning (use plan-change), or active bug fixing."
license: MIT
metadata:
  stage: plan
  scope: extra
---

# Trace Code (Runtime Flow & Git Archaeology)

Build an **exact, citation-backed map of how an unfamiliar flow executes and why legacy constraints exist**—with zero guessing.

## Iron Laws

1. **Strictly read-only**: Do NOT edit, format, or create files in the repository.
2. **No unverified hops**: Every step in the trace must cite an actually-read `file:line` and symbol. If dynamic dispatch, reflection, external RPC, or missing config hides the next hop, label it **`UNTRACED (<exact reason>)`**—never bridge gaps by guessing from naming conventions.
3. **Guard the context window**: On large codebases in subagent-capable hosts, delegate broad cross-directory grep sweeps to a faster/cheaper read-only research subagent (`flash` / `haiku` / fast tier) and return only verified `file:line` hops for final synthesis in the main conversation.

## Workflow

### Step 1: Trace Runtime & Data Mechanics (`How`)
- Locate the real entrypoint (CLI command, HTTP route, event subscriber, cron job, or UI action).
- Follow execution step-by-step across middleware, domain logic, async queues/events, external calls, and persistence sinks.
- At each hop, record **where data shape mutates**, **key branching guards**, and **external side effects**.

### Step 2: Excavate Historical Intent (`Why` / Chesterton's Fence)
Run this step whenever the user asks *why* something is built a certain way, or when the trace hits a strange workaround, magic constant, or seemingly redundant guard:
- Run `git log -S '<symbol_or_literal>' -p -n 5` or `git log -L <start>,<end>:<file>` to find the commit(s) that introduced or last reshaped the logic.
- Distinguish **still-load-bearing invariants** (e.g., fixing a race condition or OS edge case) from **obsolete historical scaffolding** whose upstream constraint no longer exists.

### Step 3: Emit a Scannable Trace Map

- **TL;DR**: 2–3 sentences directly answering how the flow runs (and why, if traced in git history).
- **Verified Execution Chain**:
  1. `<file>:<line>` (`<symbol>`) — Entry trigger & initial input shape.
  2. `<file>:<line>` (`<symbol>`) — Key transform / guard / side effect.
  3. *(Flag any `UNTRACED` boundary explicitly.)*
- **Git Archaeology (`Chesterton's Fence`)** *(when applicable)*:
  - `<short-sha>` (`YYYY-MM-DD`, `<commit title>`) — Original constraint solved, and whether removing/changing it today is safe or dangerous.
