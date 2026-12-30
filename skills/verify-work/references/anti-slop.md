# Anti-Slop Checklist (Diff-Scoped)

Apply strictly to code, comments, commit messages, PR bodies, and docs added or modified in the current change.

## Code Hygiene
- [ ] **No narrating comments**: Delete comments that merely restate the code (`// increment counter`, `// check if user exists`). Comment only non-obvious *why*, invariants, or external workarounds.
- [ ] **No one-caller indirection**: Collapse single-use helper functions or pass-through wrappers unless they isolate genuine complexity or a required test boundary.
- [ ] **No speculative abstractions**: Remove unused parameters, premature plugin hooks, empty interfaces, or "for future extensibility" flags.
- [ ] **No silent error swallowing**: Reject bare `catch {}` or fallback defaults that mask broken invariants unless explicitly required by contract.
- [ ] **No debug residue**: Strip `console.log`, `print`, temporary fixtures, commented-out code blocks, and untracked scratch files.

## Diff Hygiene
- [ ] **No drive-by reformatting**: Revert unrelated whitespace, import re-ordering, or rename churn outside the task scope.
- [ ] **Subtract where possible**: Prefer achieving the exact behavior with fewer lines, fewer states, and fewer concepts.

## Prose & Docs Hygiene (`Unslop` Rules)
- [ ] **Ban fake contrast framing**: Delete `"It's not just X—it's Y"` / `"不是 X，而是 Y"` rhetorical filler; state directly what the thing does.
- [ ] **Cut throat-clearing intros**: Delete `"It is important to note that..."`, `"In order to..."`, `"Let's dive into..."`, and `"Feel free to..."`.
- [ ] **Replace puffery with specifics**: Ban vague boosters (`robust`, `seamless`, `comprehensive`, `effortlessly`, `leverage`, `empower`); state exact behavior, limits, or commands.
- [ ] **Kill tricolon padding**: Do not pad sentences into rhythmic groups of three synonyms (`"fast, reliable, and scalable"`) when one concrete fact suffices.
- [ ] **Do not restate headings**: The first sentence under a heading must add immediate substance, not repeat the heading in full-sentence form.
- [ ] **Active voice, concrete nouns**: Name the exact file, flag, command, or invariant instead of vague references (`"this mechanism"`, `"various components"`).
