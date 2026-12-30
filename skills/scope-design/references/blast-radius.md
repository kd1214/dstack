# Blast Radius Checklist

Use this checklist during **Full Scope** planning whenever a change touches shared code, interfaces, data, or tooling. Skip sections that clearly do not apply.

## 1. Callers & Contracts
- [ ] Grep all direct and dynamic callers (including tests, CLI commands, scripts, and re-exports).
- [ ] Check public function signatures, exported types, HTTP/RPC payloads, and CLI flags for backward compatibility.
- [ ] Identify implicit conventions (ordering, nullability, error codes, exit codes, env var defaults).

## 2. State, Data & Persistence
- [ ] Database schema, migrations, cache keys, serialized JSON/YAML formats, or local state files affected?
- [ ] Is the change idempotent and safe under partial failure or rollback?
- [ ] Are existing stored records / older clients handled cleanly?

## 3. Security, Concurrency & Side Effects
- [ ] Auth, permissions, input validation, path traversal, or secret handling touched?
- [ ] Race conditions, retries, timeouts, or file-locking assumptions changed?
- [ ] External side effects (network calls, webhooks, file writes, git operations) safely bounded?

## 4. Build, Packaging & Runtime Boundaries
- [ ] Package exports, lockfiles, bundler/TS config, CI workflows, or OS differences (macOS vs Linux) impacted?
- [ ] Any hidden cross-repo or downstream consumer assumptions?

## 5. Rollback & Safe Slicing
- [ ] Can the work land in independent vertical slices without leaving a broken intermediate state?
- [ ] If the change fails after merge, what is the exact revert path?
