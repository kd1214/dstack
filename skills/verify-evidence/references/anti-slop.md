# Anti-Slop Checklist (Diff-Scoped)

Apply only to lines added or modified in the current change.

## Code Hygiene
- [ ] **No narrating comments**: Delete comments that merely restate the next line (`// increment counter`, `// check if user exists`). Keep comments only for non-obvious *why*, invariants, or workarounds.
- [ ] **No one-caller indirection**: Collapse helper functions/classes invented for a single call site unless they isolate genuine complexity or a testable boundary.
- [ ] **No speculative abstractions**: Remove unused parameters, premature plugin hooks, empty interfaces, or "just in case" feature flags.
- [ ] **No silent error swallowing**: Reject `catch {}` or fallback defaults that hide broken invariants unless explicitly required.
- [ ] **No debug residue**: Strip `console.log`, `print`, temporary fixtures, commented-out code blocks, or stray scratch files.

## Diff Hygiene
- [ ] **No drive-by reformatting**: Revert unrelated whitespace, import sorting, or rename churn outside the task boundary.
- [ ] **Minimal surface area**: If a simpler change achieves the exact same behavior with fewer lines and fewer concepts, prefer it.

## Prose & Docs Hygiene (when editing docs)
- [ ] **Cut filler**: Remove throat-clearing ("It is important to note that...", "In order to...", "Feel free to...").
- [ ] **Concrete over generic**: Replace vague adjectives ("robust", "seamless", "comprehensive") with exact behaviors, limits, or commands.
