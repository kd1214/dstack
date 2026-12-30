# dstack

**English** | [简体中文](README.zh-CN.md)

> A **physically flat, `5×3` stage-scoped, compose-over-rewrite, regression-driven** Agent Skills stack built on the [Agent Skills](https://agentskills.io) standard.

`dstack` avoids 60-skill monoliths and god-routers. It distills the sharpest engineering guardrails—structural shape comparison, real-surface verification, proof-backed adversarial review, isolated arena prototyping, and zero-pollution handoffs—into **9 `<verb>-<noun>` skills** with **9 distinct leading verbs** (`/pla`, `/ver`, `/rev`, `/shi`, `/wri`, `/tun`, `/try`, `/tra`, `/syn`), designed to compose cleanly with battle-tested open-source skills.

---

## 1. Quick Map: Where Are You Stuck?

| Situation / Pain Point | Skill | Scope | Trigger Mode | How to Trigger (Auto vs. Manual `/skill`) |
| :--- | :--- | :--- | :--- | :--- |
| Product goal is clear, worried the agent will rush into edits, pick a bad state shape, or miss callers | `plan-change` | `core` | **Auto** *(or `/plan-change`)* | Auto-triggers on prompts like *"Before editing files, plan this refactor/migration/multi-file feature"* |
| Torn between 2–3 libraries or architectures and tired of hallucinated pros/cons tables | `try-prototype` | `extra` | **Manual preferred** (`/try-prototype`) | Run `/try-prototype` (or explicitly ask to benchmark throwaway prototypes in `/tmp` without touching repo files) |
| Jumping into an unfamiliar multi-layer codebase or a suspicious legacy workaround | `trace-code` | `extra` | **Manual preferred** (`/trace-code`) | Run `/trace-code` (or ask to trace cross-file `file:line` call chains + `git log -S` archaeology; kept strict to avoid firing on simple Q&A) |
| Worried the agent will claim "done" from mocked tests alone or leave AI slop in the diff | `verify-work` | `core` | **Semi-auto** *(recommend `/verify-work`)* | Auto-triggers when asked to *"verify my changes / prove it works / strip slop before commit"*; invoke `/verify-work` explicitly so the agent never skips it after coding |
| Need a strict read-only audit of a PR/branch/repo—or need to sanity-check external PR comments | `review-code` | `core` | **Auto** *(or `/review-code`)* | Auto-triggers on *"Review PR #X / branch / repo"* or *"Check whether these reviewer comments are actually valid"* |
| Ready to commit and open a PR without blind `git add .`, leaked `.env` files, or fluffy PR text | `ship-pr` | `core` | **Semi-auto** *(recommend `/ship-pr`)* | Auto-triggers on *"split atomic commits and open/update a PR"*; invoke `/ship-pr` explicitly if you want PR shaping + staging guardrails instead of a bare `git commit` |
| Context window is hitting 85%, switching models/tools, or stopping for the day | `write-handoff` | `core` | **Auto** *(or `/write-handoff`)* | Auto-triggers on *"context is full / switching sessions / write a handoff snapshot"* (will not fire on `/compact`) |
| An installed skill misfired, undertriggered, or let an agent cut corners | `tune-skill` | `core` | **Auto** *(or `/tune-skill`)* | Auto-triggers on *"<skill> missed a trigger / misfired / failed to catch X—record regression and tune it"* |
| Project lacks `AGENTS.md` (or `CLAUDE.md` bloated to 300+ lines of stale directory trees) | `sync-rules` | `extra` | **Auto** *(or `/sync-rules`)* | Auto-triggers on *"bootstrap/prune AGENTS.md or CLAUDE.md"* or *"record this repo landmine"* |

> **How Auto-Triggering Works**: Under the `agentskills.io` standard, every installed skill injects only its `name` + `description` into the agent's system prompt. When your natural-language prompt semantically matches a skill's `Use when ...` clause (and avoids `Do NOT use ...`), the agent loads that `SKILL.md` automatically. Because LLMs occasionally undertrigger on short commands (e.g., *"done, commit it"*), **all 9 skills also support explicit manual invocation via `/<skill-name>`** (unique 3-letter prefixes: `/pla`, `/try`, `/tra`, `/ver`, `/rev`, `/shi`, `/wri`, `/tun`, `/syn`).

---

## 2. Skill Catalog (Drift-Guarded by `scripts/validate.mjs`)

<!-- dstack-catalog:start -->
| Skill | Stage | Scope | Purpose |
| :--- | :--- | :--- | :--- |
| `plan-change` | `plan` | `core` | Pre-code planning: compare >=2 data/interface shapes, map blast radius, and slice risk-first (auto-downgrades to 5-line Quick Plan) |
| `verify-work` | `verify` | `core` | Pre-completion proof on the real runtime surface (beyond mocked proxies), diff audit, and code/prose de-slop |
| `review-code` | `verify` | `core` | Read-only adversarial review requiring repro/trace proof, structural-depth checks, and anti-sycophancy PR comment triage |
| `ship-pr` | `ship` | `core` | Safe atomic commit slicing with git guardrails (no blind `git add .`) and concise, evidence-backed PR delivery |
| `write-handoff` | `ship` | `core` | Cold-start cross-session snapshot separating verified facts, decisions, and dead ends (stdout default; zero-Git-pollution save) |
| `tune-skill` | `tune` | `core` | Regression-first skill tuning: record JSON eval case first, encode rules structurally where possible, pass L0 gate |
| `try-prototype` | `plan` | `extra` | Isolated `/tmp` or disposable worktree prototyping: benchmark 1-3 competing approaches and graft runner-up strengths |
| `trace-code` | `plan` | `extra` | Read-only end-to-end runtime `file:line` flow tracing (`UNTRACED` flagged honestly) + `git log -S/-L` archaeology |
| `sync-rules` | `tune` | `extra` | Bootstrap, prune, and sync `<=100`-line `AGENTS.md` / `CLAUDE.md` with `exit 0` commands, smoke recipes, and repo landmines |
<!-- dstack-catalog:end -->

---

## 3. End-to-End Workflows & Real-World Scenarios

### Lifecycle Pipeline (`Plan → Build → Verify → Ship + Tune`)

```mermaid
flowchart LR
  G["Upstream: grill-me<br/>(Fuzzy what/why)"] --> P0["try-prototype (extra)<br/>(2-3 routes in /tmp)"]
  T0["trace-code (extra)<br/>(Unfamiliar flow/history)"] --> P1["plan-change (core)<br/>(Shapes + Blast radius + Slices)"]
  P0 --> P1
  G --> P1
  P1 --> B["Upstream: tdd / diagnosing-bugs<br/>(Build & root-cause fix)"]
  B --> V1["verify-work (core)<br/>(Real-surface proof + De-slop)"]
  V1 --> V2["review-code (core)<br/>(Optional adversarial audit)"]
  V1 --> S1["ship-pr (core)<br/>(Atomic commits + Crisp PR)"]
  V2 --> S1
  B -. "Pause / 85% context" .-> S2["write-handoff (core)<br/>(Cold-start snapshot)"]
  T1["sync-rules (extra)<br/>(<=100-line AGENTS.md)"] -. "Feeds smoke recipes" .-> V1
  T2["tune-skill (core)<br/>(Red -> Patch -> L0 gate)"] -. "Sharpens skills" .-> P1
```

### 5 Concrete Usage Scenarios

#### Scenario A: Building a Multi-File Feature or State Refactor (Daily Core Loop)
1. **Clarify requirements *(only if product goals are fuzzy)***: Run upstream `/grill-me` to settle open product questions.
2. **Lock the engineering contract**: Invoke **`/plan-change`** (or ask *"Before editing files, plan migrating our webhook retry state..."*).
   - Small `<=3`-file tweak? Automatically downgrades to a **5-line Quick Plan**.
   - Structural change? Sketches **≥2 concrete type/interface shapes**, eliminates boolean-flag soup, checks `references/blast-radius.md` (including Chesterton's Fence git history), and orders risk-first vertical slices.
3. **Implement**: Execute slices using upstream `/tdd` or normal coding.
4. **Prove it works & strip slop**: Invoke **`/verify-work`**. Audits `git status`/`git diff`, removes code and prose AI tells (`references/anti-slop.md`), runs unit/type checks **plus a real-surface smoke test** (actual CLI/API/artifact check), and outputs a Verification Receipt.
5. **Deliver cleanly**: Invoke **`/ship-pr`**. Excludes `.env*` and scratch residue, slices logical atomic commits without `git add .`, and creates/updates a fluff-free PR detailing Summary & Why, Verification Evidence, and Merge Dangers & Rollback.

#### Scenario B: Choosing Between Competing Libraries or Designs (`Arena` Workflow)
- **Trigger**: *"Compare Zod vs Valibot vs ArkType on our 50k/s webhook payload shape without touching the repo."* → **`/try-prototype`**.
- **What happens**: Builds an objective shared harness inside `/tmp/dstack-proto-*` (or a disposable `git worktree`), runs all candidates against identical edge-case and timing inputs, explains the numbers against baseline, selects the winning base, **grafts** any cleaner edge-case pattern from runner-up candidates, and hands off to **`/plan-change`**.

#### Scenario C: Onboarding to an Unfamiliar Repo & Fixing a Nasty Legacy Bug
1. **Calibrate project rules**: Run **`/sync-rules`** once to distill a `<=100`-line `AGENTS.md` containing verified `exit 0` test commands, a real-surface smoke recipe, and repo landmines (zero directory-tree bloat).
2. **Map the mystery code**: Run **`/trace-code`** (*"Trace order refund from HTTP controller through BullMQ to Postgres and check git history for why `skipLedgerLock` exists"*). Produces an exact `file:line` hop chain (`UNTRACED` marked honestly if dynamic) plus `git log -S/-L` commit proof.
3. **Fix & prove**: Isolate the root cause with upstream `/diagnosing-bugs`, then run **`/verify-work`** to prove the fix on the real runtime surface.

#### Scenario D: Auditing a PR or Pushing Back on Wrong Reviewer Comments
- **Mode A (Adversarial Review)**: *"Review PR #42—only report bugs you can prove."* → **`/review-code`** runs strictly read-only (spawning fresh-context adversarial subagents on large diffs), checks Behavioral/Security traps and Ousterhout shallow-module smells (`references/review-lenses.md`), and drops any claim lacking a `/tmp` repro or exact `file:line` failure trace.
- **Mode B (Triage External Feedback)**: *"A reviewer claims `parseConfig` crashes on empty strings—check before editing."* → **`/review-code`** verifies callers/types first and classifies comments into `must-fix`, `consider`, or `dismissed` (with proof) instead of blindly agreeing.

#### Scenario E: Context Full at Night, or a Skill Let an Agent Cut Corners
- **Pausing / Switching Sessions**: Invoke **`/write-handoff`**. Prints a `<=60`-line snapshot separating verified facts, key decisions, and dead ends (or saves invisibly to `$(git rev-parse --git-dir)/dstack-handoff.md` when asked).
- **Repairing a Skill Misfire**: Invoke **`/tune-skill`**. Appends a failing case to `evals/<skill>/triggers.json` or `evals.json` first, asks whether `scripts/validate.mjs` or a test can block the bug structurally before adding prose, and validates exit code `0`.

---

## 4. Detailed Skill Reference

### `core` Skills (6/8 Capacity Used — Recommended Global Install)

1. **[`plan-change`](skills/plan-change/SKILL.md)** (`stage: plan` · `scope: core`)
   - **Core Guardrails**: Strictly read-only; auto-downgrades small tweaks to 5 lines; Full Plan enforces sketching **≥2 concrete type/signature shapes**, single state ownership (banning boolean-flag soup), **Subtract Before You Add** (redesigning 3rd-time patch sites), and [blast-radius.md](skills/plan-change/references/blast-radius.md) checks.
2. **[`verify-work`](skills/verify-work/SKILL.md)** (`stage: verify` · `scope: core`)
   - **Core Guardrails**: Fresh command execution required *after* final cleanup edit; **Real Surface > Proxies** (compilation and mocked tests alone do not count when the real CLI/API/UI can run locally); syncs user-facing `docs/feature-map.md` contracts on intentional UX changes while banning expectation weakening on regressions; diff-scoped code & prose cleanup via [anti-slop.md](skills/verify-work/references/anti-slop.md).
3. **[`review-code`](skills/review-code/SKILL.md)** (`stage: verify` · `scope: core`)
   - **Core Guardrails**: Strictly read-only; **"a finding nobody proved is just an opinion"** (requires non-destructive repro output or exact `file:line` trace); covers behavioral/security bugs and Ousterhout deep-module checks via [review-lenses.md](skills/review-code/references/review-lenses.md); anti-sycophancy Mode B for external PR review triage.
4. **[`ship-pr`](skills/ship-pr/SKILL.md)** (`stage: ship` · `scope: core`)
   - **Core Guardrails**: Requires prior verification; bans `git add .` / `-A` / `--no-verify` / reckless `--force`; blocks `.env*` and scratch residue; slices atomic commits; shapes fluff-free PRs with Summary & Why, Verification Evidence, and Merge Dangers & Rollback (graceful offline fallback when `gh` is unavailable).
5. **[`write-handoff`](skills/write-handoff/SKILL.md)** (`stage: ship` · `scope: core`)
   - **Core Guardrails**: Strict Fact vs. Hypothesis separation; preserves Decision + Rationale + Dead Ends trail; zero working-tree Git pollution (stdout by default; `<git-dir>/dstack-handoff.md` only on request).
6. **[`tune-skill`](skills/tune-skill/SKILL.md)** (`stage: tune` · `scope: core`)
   - **Core Guardrails**: Deterministic 3-step `dstack` repo discovery (`cwd` → chained symlink `realpath` → `$DSTACK_REPO`); **Structure First, Prose Last**; regression eval JSON written before `SKILL.md` edits; Consumer Fallback Mode refuses to mutate copy-installed `~/.agents/skills/` files.

### `extra` Skills (3 Opt-In Cross-Project Skills)

7. **[`try-prototype`](skills/try-prototype/SKILL.md)** (`stage: plan` · `scope: extra`)
   - **Core Guardrails**: Executes exclusively in `/tmp/dstack-proto-*` or disposable `git worktree` (zero working-tree edits); supports Single Probe and 2–3 candidate **Arena Mode** with **Winner Grafting** and baseline-explained numbers.
8. **[`trace-code`](skills/trace-code/SKILL.md)** (`stage: plan` · `scope: extra`)
   - **Core Guardrails**: Strictly read-only; every hop cites a verified `file:line` (unresolved dynamic hops marked `UNTRACED`); pairs runtime tracing with `git log -S/-L` archaeology; strict negative boundary protects casual single-file Q&A.
9. **[`sync-rules`](skills/sync-rules/SKILL.md)** (`stage: tune` · `scope: extra`)
   - **Core Guardrails**: **Structure First, Prose Last** (4-tier enforcement ladder + prove & retire); hard `≤ 100`-line cap on `AGENTS.md`; zero `ls`/`tree` dumps; every documented command verified `exit 0`; captures Real-Surface Smoke Recipes (and auto-generates/refreshes user-centric `docs/feature-map.md` for multi-surface apps) plus session Repo Landmines; keeps `CLAUDE.md` as a thin `@AGENTS.md` pointer.

---

## 5. Installation (Cherry-Pick, Never Kitchen-Sink)

### 1. Install the `dstack` Core Skeleton (6 Skills, Recommended Global)

Install explicitly with `--skill` flags so opt-in `extra` additions never silently enter your always-on global prompt:

```bash
npx skills add kd1214/dstack -g \
  --skill plan-change \
  --skill verify-work \
  --skill review-code \
  --skill ship-pr \
  --skill write-handoff \
  --skill tune-skill
```

### 2. Optional: Install `extra` Skills or Project-Scoped `stack` Skills

```bash
# Opt-in cross-project extra skills (install globally or per project as needed)
npx skills add kd1214/dstack -g \
  --skill try-prototype \
  --skill trace-code \
  --skill sync-rules
```

> **Physical Poka-Yoke Isolation**: `skills/` strictly holds globally safe `core` and `extra` skills. Future tech-stack-specific `stack` skills live under `stacks/<stack>/skills/<stack>-<name>/`, so a global `-g` install can never pollute your global agent context with framework-specific rules. Mount `stack` skills per project via:
> ```bash
> npx skills add https://github.com/kd1214/dstack/tree/main/stacks/<stack>
> # or: npx skills add kd1214/dstack --full-depth --skill '<stack>-*'
> ```

### 3. Recommended Open-Source Base Stack (Compose over Rewrite)

`dstack` composes directly with specialized upstream skills instead of reinventing them:

```bash
# Open-ended product discovery (upstream of plan-change; includes grilling dependency)
npx skills add mattpocock/skills -g --skill grill-me --skill grilling

# Strict Red-Green-Refactor TDD (fills the build stage)
npx skills add mattpocock/skills -g --skill tdd

# Phase-gated root-cause bug diagnosis (pick ONE of the two below, NOT both!)
npx skills add mattpocock/skills -g --skill diagnosing-bugs
# Alternative for multi-service root-cause tracing:
# npx skills add obra/superpowers -g --skill systematic-debugging

# Drafting brand-new skills & L2 A/B benchmarking / description optimization
npx skills add anthropics/skills -g --skill skill-creator

# Optional zero-dependency pstack utilities (standalone prose de-slop & general-chat intent restatement)
npx skills add backnotprop/pstack -g --skill unslop --skill in-your-own-words
```

> **Conflict Avoidance Notes**:
> - **Bug diagnosis**: Install **either** `mattpocock/skills` `diagnosing-bugs` **or** `obra/superpowers` `systematic-debugging` globally—never both (their bugfix triggers overlap 100%; `diagnosing-bugs` keeps your upstream footprint to just 2 repos).
> - **Pre-completion verification**: Do **not** install `obra/superpowers` `verification-before-completion` alongside `dstack` `verify-work`.
> - **Discovery vs. Planning**: Use `grill-me` when *what/why* product goals are fuzzy; use `try-prototype` when benchmarking technical routes; use `plan-change` once the goal and route are clear.

---

## 6. `5×3` Taxonomy & Evolution Charter

### 1. Orthogonal Stage × Scope (`metadata.stage` × `metadata.scope`)

All skills obey the 1-level flat `agentskills.io` filesystem contract while declaring 2 orthogonal keys under `metadata`:

- **5 Active-Verb Lifecycle Stages (`stage`)**:
  - `plan` — Pre-code tracing, isolated prototyping, and change planning (never edits working-tree business source code)
  - `build` — Implementation & bugfixes (zero custom skills in v1; compose upstream `tdd` + `diagnosing-bugs`)
  - `verify` — Real-surface completion proof, de-slop cleanup, and read-only adversarial code review (never expands scope)
  - `ship` — Outbound delivery & handoff: atomic commit/PR packaging and cold-start session handoffs
  - `tune` — Calibrating `dstack` skills/evals and repository `AGENTS.md` instruction files
- **3 Installation Scopes (`scope`)**:
  - `core` (hard cap ≤ 8; currently 6/8) — Daily cross-project essentials; `<verb>-<noun>` two-word names.
  - `extra` — High-value opt-in cross-project workflows; `<verb>-<noun>` two-word names.
  - `stack` (**never install globally**) — Tech-stack-specific skills under `stacks/<stack>/skills/<stack>-<name>/` with mandatory `<stack>-` prefix.

### 2. Anti-Bloat & Controlled Evolution Rules

1. **Rule of Three**: Only create a new skill after teaching an agent the same workflow ≥ 3 times with no clean upstream option.
2. **Principles Stay in `references/`**: Never fracture coding principles into dozens of standalone `principle-*` skills.
3. **Structure First, Prose Last**: Encode recurring rules in `scripts/validate.mjs`, tests, or templates before adding prose warnings.
4. **Size & Description Budgets**: `SKILL.md` body ≤ 300 lines (hard limit 500); `description` must be a single-line double-quoted string (`"..."`) using single quotes `'...'` instead of escaped `\"` (no `|`/`>` block scalars or `<`/`>` angle brackets), state both `Use when` and `Do NOT use`, and stay ≤ 550 chars (hard limit 700).
5. **Tiered Evolution Loop (L0 → L1 → L2)**:
   - **L0 Static Gate**: `npm run validate` + `npm test` (zero dependencies, 0 tokens, <1s).
   - **L1 Failure-Driven Micro-Regression**: Run `tune-skill` after real misses to append to `evals/<name>/triggers.json` or `evals.json` before patching `SKILL.md`.
   - **L2 Deep Benchmarking**: Pass root `evals/<name>/triggers.json` / `evals.json` explicitly into `anthropics/skills` `skill-creator` (never create `<skill-dir>/evals/`).
6. **Git-Native Retirement & Deferred Tooling**: No `archive/` directory (`git rm -r` + `retire(<old>): <reason>` commit). Defer `profiles.json` or marketplace manifests until `skills/` reaches **≥ 12 skills**.

---

## 7. Maintainer Dev Setup

Requires **Node.js >= 20.11.0** (zero npm dependencies).

```bash
# 1. Run L0 static validation gate across all 9 skills, evals, and bilingual READMEs
npm run validate

# 2. Run zero-dependency node:test suite for validate & dev-link
npm test

# 3. Symlink skills/* into ~/.agents/skills/ (preflight aborts on non-symlink dirs; auto-prunes stale renamed links from this repo)
npm run dev:link
```

> **Multi-Host Note**: If your host scans a separate directory (such as `~/.claude/skills/`), link it to `~/.agents/skills/` via `npx skills` once—`tune-skill` follows chained symlinks via `realpath` automatically. On environments without symlinks, set `DSTACK_REPO=/abs/path/to/dstack` so `tune-skill` enters Maintainer Mode.

---

## License

[MIT](LICENSE)
