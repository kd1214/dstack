# Blast Radius Checklist

Use this checklist during **Full Plan** scoping whenever a change touches shared code, interfaces, legacy guards, data, or tooling. Skip sections that clearly do not apply.

## 1. Callers, Contracts & History
- [ ] Grep all direct and dynamic callers (including tests, CLI commands, scripts, and re-exports).
- [ ] Check public function signatures, exported types, HTTP/RPC payloads, and CLI flags for backward compatibility.
- [ ] Identify implicit conventions (ordering, nullability, error codes, exit codes, env var defaults).
- [ ] **Chesterton's Fence**: Before deleting or rewriting a strange legacy guard, fallback, or workaround, inspect `git log -S` / `git log -L` to ensure you do not re-introduce a historical bugfix.

## 2. State, Data & Persistence
- [ ] Does every piece of mutable or persisted state have a **single source of truth** (no manually synchronized duplicate flags)?
- [ ] Are complex lifecycles modeled as explicit state unions/transitions rather than invalid combinations of booleans?
- [ ] Database schema, migrations, cache keys, serialized JSON/YAML formats, or local state files affected?
- [ ] Is the change idempotent and safe under partial failure, retry, or rollback?

## 3. Security, Concurrency & Side Effects
- [ ] Auth, permissions, untrusted input validation, path traversal, or secret handling touched?
- [ ] Race conditions, retries, timeouts, ordering, or file-locking assumptions changed?
- [ ] External side effects (network calls, webhooks, file writes, git operations) safely bounded?

## 4. Build, Packaging & Runtime Boundaries
- [ ] Package exports, lockfiles, bundler/TS config, CI workflows, or OS differences (macOS vs Linux vs Windows) impacted?
- [ ] Any hidden cross-repo or downstream consumer assumptions?

## 5. Rollback & Risk-First Slicing
- [ ] Are slices ordered to validate the highest-risk boundary first without leaving a broken intermediate state?
- [ ] If the change fails after merge, what is the exact revert or mitigation path?
