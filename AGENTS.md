# dstack Agent Rules

Zero-dependency Agent Skills repository (`Node.js >= 20.11.0`, ESM). Keep instructions minimal—everything checked by `scripts/validate.mjs` is enforced structurally and omitted here.

## Verified Commands

- **L0 Static Gate** (Flat YAML, budgets, links, `evals/`, `stacks/` topology, bilingual README catalog sync):
  `npm run validate`
- **Full Unit Test Suite** (16 `node:test` cases covering `validate.mjs` & `dev-link.mjs`):
  `npm test`
- **Targeted Single Test**:
  `node --test --test-name-pattern="baseline" tests/validate.test.mjs`
- **Dev Symlink Install** (links `skills/*` to `~/.agents/skills/` and prunes stale renamed repo links):
  `npm run dev:link`

## Real-Surface Smoke Recipe (for `verify-work`)

Beyond `npm test`, verify both CLI entrypoints directly on a clean target without touching `~/.agents/skills/`:

```bash
node scripts/validate.mjs --root .
node scripts/dev-link.mjs --target /tmp/dstack-smoke && rm -rf /tmp/dstack-smoke
```

## Architecture Boundaries

- **Zero npm dependencies**: Keep `scripts/` and `tests/` pure Node.js built-ins (`node:fs`, `node:path`, `node:test`).
- **Structure before prose**: Enforce repeatable repo constraints in `scripts/validate.mjs` + `tests/validate.test.mjs` first; delete any `AGENTS.md` or `SKILL.md` rule once tooling makes the mistake impossible.
- **Compose over rewrite**: Do not duplicate upstream `grill-me`, `tdd`, `diagnosing-bugs`, or `skill-creator`. Keep coding principles inside skill `references/` rather than standalone `principle-*` skills.
- **Regression-first skill edits**: When fixing a trigger or behavior failure in any `skills/*`, append a case to `evals/<skill>/triggers.json` or `evals.json` before patching `SKILL.md`.
- **Bilingual README parity**: Keep `README.md` and `README.zh-CN.md` aligned whenever skills, taxonomy, or workflows change.

## Repo Landmines

- **Never create `<skill-dir>/evals/`**: When running external `skill-creator`, pass root `evals/<skill>/triggers.json` or `evals.json` explicitly—`validate.mjs` rejects `evals/` inside `skills/` or `stacks/`.
- **Do not leave `.bak` folders inside `~/.agents/skills/`**: Host agents recursively scan that directory; move conflicting copy-installed directories outside `~/.agents/skills/` before running `npm run dev:link` (or pass `-- --force` intentionally).
- **Retire via Git, never `archive/`**: Remove retired skills with `git rm -r skills/<old> evals/<old>` so `SKILL.md` walkers never rediscover them.
- **Case-insensitive macOS filesystems**: Always create `SKILL.md` in exact uppercase (`validate.mjs` enforces exact case via directory entries).
