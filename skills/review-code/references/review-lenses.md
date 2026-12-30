# Adversarial Review Lenses

Use these two lenses to hunt high-impact defects while ignoring cosmetic bikeshedding.

## Lens 1: Behavior, Contracts & Security (`Break It`)
- [ ] **Caller / Contract Drift**: Did a return shape, error type, exit code, nullability, CLI flag, or serialized field change while leaving at least one caller or test mocked against the old contract?
- [ ] **Partial Failure & Idempotency**: What happens if step 2 of 3 throws, times out, or runs twice? Is state corrupted, leaked, or destructively deleted before preflight completes?
- [ ] **Boundary Inputs**: Empty arrays/strings, `0` / `NaN`, Unicode/BOM, Windows `\` vs POSIX `/` paths, symlinks, EOF without trailing newline, duplicate keys, concurrent mutations.
- [ ] **Untrusted Input → Sink**: Trace user/network/file input to shell execution, filesystem paths (`..` traversal), SQL/ORM queries, authz checks (IDOR / missing tenant filter), or secret logs.

## Lens 2: Structural Depth (`Ousterhout & State Check`)
- [ ] **Shallow Pass-Through Modules**: Does a new class, helper, or wrapper have an interface almost as complex as its body while hiding zero complexity? (Apply the **Deletion Test**: if inlining or merging it reduces concepts without duplicating hard logic, flag it.)
- [ ] **Split State Ownership**: Are two fields, caches, or booleans tracking the same underlying lifecycle manually instead of deriving from one owner or an explicit state union?
- [ ] **Temporal Coupling**: Must callers remember to invoke `init()` before `run()` or mutate arguments in a secret order that the type signature does not enforce?
- [ ] **Repeated Patch Smell**: Is this the 3rd special-case `if` flag bolted onto a leaky boundary that needs a clean interface instead?
- [ ] **Lint / Type Suppressions Hiding Bugs**: Were `@ts-ignore`, `@ts-expect-error`, `eslint-disable`, `# noqa`, or `#[allow(...)]` added to silence a real type mismatch or broken invariant instead of fixing the underlying code?
