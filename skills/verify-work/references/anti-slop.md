# Anti-Slop Checklist (Diff-Scoped)

Apply strictly to code, comments, commit messages, PR bodies, and docs added or modified in the current change.

## Code Hygiene
- [ ] **Strict comment hygiene (`No Comments` whitelist)**: Delete narrating comments (`// increment counter`), section banners (`// ======`), workaround sermons, and commented-out code corpses. Keep comments ONLY for: license headers, non-obvious external/vendor/platform constraints that cannot be refactored away, public API docs, or issue/RFC links.
- [ ] **Challenge suppression comments**: Treat `@ts-ignore`, `@ts-expect-error`, `eslint-disable`, `# noqa`, and `#[allow(...)]` as suspects—refactor the underlying code or types to eliminate the suppression unless genuinely unavoidable.
- [ ] **No one-caller indirection**: Collapse single-use helper functions or pass-through wrappers unless they isolate genuine complexity or a required test boundary.
- [ ] **No speculative abstractions**: Remove unused parameters, premature plugin hooks, empty interfaces, or "for future extensibility" flags.
- [ ] **No silent error swallowing**: Reject bare `catch {}` or fallback defaults that mask broken invariants unless explicitly required by contract.
- [ ] **No debug residue**: Strip `console.log`, `print`, temporary fixtures, and untracked scratch files.

## Diff Hygiene
- [ ] **No drive-by reformatting**: Revert unrelated whitespace, import re-ordering, or rename churn outside the task scope.
- [ ] **Subtract where possible**: Prefer achieving the exact behavior with fewer lines, fewer states, and fewer concepts.

## Prose & Docs Hygiene (`Unslop` Rules)
- [ ] **Ban fake contrast framing**: Delete `"It's not just X—it's Y"` / `"不是 X，而是 Y"` rhetorical filler; state directly what the thing does.
- [ ] **Ban AI vocabulary & empty trailing `-ing` clauses**: Cut stock AI buzzwords (`delve`, `crucial`, `showcase`, `foster`, `testament`, `underscore`, `vibrant`, `additionally`), vague boosters (`robust`, `seamless`, `comprehensive`, `effortlessly`, `leverage`, `empower`), and hollow trailing clauses (`"...ensuring seamless integration"`).
- [ ] **Cut throat-clearing & chatbot pleasantries**: Delete `"It is important to note that..."`, `"In order to..."`, `"Let's dive into..."`, `"Feel free to..."`, and `"I hope this helps!"`.
- [ ] **Avoid loose em-dash chaining & tricolon padding**: Do not chain clauses loosely with `—` or pad sentences into groups of three synonyms (`"fast, reliable, and scalable"`) when one concrete fact suffices.
- [ ] **Do not restate headings**: The first sentence under a heading must add immediate substance, not repeat the heading in full-sentence form.
- [ ] **Active voice, concrete nouns**: Name the exact file, flag, command, or invariant instead of vague references (`"this mechanism"`, `"various components"`).
