import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";

import { DEFAULT_ROOT, validateRepo } from "../scripts/validate.mjs";
import { linkSkills } from "../scripts/dev-link.mjs";

const VALIDATE_BIN = path.join(DEFAULT_ROOT, "scripts", "validate.mjs");

function writeFile(filePath, content) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, content, "utf8");
}

function defaultSkillMd({
  name = "alpha-skill",
  description = "Run deterministic alpha checks with clear boundaries. Use when checking alpha flows. Do NOT use for unrelated work.",
  stage = "verify",
  scope = "core",
  body = "# Alpha Skill\n\nFollow concrete steps.\n",
} = {}) {
  return [
    "---",
    `name: ${name}`,
    `description: "${description}"`,
    "license: MIT",
    "metadata:",
    `  stage: ${stage}`,
    `  scope: ${scope}`,
    "---",
    "",
    body,
  ].join("\n");
}

function defaultTriggers() {
  return [
    { query: "alpha positive 1", should_trigger: true, regression_source: "seed" },
    { query: "alpha positive 2", should_trigger: true, regression_source: "seed" },
    { query: "alpha negative 1", should_trigger: false, regression_source: "seed" },
    { query: "alpha negative 2", should_trigger: false, regression_source: "seed" },
  ];
}

function defaultEvals(skillName = "alpha-skill", files = []) {
  return {
    skill_name: skillName,
    evals: [
      {
        id: 1,
        prompt: "Run alpha check on target.",
        expected_output: "Structured alpha result.",
        files,
        expectations: ["Follows alpha steps"],
        regression_source: "seed",
      },
    ],
  };
}

function defaultReadme(rows = ["| `alpha-skill` | `verify` | `core` | Alpha verification skill |"]) {
  return [
    "# Fixture Repo",
    "",
    "<!-- dstack-catalog:start -->",
    "| Skill | Stage | Scope | Purpose |",
    "| :--- | :--- | :--- | :--- |",
    ...rows,
    "<!-- dstack-catalog:end -->",
    "",
  ].join("\n");
}

function makeFixtureRepo(t, { skillMd = defaultSkillMd(), evalFiles = [], readme = defaultReadme() } = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "dstack-test-"));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));

  writeFile(path.join(dir, "skills", "alpha-skill", "SKILL.md"), skillMd);
  writeFile(
    path.join(dir, "evals", "alpha-skill", "triggers.json"),
    JSON.stringify(defaultTriggers(), null, 2)
  );
  writeFile(
    path.join(dir, "evals", "alpha-skill", "evals.json"),
    JSON.stringify(defaultEvals("alpha-skill", evalFiles), null, 2)
  );
  writeFile(path.join(dir, "README.md"), readme);
  return dir;
}

function walkTree(dir, base = dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === ".git" || entry.name === "node_modules") continue;
    const full = path.join(dir, entry.name);
    out.push(path.relative(base, full).split(path.sep).join("/"));
    if (entry.isDirectory()) walkTree(full, base, out);
  }
  return out.sort();
}

const repoTreeBefore = walkTree(DEFAULT_ROOT);

test("1. real repository baseline passes validateRepo(DEFAULT_ROOT)", () => {
  const res = validateRepo(DEFAULT_ROOT);
  assert.equal(res.ok, true, `Unexpected errors: ${res.errors.join("\n")}`);
  assert.deepEqual(res.errors, []);
  assert.equal(res.skillCount, 9);
  assert.equal(res.coreCount, 6);
});

test("2. [P1-1] CLI works from outside cwd, supports --root, and rejects unknown flags", (t) => {
  const outsideCwd = fs.mkdtempSync(path.join(os.tmpdir(), "dstack-cwd-"));
  t.after(() => fs.rmSync(outsideCwd, { recursive: true, force: true }));

  const out = execFileSync(process.execPath, [VALIDATE_BIN], {
    cwd: outsideCwd,
    encoding: "utf8",
  });
  assert.match(out, /^PASS:/m);

  const badRepo = fs.mkdtempSync(path.join(os.tmpdir(), "dstack-bad-"));
  t.after(() => fs.rmSync(badRepo, { recursive: true, force: true }));
  assert.throws(
    () => execFileSync(process.execPath, [VALIDATE_BIN, "--root", badRepo], { cwd: outsideCwd, stdio: "pipe" }),
    (err) => err.status === 1
  );

  assert.throws(
    () => execFileSync(process.execPath, [VALIDATE_BIN, "--unknown"], { cwd: outsideCwd, stdio: "pipe" }),
    (err) => err.status === 1
  );
});

test("3. [P1-2] linkSkills creates symlinks safely, prunes stale repo symlinks, and aborts on non-symlink unless --force", (t) => {
  const repo = fs.mkdtempSync(path.join(os.tmpdir(), "dstack-link-repo-"));
  const otherRepo = fs.mkdtempSync(path.join(os.tmpdir(), "dstack-other-repo-"));
  const target = fs.mkdtempSync(path.join(os.tmpdir(), "dstack-link-target-"));
  t.after(() => {
    fs.rmSync(repo, { recursive: true, force: true });
    fs.rmSync(otherRepo, { recursive: true, force: true });
    fs.rmSync(target, { recursive: true, force: true });
  });

  writeFile(path.join(repo, "skills", "alpha-skill", "SKILL.md"), defaultSkillMd());
  writeFile(
    path.join(repo, "skills", "beta-skill", "SKILL.md"),
    defaultSkillMd({ name: "beta-skill" })
  );

  // Fresh link
  const r1 = linkSkills({ rootDir: repo, targetDir: target });
  assert.equal(r1.ok, true);
  assert.equal(r1.linked.length, 2);
  assert.equal(fs.lstatSync(path.join(target, "alpha-skill")).isSymbolicLink(), true);

  // Stale repo symlink is pruned on skill rename, while external dangling symlink is untouched
  fs.symlinkSync(path.join(repo, "skills", "old-renamed"), path.join(target, "old-renamed"), "dir");
  fs.symlinkSync(path.join(otherRepo, "external-missing"), path.join(target, "external-skill"), "dir");
  const rPrune = linkSkills({ rootDir: repo, targetDir: target });
  assert.equal(rPrune.ok, true);
  assert.equal(rPrune.pruned.length, 1);
  assert.equal(rPrune.pruned[0].name, "old-renamed");
  assert.equal(fs.existsSync(path.join(target, "old-renamed")), false);
  assert.equal(fs.lstatSync(path.join(target, "external-skill")).isSymbolicLink(), true);
  fs.unlinkSync(path.join(target, "external-skill"));

  // Replace dangling symlink on active skill name idempotently
  fs.unlinkSync(path.join(target, "alpha-skill"));
  fs.symlinkSync(path.join(repo, "does-not-exist"), path.join(target, "alpha-skill"), "dir");
  const r2 = linkSkills({ rootDir: repo, targetDir: target });
  assert.equal(r2.ok, true);
  assert.equal(
    fs.realpathSync(path.join(target, "alpha-skill")),
    fs.realpathSync(path.join(repo, "skills", "alpha-skill"))
  );

  // Non-symlink directory conflict: atomic preflight aborts without mutating anything
  fs.unlinkSync(path.join(target, "alpha-skill"));
  fs.unlinkSync(path.join(target, "beta-skill"));
  const userFile = path.join(target, "beta-skill", "custom.md");
  writeFile(userFile, "user local edits");

  const r3 = linkSkills({ rootDir: repo, targetDir: target, force: false });
  assert.equal(r3.ok, false);
  assert.equal(r3.conflicts.length, 1);
  assert.equal(r3.conflicts[0].name, "beta-skill");
  assert.equal(fs.readFileSync(userFile, "utf8"), "user local edits");
  assert.equal(fs.existsSync(path.join(target, "alpha-skill")), false, "preflight must prevent partial writes");

  // With force: true, replaces real directory cleanly
  const r4 = linkSkills({ rootDir: repo, targetDir: target, force: true });
  assert.equal(r4.ok, true);
  assert.equal(fs.lstatSync(path.join(target, "beta-skill")).isSymbolicLink(), true);
});

test("4. [P2-3a] checkInternalLinks validates ./ prefixes and #anchor fragments", (t) => {
  const validRepo = makeFixtureRepo(t, {
    skillMd: defaultSkillMd({
      body: "# Alpha\n\nRead [doc](./references/a.md#sec) and `references/a.md#sec`.\n",
    }),
  });
  writeFile(path.join(validRepo, "skills", "alpha-skill", "references", "a.md"), "# Sec\n");
  assert.equal(validateRepo(validRepo).ok, true);

  const brokenRepo = makeFixtureRepo(t, {
    skillMd: defaultSkillMd({
      body: "# Alpha\n\nRead [doc](./references/missing.md#sec) and `references/missing2.md#top`.\n",
    }),
  });
  const res = validateRepo(brokenRepo);
  assert.equal(res.ok, false);
  assert.ok(res.errors.some((e) => e.includes("./references/missing.md#sec")));
  assert.ok(res.errors.some((e) => e.includes("references/missing2.md#top")));
});

test("5. [P2-3b] checkInternalLinks rejects .. traversal, absolute paths, backslashes, and symlink escape", (t) => {
  const outsideFile = path.join(os.tmpdir(), `dstack-outside-${Date.now()}.md`);
  writeFile(outsideFile, "# Outside\n");
  t.after(() => fs.rmSync(outsideFile, { force: true }));

  const repo = makeFixtureRepo(t, {
    skillMd: defaultSkillMd({
      body: [
        "# Alpha",
        "- `scripts/../../scripts/validate.mjs`",
        "- [escape](../other/SKILL.md)",
        "- [abs](/etc/passwd)",
        "- `references\\a.md`",
        "- [win](references\\b.md)",
        "- [sym](references/leak.md)",
      ].join("\n"),
    }),
  });
  writeFile(path.join(repo, "scripts", "validate.mjs"), "// dummy\n");
  fs.mkdirSync(path.join(repo, "skills", "alpha-skill", "references"), { recursive: true });
  fs.symlinkSync(outsideFile, path.join(repo, "skills", "alpha-skill", "references", "leak.md"));

  const res = validateRepo(repo);
  assert.equal(res.ok, false);
  assert.ok(res.errors.some((e) => e.includes("scripts/../../scripts/validate.mjs") && e.includes("escapes")));
  assert.ok(res.errors.some((e) => e.includes("../other/SKILL.md") && e.includes("escapes")));
  assert.ok(res.errors.some((e) => e.includes("/etc/passwd") && e.includes("relative path")));
  assert.ok(res.errors.some((e) => e.includes("references\\a.md") && e.includes("forward slashes")));
  assert.ok(res.errors.some((e) => e.includes("references\\b.md") && e.includes("forward slashes")));
  assert.ok(res.errors.some((e) => e.includes("references/leak.md") && e.includes("symlink")));
});

test("6. [P2-3c] checkInternalLinks rejects directory targets and avoids fenced/prose false positives", (t) => {
  const dirTargetRepo = makeFixtureRepo(t, {
    skillMd: defaultSkillMd({
      body: "# Alpha\n\nSee [dir](references) and `references/.`.\n",
    }),
  });
  fs.mkdirSync(path.join(dirTargetRepo, "skills", "alpha-skill", "references"), { recursive: true });
  const dirRes = validateRepo(dirTargetRepo);
  assert.equal(dirRes.ok, false);
  assert.ok(dirRes.errors.some((e) => e.includes('"references"') && e.includes("not a directory")));
  assert.ok(dirRes.errors.some((e) => e.includes('"references/."') && e.includes("not a directory")));

  const proseRepo = makeFixtureRepo(t, {
    skillMd: defaultSkillMd({
      body: [
        "# Alpha",
        "Move checklists to `references/` and run `node <repo>/scripts/validate.mjs`.",
        "",
        "```markdown",
        "Example template link: [Spec](docs/nonexistent.md)",
        "Example code ref: `references/template-example.md`",
        "```",
      ].join("\n"),
    }),
  });
  const proseRes = validateRepo(proseRepo);
  assert.equal(proseRes.ok, true, `Unexpected errors: ${proseRes.errors.join("\n")}`);
});

test("7. [P2-4a] empty or whitespace-only SKILL.md body is rejected", (t) => {
  const repo = makeFixtureRepo(t, {
    skillMd: defaultSkillMd({ body: "   \n\n  \n" }),
  });
  const res = validateRepo(repo);
  assert.equal(res.ok, false);
  assert.ok(res.errors.some((e) => e.includes("body cannot be empty")));
});

test("8. [P2-4b] duplicate frontmatter keys and legacy layer/tier keys are rejected", (t) => {
  const dupSkill = [
    "---",
    "name: alpha-skill",
    "name: alpha-skill",
    'description: "Run deterministic alpha checks with clear boundaries. Use when checking alpha flows. Do NOT use for unrelated work."',
    "metadata:",
    "  stage: verify",
    "  stage: ship",
    "  scope: core",
    "  layer: verify",
    "  tier: core",
    "metadata:",
    "  owner: team",
    "---",
    "",
    "# Alpha",
    "",
  ].join("\n");
  const repo = makeFixtureRepo(t, { skillMd: dupSkill });
  const res = validateRepo(repo);
  assert.equal(res.ok, false);
  assert.ok(res.errors.some((e) => e.includes('duplicate frontmatter key "name"')));
  assert.ok(res.errors.some((e) => e.includes('duplicate frontmatter key "metadata.stage"')));
  assert.ok(res.errors.some((e) => e.includes('legacy key "metadata.layer" is unsupported')));
  assert.ok(res.errors.some((e) => e.includes('legacy key "metadata.tier" is unsupported')));
  assert.ok(res.errors.some((e) => e.includes('duplicate frontmatter key "metadata"')));
});

test("9. [P2-4c] empty frontmatter ---\\n---\\n parses cleanly without swallowing body or HR", (t) => {
  const emptyFm = "---\n---\n# Title\n\n---\n\nBody text\n";
  const repo = makeFixtureRepo(t, { skillMd: emptyFm });
  const res = validateRepo(repo);
  assert.equal(res.ok, false);
  assert.ok(res.errors.some((e) => e.includes('missing required "name"')));
  assert.ok(res.errors.some((e) => e.includes('missing required "description"')));
  assert.equal(
    res.errors.some((e) => e.includes("missing closing YAML frontmatter delimiter")),
    false
  );
  assert.equal(
    res.errors.some((e) => e.includes("cannot parse frontmatter line")),
    false
  );
});

test("10. [P3-6b] description rejects escaped quotes/newlines and angle brackets, accepts single quotes", (t) => {
  const escapedRepo = makeFixtureRepo(t, {
    skillMd: defaultSkillMd({
      description: 'Run \\"alpha\\" checks for clear flows. Use when testing alpha. Do NOT use for beta.',
    }),
  });
  const escapedRes = validateRepo(escapedRepo);
  assert.equal(escapedRes.ok, false);
  assert.ok(escapedRes.errors.some((e) => e.includes("must not use escaped")));

  const angleRepo = makeFixtureRepo(t, {
    skillMd: defaultSkillMd({
      description: "Run <alpha> checks for clear flows. Use when testing alpha. Do NOT use for beta.",
    }),
  });
  const angleRes = validateRepo(angleRepo);
  assert.equal(angleRes.ok, false);
  assert.ok(angleRes.errors.some((e) => e.includes('must not contain "<" or ">"')));

  const singleQuoteRepo = makeFixtureRepo(t, {
    skillMd: defaultSkillMd({
      description: "Run 'alpha' checks for clear flows. Use when testing alpha. Do NOT use for beta.",
    }),
  });
  assert.equal(validateRepo(singleQuoteRepo).ok, true);
});

test("11. [P2-5a] lowercase skill.md is caught deterministically on case-insensitive filesystems", (t) => {
  const repo = makeFixtureRepo(t);
  fs.unlinkSync(path.join(repo, "skills", "alpha-skill", "SKILL.md"));
  writeFile(path.join(repo, "skills", "alpha-skill", "skill.md"), defaultSkillMd());

  const res = validateRepo(repo);
  assert.equal(res.ok, false);
  assert.ok(res.errors.some((e) => e.includes('wrong filename case "skill.md"')));
});

test("12. [P2-5a] stacks/ topology accepts valid stack skill and rejects legacy domains/ or invalid layouts", (t) => {
  // Valid stack skill
  const validRepo = makeFixtureRepo(t, {
    readme: defaultReadme([
      "| `alpha-skill` | `verify` | `core` | Alpha verification skill |",
      "| `react-hooks` | `build` | `stack` | React hooks discipline |",
    ]),
  });
  writeFile(
    path.join(validRepo, "stacks", "react", "skills", "react-hooks", "SKILL.md"),
    defaultSkillMd({
      name: "react-hooks",
      stage: "build",
      scope: "stack",
      description: "Enforce React hooks dependency and effect rules safely. Use when writing React hooks. Do NOT use for backend code.",
    })
  );
  const validRes = validateRepo(validRepo);
  assert.equal(validRes.ok, true, `Unexpected errors: ${validRes.errors.join("\n")}`);

  // Legacy domains/ rejected
  const legacyDomains = makeFixtureRepo(t);
  fs.mkdirSync(path.join(legacyDomains, "domains"));
  assert.ok(validateRepo(legacyDomains).errors.some((e) => e.includes("domains/: legacy directory is unsupported")));

  // Empty stacks/
  const emptyStacks = makeFixtureRepo(t);
  fs.mkdirSync(path.join(emptyStacks, "stacks"));
  assert.ok(validateRepo(emptyStacks).errors.some((e) => e.includes("stacks/: empty placeholder")));

  // Missing skills/ segment under stacks/react/
  const missingSkillsSeg = makeFixtureRepo(t);
  fs.mkdirSync(path.join(missingSkillsSeg, "stacks", "react", "react-hooks"), { recursive: true });
  const segRes = validateRepo(missingSkillsSeg);
  assert.equal(segRes.ok, false);
  assert.ok(segRes.errors.some((e) => e.includes("stacks/react: missing required skills/")));

  // Empty stacks/react/skills/
  const emptyStackSkills = makeFixtureRepo(t);
  fs.mkdirSync(path.join(emptyStackSkills, "stacks", "react", "skills"), { recursive: true });
  assert.ok(
    validateRepo(emptyStackSkills).errors.some((e) => e.includes("stacks/react/skills: empty placeholder"))
  );

  // Lowercase skill.md in stacks/react/skills/react-bad/
  const wrongCaseStack = makeFixtureRepo(t);
  writeFile(
    path.join(wrongCaseStack, "stacks", "react", "skills", "react-bad", "skill.md"),
    defaultSkillMd({ name: "react-bad", scope: "stack" })
  );
  assert.ok(
    validateRepo(wrongCaseStack).errors.some((e) => e.includes('wrong filename case "skill.md"'))
  );
});

test("13. [P3-6a] evals/ directory inside skill dir or stack dir is forbidden", (t) => {
  const inSkill = makeFixtureRepo(t);
  fs.mkdirSync(path.join(inSkill, "skills", "alpha-skill", "evals"));
  assert.ok(
    validateRepo(inSkill).errors.some((e) => e.includes("skills/alpha-skill/evals: evals directory is forbidden"))
  );

  const upperEvals = makeFixtureRepo(t);
  fs.mkdirSync(path.join(upperEvals, "skills", "alpha-skill", "Evals"));
  assert.ok(
    validateRepo(upperEvals).errors.some((e) => e.includes("skills/alpha-skill/Evals: evals directory is forbidden"))
  );

  const inStack = makeFixtureRepo(t);
  fs.mkdirSync(path.join(inStack, "stacks", "react", "evals"), { recursive: true });
  assert.ok(
    validateRepo(inStack).errors.some((e) => e.includes("stacks/react/evals: evals directory is forbidden"))
  );
});

test("14. [P2-5b] README catalog rejects malformed rows (linked name, missing backticks, empty col 4, 5th col)", (t) => {
  const cases = [
    "| [alpha-skill](skills/alpha-skill/SKILL.md) | `verify` | `core` | Alpha skill |",
    "| alpha-skill | verify | core | Alpha skill |",
    "| `alpha-skill` | `verify` | `core` |   |",
    "| `alpha-skill` | `verify` | `core` | Alpha | extra col |",
  ];
  for (const badRow of cases) {
    const repo = makeFixtureRepo(t, { readme: defaultReadme([badRow]) });
    const res = validateRepo(repo);
    assert.equal(res.ok, false, `Expected failure for row: ${badRow}`);
    assert.ok(
      res.errors.some((e) => e.includes("malformed catalog row")),
      `Expected malformed catalog row error for "${badRow}", got: ${res.errors.join("; ")}`
    );
  }
});

test("15. [P2-5c] evals.json files validates non-empty relative paths inside evals/<name>/", (t) => {
  const validRepo = makeFixtureRepo(t, { evalFiles: ["files/sample.txt"] });
  writeFile(path.join(validRepo, "evals", "alpha-skill", "files", "sample.txt"), "fixture");
  assert.equal(validateRepo(validRepo).ok, true);

  const badRepo = makeFixtureRepo(t, {
    evalFiles: ["", "../escape.txt", "/etc/passwd", "files\\win.txt", "files/missing.txt"],
  });
  const res = validateRepo(badRepo);
  assert.equal(res.ok, false);
  assert.ok(res.errors.some((e) => e.includes("files[0]") && e.includes("non-empty")));
  assert.ok(res.errors.some((e) => e.includes("files[1]") && e.includes("escapes")));
  assert.ok(res.errors.some((e) => e.includes("files[2]") && e.includes("relative path")));
  assert.ok(res.errors.some((e) => e.includes("files[3]") && e.includes("forward slashes")));
  assert.ok(res.errors.some((e) => e.includes("files[4]") && e.includes("missing eval input file")));
});

test("16. zero working tree pollution after all tests", () => {
  const repoTreeAfter = walkTree(DEFAULT_ROOT);
  assert.deepEqual(repoTreeAfter, repoTreeBefore);
});
