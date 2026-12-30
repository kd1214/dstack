# dstack

**English** | [简体中文](README.zh-CN.md)

> A **physically flat, logically layered, compose-over-rewrite, regression-driven** Agent Skills stack built on the [Agent Skills](https://agentskills.io) standard.

`dstack` does not try to reinvent a 60-skill monolith. It stays focused on a small, high-leverage core of opinionated personal engineering skills with zero god-router coupling, designed to compose cleanly with battle-tested open-source skills.

---

## Quick Map: Where Are You Stuck?

| Pain Point | Skill | When to Use |
| :--- | :--- | :--- |
| Goal is clear, worried the agent will rush into edits or miss downstream impact | `scope-design` | Before editing multi-file features or refactors |
| Worried the agent will claim "done/fixed" without proof or leave AI slop behind | `verify-evidence` | Before committing, opening a PR, or right after debugging |
| Context is getting full, switching models/tools, or pausing until tomorrow | `session-handoff` | Handing off state across sessions or agents |
| A skill misfired, undertriggered, or let an agent cut corners | `evolve-skill` | Turning real failures into regression cases + surgical patches |

---

## Skill Catalog (Drift-Guarded by `scripts/validate.mjs`)

<!-- dstack-catalog:start -->
| Skill | Layer | Tier | Purpose |
| :--- | :--- | :--- | :--- |
| `scope-design` | `frame` | `core` | Pre-code scoping, blast-radius mapping, and minimal vertical slices (auto-downgrades to 5-line quick scope on small changes) |
| `verify-evidence` | `verify` | `core` | Pre-completion verification with fresh command proof, diff audit, and AI de-slop cleanup |
| `session-handoff` | `flow` | `core` | Structured cross-session/cross-agent cold-start snapshot (stdout by default; zero-Git-pollution disk save) |
| `evolve-skill` | `meta` | `core` | Regression-first skill evolution: append JSON eval case first, patch surgically, pass L0 gate |
<!-- dstack-catalog:end -->

---

## Installation (Cherry-Pick, Never Kitchen-Sink)

### 1. Install the `dstack` Core Skeleton (Recommended Global)

Install explicitly with `--skill` flags so future `extended` additions never silently bloat your global context:

```bash
npx skills add kd1214/dstack -g \
  --skill scope-design \
  --skill verify-evidence \
  --skill session-handoff \
  --skill evolve-skill
```

> **Physical Poka-Yoke Isolation**: `skills/` strictly holds globally safe `core` and `extended` skills. Future stack-specific `domain` skills live under `domains/<stack>/skills/<stack>-<name>/`, so a global `-g` install can never pollute your global agent context with niche stack rules. Mount domain skills per project via:
> ```bash
> npx skills add https://github.com/kd1214/dstack/tree/main/domains/<stack>
> # or: npx skills add kd1214/dstack --full-depth --skill '<stack>-*'
> ```

### 2. Recommended Open-Source Base Stack (Compose over Rewrite)

`dstack` deliberately leaves commodity engineering workflows to specialized upstream repos:

```bash
# Open-ended product & requirements discovery (upstream of scope-design; includes grilling dependency)
npx skills add mattpocock/skills -g --skill grill-me --skill grilling

# Strict Red-Green-Refactor TDD (fills the build layer)
npx skills add mattpocock/skills -g --skill tdd

# Systematic root-cause debugging (hand off completion verification to dstack's verify-evidence)
npx skills add obra/superpowers -g --skill systematic-debugging

# Drafting brand-new skills & L2 A/B benchmarking / description optimization
npx skills add anthropics/skills -g --skill skill-creator
```

> **Conflict Avoidance Notes**:
> - If you install `dstack`'s `verify-evidence`, **do not** also install `obra/superpowers`'s `verification-before-completion` (they overlap; `verify-evidence` covers pre-completion verification semantics).
> - Use `grill-me` when product decisions (*what/why*) are still fuzzy; use `scope-design` once the goal is clear to lock down engineering boundaries and blast radius.

---

## Taxonomy & Evolution Charter

### 1. Logical Layering (`metadata.layer` × `metadata.tier`)

All skills obey the 1-level flat `agentskills.io` filesystem contract while declaring 2 orthogonal keys under `metadata` (zero empty placeholder folders, zero stage prefixes on core names):

- **5 Mutually Exclusive Layers (`layer`)**:
  - `frame` — Scoping & design (never edits business source code)
  - `build` — Implementation & fixes (zero custom skills in v1; compose upstream `tdd` / `systematic-debugging`)
  - `verify` — Evidence verification, diff review, and de-slop cleanup (never expands scope)
  - `flow` — Cross-phase handoffs, PR packaging, and delivery coordination
  - `meta` — Maintaining `dstack` skills, evals, and repository `AGENTS.md`
- **3 Installation Scopes (`tier`)**:
  - `core` (hard cap ≤ 8) — Daily cross-project essentials; two-word action-noun names (`<action>-<noun>`).
  - `extended` — General-purpose opt-in skills; two-word action-noun names.
  - `domain` (**never install globally**) — Project-scoped stack skills under `domains/<stack>/skills/<stack>-<name>/` with mandatory `<stack>-` prefix for `/` menu clustering and CLI glob filtering.

### 2. Anti-Bloat & Controlled Evolution Rules

1. **Rule of Three**: Only create a new skill after teaching an agent the same workflow ≥ 3 times with no satisfactory upstream option.
2. **Principles Stay in `references/`**: Never split coding principles into dozens of standalone `principle-*` skills.
3. **Size & Description Budgets**: `SKILL.md` body ≤ 300 lines (hard limit 500); `description` must be a single-line double-quoted string (`"..."`) using single quotes `'...'` instead of escaped `\"` (no `|`/`>` block scalars or `<`/`>` angle brackets), state both `Use when` and `Do NOT use`, and stay ≤ 550 chars (hard limit 700) to avoid undertriggering and stay compatible with `skill-creator` optimization loops.
4. **Tiered Evolution Loop (L0 → L1 → L2)**:
   - **L0 Static Gate**: `npm run validate` (zero dependencies, 0 tokens, <1s) validates Flat YAML frontmatter, native `evals/*.json` schemas, internal `references/` links, `README` catalog sync, and capacity caps.
   - **L1 Failure-Driven Micro-Regression**: Run `evolve-skill` after real misses to append to `evals/<name>/triggers.json` or `evals.json` before patching `SKILL.md`.
   - **L2 Deep Benchmarking**: Feed root `evals/<name>/triggers.json` / `evals.json` explicitly into `anthropics/skills` `skill-creator` before major rewrites (never create `<skill-dir>/evals/`). Use `scripts.run_eval` or `scripts.run_loop --holdout 0` on 6-item L1 seeds, and expand to 16–20 balanced queries before running default `--holdout 0.4` optimization.
5. **Git-Native Retirement**: No `archive/` folder (prevents empty-dir noise and recursive `SKILL.md` false discovery). Retire skills with `git rm -r skills/<old> evals/<old>`, commit `retire(<old>): <reason>`, and optionally tag `retired/<old>-YYYYMMDD`.
6. **Deferred Tooling Trigger**: Only introduce declarative `profiles.json` or `.claude-plugin/marketplace.json` once `skills/` reaches **≥ 12 skills**.

---

## Maintainer Dev Setup

Requires **Node.js >= 20.11.0** (zero npm dependencies).

```bash
# 1. Run L0 static validation gate
npm run validate

# 2. Run zero-dependency node:test suite for validate & dev:link
npm test

# 3. Symlink skills/* into ~/.agents/skills/ (safe preflight aborts on non-symlink dirs; pass -- --force to overwrite a copy-install)
npm run dev:link
```

> **Multi-Host Note**: If your agent scans a separate directory (such as `~/.claude/skills/`), link it to `~/.agents/skills/` via `npx skills` once so all hosts share live symlinks—`evolve-skill` resolves chained symlinks (`~/.claude/skills/<name> -> ~/.agents/skills/<name> -> <dstack>/skills/<name>`) via `realpath` automatically. On environments without symlinks, set `DSTACK_REPO=/abs/path/to/dstack` so `evolve-skill` enters Maintainer Mode.

---

## License

[MIT](LICENSE)
