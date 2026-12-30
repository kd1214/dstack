#!/usr/bin/env node
/**
 * dstack zero-dependency static gate (L0).
 * Validates topology, Flat YAML frontmatter, progressive disclosure budgets,
 * skill-creator-compatible JSON evals, README catalog sync, and capacity caps.
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
export const DEFAULT_ROOT = path.resolve(path.dirname(__filename), "..");

const VALID_STAGES = new Set(["plan", "build", "verify", "ship", "tune"]);
const VALID_SCOPES = new Set(["core", "extra", "stack"]);
const ALLOWED_TOP_KEYS = new Set([
  "name",
  "description",
  "license",
  "compatibility",
  "allowed-tools",
  "metadata",
]);
const KEBAB_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const TWO_WORD_RE = /^[a-z0-9]+-[a-z0-9]+$/;

function isInsideDir(baseDir, targetPath) {
  const r = path.relative(baseDir, targetPath);
  return r !== "" && r !== ".." && !r.startsWith(`..${path.sep}`) && !path.isAbsolute(r);
}

function stripFencedCodeBlocks(body) {
  const out = [];
  let fenceChar = "";
  let fenceLen = 0;
  for (const line of body.split("\n")) {
    if (!fenceChar) {
      const open = line.match(/^ {0,3}(`{3,}|~{3,})/);
      if (open) {
        fenceChar = open[1][0];
        fenceLen = open[1].length;
        continue;
      }
      out.push(line);
    } else {
      const closeRe = fenceChar === "`" ? /^ {0,3}(`{3,})\s*$/ : /^ {0,3}(~{3,})\s*$/;
      const close = line.match(closeRe);
      if (close && close[1].length >= fenceLen) {
        fenceChar = "";
        fenceLen = 0;
      }
    }
  }
  return out.join("\n");
}

export function validateRepo(rootDir = DEFAULT_ROOT) {
  const root = path.resolve(rootDir);
  const errors = [];
  const warnings = [];

  const err = (msg) => errors.push(msg);
  const warn = (msg) => warnings.push(msg);
  const rel = (p) => path.relative(root, p).split(path.sep).join("/");

  function walkSkillFiles(dir, out = []) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (entry.name === ".git" || entry.name === "node_modules") continue;
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walkSkillFiles(full, out);
      } else if (entry.isFile()) {
        if (entry.name === "SKILL.md") {
          out.push(full);
        } else if (entry.name.toLowerCase() === "skill.md") {
          err(`${rel(full)}: wrong filename case "${entry.name}", must be "SKILL.md"`);
        }
      }
    }
    return out;
  }

  function validateSkillDir(skillDir, dirRel) {
    const entries = fs.readdirSync(skillDir, { withFileTypes: true });
    const hasExactSkillMd = entries.some((e) => e.isFile() && e.name === "SKILL.md");
    const hasWrongCaseSkillMd = entries.some(
      (e) => e.isFile() && e.name.toLowerCase() === "skill.md" && e.name !== "SKILL.md"
    );
    if (!hasExactSkillMd && !hasWrongCaseSkillMd) {
      err(`${dirRel}: directory is missing SKILL.md`);
    }
    for (const entry of entries) {
      if (entry.name.toLowerCase() === "evals") {
        err(
          `${dirRel}/${entry.name}: evals directory is forbidden inside a skill directory; place evals under root evals/<skill-name>/`
        );
      }
    }
  }

  function unquoteScalar(raw, fileRel, key, requireDoubleQuotes = false) {
    const trimmed = raw.trim();
    if (!trimmed) {
      err(`${fileRel}: frontmatter key "${key}" cannot be empty`);
      return "";
    }
    if (/^[|>][+-]?$/.test(trimmed)) {
      err(`${fileRel}: frontmatter key "${key}" uses forbidden YAML block scalar ("${trimmed}"); use a single-line string`);
      return "";
    }
    if (trimmed.startsWith("[") || trimmed.startsWith("{")) {
      err(`${fileRel}: frontmatter key "${key}" uses forbidden YAML flow collection; use a flat string`);
      return "";
    }
    if (trimmed.startsWith('"')) {
      if (!trimmed.endsWith('"') || trimmed.length < 2) {
        err(`${fileRel}: frontmatter key "${key}" has unterminated double-quoted string`);
        return "";
      }
      if (key === "description") {
        const innerRaw = trimmed.slice(1, -1);
        if (/\\["nr]/.test(innerRaw)) {
          err(
            `${fileRel}: frontmatter key "description" must not use escaped \\", \\n, or \\r (use single quotes '...' on a single line for skill-creator compatibility)`
          );
          return "";
        }
      }
      let parsed;
      try {
        parsed = JSON.parse(trimmed);
      } catch {
        err(`${fileRel}: frontmatter key "${key}" has invalid double-quoted escape sequence`);
        return "";
      }
      if (key === "description" && (parsed.includes("<") || parsed.includes(">"))) {
        err(`${fileRel}: frontmatter key "description" must not contain "<" or ">" characters`);
      }
      return parsed;
    }
    if (requireDoubleQuotes) {
      err(`${fileRel}: frontmatter key "${key}" MUST be wrapped in double quotes (description: "...")`);
      return trimmed;
    }
    if (trimmed.startsWith("'")) {
      if (!trimmed.endsWith("'") || trimmed.length < 2) {
        err(`${fileRel}: frontmatter key "${key}" has unterminated single-quoted string`);
        return "";
      }
      return trimmed.slice(1, -1).replace(/''/g, "'");
    }
    if (trimmed.includes(": ") || trimmed.includes(" #")) {
      err(`${fileRel}: unquoted scalar for "${key}" contains ": " or " #"; wrap in double quotes`);
    }
    return trimmed;
  }

  function parseSkillFile(filePath) {
    const fileRel = rel(filePath);
    const rawContent = fs.readFileSync(filePath, "utf8");
    if (rawContent.charCodeAt(0) === 0xfeff) {
      err(`${fileRel}: UTF-8 BOM is forbidden; save file as plain UTF-8`);
      return null;
    }
    const raw = rawContent.replace(/\r\n/g, "\n");
    const lines = raw.split("\n");
    if (lines[0] !== "---") {
      err(`${fileRel}: missing opening YAML frontmatter delimiter "---"`);
      return null;
    }
    const closeLineIdx = lines.indexOf("---", 1);
    if (closeLineIdx === -1) {
      err(`${fileRel}: missing closing YAML frontmatter delimiter "---"`);
      return null;
    }

    const fmLines = lines.slice(1, closeLineIdx);
    const body = lines.slice(closeLineIdx + 1).join("\n");
    const fm = { metadata: {} };
    const seenTopKeys = new Set();
    const seenMetaKeys = new Set();
    let inMetadata = false;

    for (let i = 0; i < fmLines.length; i++) {
      const line = fmLines[i];
      if (!line.trim() || line.trim().startsWith("#")) continue;

      if (/^\s*-\s+/.test(line)) {
        err(`${fileRel}: frontmatter line ${i + 2} uses forbidden YAML list syntax`);
        continue;
      }

      const indent = line.match(/^ */)[0].length;
      if (indent === 0) {
        inMetadata = false;
        const m = line.match(/^([a-zA-Z0-9_-]+):(.*)$/);
        if (!m) {
          err(`${fileRel}: cannot parse frontmatter line ${i + 2}: "${line}"`);
          continue;
        }
        const [, key, rest] = m;
        if (!ALLOWED_TOP_KEYS.has(key)) {
          err(`${fileRel}: unsupported top-level frontmatter key "${key}"`);
          continue;
        }
        if (seenTopKeys.has(key)) {
          err(`${fileRel}: duplicate frontmatter key "${key}" at line ${i + 2}`);
          if (key === "metadata") inMetadata = true;
          continue;
        }
        seenTopKeys.add(key);
        if (key === "metadata") {
          if (rest.trim() !== "") {
            err(`${fileRel}: "metadata:" must be a 2-space indented key-value block`);
          }
          inMetadata = true;
        } else {
          fm[key] = unquoteScalar(rest, fileRel, key, key === "description");
        }
      } else if (indent === 2 && inMetadata) {
        const m = line.trim().match(/^([a-zA-Z0-9_-]+):(.*)$/);
        if (!m) {
          err(`${fileRel}: cannot parse metadata line ${i + 2}: "${line}"`);
          continue;
        }
        const [, mKey, mRest] = m;
        if (seenMetaKeys.has(mKey)) {
          err(`${fileRel}: duplicate frontmatter key "metadata.${mKey}" at line ${i + 2}`);
          continue;
        }
        seenMetaKeys.add(mKey);
        if (mKey === "layer") {
          err(`${fileRel}: legacy key "metadata.layer" is unsupported; use "metadata.stage"`);
          continue;
        }
        if (mKey === "tier") {
          err(`${fileRel}: legacy key "metadata.tier" is unsupported; use "metadata.scope"`);
          continue;
        }
        fm.metadata[mKey] = unquoteScalar(mRest, fileRel, `metadata.${mKey}`, false);
      } else {
        err(`${fileRel}: forbidden indentation (${indent} spaces) at frontmatter line ${i + 2}`);
      }
    }

    return { fm, body, fileRel };
  }

  function checkInternalLinks(skillDir, body, fileRel) {
    const prose = stripFencedCodeBlocks(body);
    const candidates = new Set();

    const codeRe = /`((?:\.\.?[\/\\])*(?:references|scripts|assets)[\/\\][^`\s*<>?]+)`/g;
    let m;
    while ((m = codeRe.exec(prose)) !== null) {
      candidates.add(m[1]);
    }

    const proseNoInlineCode = prose.replace(/`[^`]*`/g, " ");
    const mdLinkRe = /!?\[[^\]]*\]\(([^)\r\n]+)\)/g;
    while ((m = mdLinkRe.exec(proseNoInlineCode)) !== null) {
      const token = m[1].trim().split(/\s+/)[0].replace(/^<|>$/g, "");
      if (
        !token ||
        token.startsWith("#") ||
        token.startsWith("//") ||
        /^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(token)
      ) {
        continue;
      }
      candidates.add(token);
    }

    const realSkillDir = fs.realpathSync(skillDir);
    for (const rawRef of candidates) {
      if (rawRef.includes("\\")) {
        err(`${fileRel}: internal reference "${rawRef}" must use forward slashes "/"`);
        continue;
      }
      if (rawRef.includes("?")) {
        err(`${fileRel}: internal reference "${rawRef}" must not contain query string "?"`);
        continue;
      }
      const relPath = rawRef.split("#")[0];
      if (!relPath) continue;
      if (path.isAbsolute(relPath)) {
        err(`${fileRel}: internal reference "${rawRef}" must be a relative path inside skill directory`);
        continue;
      }
      const absTarget = path.resolve(skillDir, relPath);
      if (!isInsideDir(skillDir, absTarget)) {
        err(`${fileRel}: internal reference "${rawRef}" escapes skill directory`);
        continue;
      }
      if (!fs.existsSync(absTarget)) {
        err(`${fileRel}: broken internal reference "${rawRef}"`);
        continue;
      }
      if (!fs.statSync(absTarget).isFile()) {
        err(`${fileRel}: internal reference "${rawRef}" must point to a file, not a directory`);
        continue;
      }
      if (!isInsideDir(realSkillDir, fs.realpathSync(absTarget))) {
        err(`${fileRel}: internal reference "${rawRef}" resolves outside skill directory via symlink`);
      }
    }
  }

  function validateEvals(skillsMap) {
    const evalsRoot = path.join(root, "evals");
    const evalDirs = new Set();

    if (fs.existsSync(evalsRoot)) {
      for (const entry of fs.readdirSync(evalsRoot, { withFileTypes: true })) {
        if (!entry.isDirectory()) continue;
        evalDirs.add(entry.name);
        if (!skillsMap.has(entry.name)) {
          err(`evals/${entry.name}: orphan eval directory (no matching skill found)`);
        }
      }
    }

    for (const [name, info] of skillsMap.entries()) {
      const dir = path.join(evalsRoot, name);
      const hasDir = evalDirs.has(name);
      if (info.scope === "core" && !hasDir) {
        err(`evals/${name}: missing required eval directory for core skill`);
        continue;
      }
      if (!hasDir) continue;

      const triggersPath = path.join(dir, "triggers.json");
      if (!fs.existsSync(triggersPath)) {
        if (info.scope === "core") err(`evals/${name}/triggers.json: missing required file for core skill`);
      } else {
        try {
          const data = JSON.parse(fs.readFileSync(triggersPath, "utf8"));
          if (!Array.isArray(data)) {
            err(`evals/${name}/triggers.json: root must be a JSON array`);
          } else {
            let pos = 0;
            let neg = 0;
            data.forEach((item, idx) => {
              if (!item || typeof item !== "object" || Array.isArray(item)) {
                err(`evals/${name}/triggers.json[${idx}]: must be an object`);
                return;
              }
              if (typeof item.query !== "string" || !item.query.trim()) {
                err(`evals/${name}/triggers.json[${idx}]: "query" must be a non-empty string`);
              }
              if (typeof item.should_trigger !== "boolean") {
                err(`evals/${name}/triggers.json[${idx}]: "should_trigger" must be a boolean`);
              } else {
                item.should_trigger ? pos++ : neg++;
              }
              if (item.regression_source !== undefined && typeof item.regression_source !== "string") {
                err(`evals/${name}/triggers.json[${idx}]: "regression_source" must be a string if present`);
              }
            });
            if (pos < 2 || neg < 2) {
              err(`evals/${name}/triggers.json: requires >=2 positive and >=2 negative triggers (got +${pos}/-${neg})`);
            }
          }
        } catch (e) {
          err(`evals/${name}/triggers.json: invalid JSON (${e.message})`);
        }
      }

      const evalsPath = path.join(dir, "evals.json");
      if (!fs.existsSync(evalsPath)) {
        if (info.scope === "core") err(`evals/${name}/evals.json: missing required file for core skill`);
      } else {
        try {
          const data = JSON.parse(fs.readFileSync(evalsPath, "utf8"));
          if (!data || typeof data !== "object" || Array.isArray(data)) {
            err(`evals/${name}/evals.json: root must be a JSON object`);
          } else {
            if (data.skill_name !== name) {
              err(`evals/${name}/evals.json: "skill_name" must equal "${name}" (got "${data.skill_name}")`);
            }
            if (!Array.isArray(data.evals) || data.evals.length === 0) {
              err(`evals/${name}/evals.json: "evals" must be a non-empty array`);
            } else {
              const ids = new Set();
              const realEvalDir = fs.realpathSync(dir);
              data.evals.forEach((ev, idx) => {
                if (!ev || typeof ev !== "object" || Array.isArray(ev)) {
                  err(`evals/${name}/evals.json[${idx}]: must be an object`);
                  return;
                }
                if (!Number.isInteger(ev.id) || ev.id <= 0) {
                  err(`evals/${name}/evals.json[${idx}]: "id" must be a positive integer`);
                } else if (ids.has(ev.id)) {
                  err(`evals/${name}/evals.json[${idx}]: duplicate id ${ev.id}`);
                } else {
                  ids.add(ev.id);
                }
                if (typeof ev.prompt !== "string" || !ev.prompt.trim()) {
                  err(`evals/${name}/evals.json[${idx}]: "prompt" must be a non-empty string`);
                }
                if (typeof ev.expected_output !== "string" || !ev.expected_output.trim()) {
                  err(`evals/${name}/evals.json[${idx}]: "expected_output" must be a non-empty string`);
                }
                if (!Array.isArray(ev.files)) {
                  err(`evals/${name}/evals.json[${idx}]: "files" must be an array of strings`);
                } else {
                  ev.files.forEach((f, fIdx) => {
                    if (typeof f !== "string" || !f.trim()) {
                      err(`evals/${name}/evals.json[${idx}].files[${fIdx}]: must be a non-empty string`);
                      return;
                    }
                    if (f.includes("\\")) {
                      err(`evals/${name}/evals.json[${idx}].files[${fIdx}]: "${f}" must use forward slashes "/"`);
                      return;
                    }
                    if (path.isAbsolute(f)) {
                      err(`evals/${name}/evals.json[${idx}].files[${fIdx}]: "${f}" must be a relative path inside evals/${name}/`);
                      return;
                    }
                    const absFile = path.resolve(dir, f);
                    if (!isInsideDir(dir, absFile)) {
                      err(`evals/${name}/evals.json[${idx}].files[${fIdx}]: "${f}" escapes evals/${name}/`);
                      return;
                    }
                    if (!fs.existsSync(absFile)) {
                      err(`evals/${name}/evals.json[${idx}].files[${fIdx}]: missing eval input file "${f}"`);
                      return;
                    }
                    if (!fs.statSync(absFile).isFile()) {
                      err(`evals/${name}/evals.json[${idx}].files[${fIdx}]: "${f}" must point to a file, not a directory`);
                      return;
                    }
                    if (!isInsideDir(realEvalDir, fs.realpathSync(absFile))) {
                      err(`evals/${name}/evals.json[${idx}].files[${fIdx}]: "${f}" resolves outside evals/${name}/ via symlink`);
                    }
                  });
                }
                if (
                  !Array.isArray(ev.expectations) ||
                  ev.expectations.length === 0 ||
                  !ev.expectations.every((x) => typeof x === "string" && x.trim())
                ) {
                  err(`evals/${name}/evals.json[${idx}]: "expectations" must be a non-empty array of non-empty strings`);
                }
                if (ev.regression_source !== undefined && typeof ev.regression_source !== "string") {
                  err(`evals/${name}/evals.json[${idx}]: "regression_source" must be a string if present`);
                }
              });
            }
          }
        } catch (e) {
          err(`evals/${name}/evals.json: invalid JSON (${e.message})`);
        }
      }
    }
  }

  function validateReadmeCatalog(fileName, skillsMap, required) {
    const readmePath = path.join(root, fileName);
    if (!fs.existsSync(readmePath)) {
      if (required) err(`${fileName}: missing repository README`);
      return;
    }
    const content = fs.readFileSync(readmePath, "utf8").replace(/\r\n/g, "\n");
    const startTag = "<!-- dstack-catalog:start -->";
    const endTag = "<!-- dstack-catalog:end -->";
    const startIdx = content.indexOf(startTag);
    const endIdx = content.indexOf(endTag);
    if (startIdx === -1 || endIdx === -1 || endIdx <= startIdx) {
      err(`${fileName}: missing catalog markers "${startTag}" ... "${endTag}"`);
      return;
    }

    const block = content.slice(startIdx + startTag.length, endIdx);
    const lines = block
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean);
    const headerRe = /^\|\s*Skill\s*\|\s*Stage\s*\|\s*Scope\s*\|\s*[^|]*[^\s|][^|]*\|$/;
    const sepRe = /^\|\s*:?-+:?\s*\|\s*:?-+:?\s*\|\s*:?-+:?\s*\|\s*:?-+:?\s*\|$/;
    const rowRe = /^\|\s*`([^`]+)`\s*\|\s*`([^`]+)`\s*\|\s*`([^`]+)`\s*\|\s*(?:\\.|[^|])*[^\s|](?:\\.|[^|])*\|$/;

    const readmeEntries = new Map();
    if (lines.length < 2 || !headerRe.test(lines[0]) || !sepRe.test(lines[1])) {
      err(`${fileName}: catalog block must start with a 4-column Markdown table header (| Skill | Stage | Scope | ... |) and separator`);
    } else {
      for (const line of lines.slice(2)) {
        const m = line.match(rowRe);
        if (!m) {
          err(`${fileName}: malformed catalog row "${line}"`);
          continue;
        }
        const [, name, stage, scope] = m;
        if (readmeEntries.has(name)) {
          err(`${fileName}: duplicate catalog row for "${name}"`);
        }
        readmeEntries.set(name, { stage, scope });
      }
    }

    for (const [name, info] of skillsMap.entries()) {
      const entry = readmeEntries.get(name);
      if (!entry) {
        err(`${fileName}: skill "${name}" exists on disk but is missing from catalog table`);
      } else if (entry.stage !== info.stage || entry.scope !== info.scope) {
        err(
          `${fileName}: catalog drift for "${name}" — README has (${entry.stage}, ${entry.scope}) but SKILL.md has (${info.stage}, ${info.scope})`
        );
      }
    }
    for (const name of readmeEntries.keys()) {
      if (!skillsMap.has(name)) {
        err(`${fileName}: stale catalog entry "${name}" does not exist on disk`);
      }
    }
  }

  const skillsRoot = path.join(root, "skills");
  if (!fs.existsSync(skillsRoot)) {
    err("skills/: missing required skills directory");
  } else if (!fs.statSync(skillsRoot).isDirectory()) {
    err("skills: must be a directory");
  } else {
    for (const entry of fs.readdirSync(skillsRoot, { withFileTypes: true })) {
      if (entry.name === ".DS_Store") continue;
      if (!entry.isDirectory()) {
        err(`skills/${entry.name}: unexpected file in skills/ (expected skill directories only)`);
        continue;
      }
      validateSkillDir(path.join(skillsRoot, entry.name), `skills/${entry.name}`);
    }
  }

  const legacyDomainsRoot = path.join(root, "domains");
  if (fs.existsSync(legacyDomainsRoot)) {
    err("domains/: legacy directory is unsupported; use stacks/<stack>/skills/<stack>-<name>/");
  }

  const stacksRoot = path.join(root, "stacks");
  if (fs.existsSync(stacksRoot)) {
    if (!fs.statSync(stacksRoot).isDirectory()) {
      err("stacks: must be a directory");
    } else {
      const stackEntries = fs
        .readdirSync(stacksRoot, { withFileTypes: true })
        .filter((e) => e.name !== ".DS_Store");
      if (stackEntries.length === 0) {
        err("stacks/: empty placeholder directory is forbidden");
      }
      for (const stackEntry of stackEntries) {
        if (!stackEntry.isDirectory()) {
          err(`stacks/${stackEntry.name}: unexpected file in stacks/ (expected <stack> directories only)`);
          continue;
        }
        if (!KEBAB_RE.test(stackEntry.name)) {
          err(`stacks/${stackEntry.name}: stack directory name must be kebab-case`);
        }
        const stackDir = path.join(stacksRoot, stackEntry.name);
        const subEntries = fs
          .readdirSync(stackDir, { withFileTypes: true })
          .filter((e) => e.name !== ".DS_Store");
        let hasSkillsDir = false;
        for (const sub of subEntries) {
          if (sub.isDirectory() && sub.name === "skills") {
            hasSkillsDir = true;
          } else if (sub.name.toLowerCase() === "evals") {
            err(
              `stacks/${stackEntry.name}/${sub.name}: evals directory is forbidden inside stacks/; place evals under root evals/<skill-name>/`
            );
          } else {
            err(
              `stacks/${stackEntry.name}/${sub.name}: unexpected entry in stacks/${stackEntry.name}/ (expected only skills/ subdirectory)`
            );
          }
        }
        if (!hasSkillsDir) {
          err(`stacks/${stackEntry.name}: missing required skills/ subdirectory`);
          continue;
        }
        const stackSkillsDir = path.join(stackDir, "skills");
        const stackSkills = fs
          .readdirSync(stackSkillsDir, { withFileTypes: true })
          .filter((e) => e.name !== ".DS_Store");
        if (stackSkills.length === 0) {
          err(`stacks/${stackEntry.name}/skills: empty placeholder directory is forbidden`);
          continue;
        }
        for (const ss of stackSkills) {
          if (!ss.isDirectory()) {
            err(
              `stacks/${stackEntry.name}/skills/${ss.name}: unexpected file in stacks/${stackEntry.name}/skills/ (expected skill directories only)`
            );
            continue;
          }
          validateSkillDir(
            path.join(stackSkillsDir, ss.name),
            `stacks/${stackEntry.name}/skills/${ss.name}`
          );
        }
      }
    }
  }

  const allSkillFiles = walkSkillFiles(root);
  const skillsMap = new Map();
  let coreCount = 0;
  let globalSkillCount = 0;

  for (const filePath of allSkillFiles) {
    const fileRel = rel(filePath);
    const parts = fileRel.split("/");
    let locationKind = null;
    let dirName = null;
    let stackName = null;

    if (parts.length === 3 && parts[0] === "skills" && parts[2] === "SKILL.md") {
      locationKind = "global";
      dirName = parts[1];
      globalSkillCount++;
    } else if (
      parts.length === 5 &&
      parts[0] === "stacks" &&
      parts[2] === "skills" &&
      parts[4] === "SKILL.md"
    ) {
      locationKind = "stack";
      stackName = parts[1];
      dirName = parts[3];
    } else {
      err(`${fileRel}: SKILL.md placed outside allowed paths (skills/<name>/SKILL.md or stacks/<stack>/skills/<name>/SKILL.md)`);
      continue;
    }

    const parsed = parseSkillFile(filePath);
    if (!parsed) continue;
    const { fm, body } = parsed;

    if (!fm.name) {
      err(`${fileRel}: missing required "name"`);
    } else {
      if (fm.name.length > 64 || !KEBAB_RE.test(fm.name)) {
        err(`${fileRel}: invalid name "${fm.name}" (must be <=64 chars kebab-case)`);
      }
      if (fm.name !== dirName) {
        err(`${fileRel}: frontmatter name "${fm.name}" must match parent directory "${dirName}"`);
      }
    }

    const stage = fm.metadata.stage;
    const scope = fm.metadata.scope;
    if (!VALID_STAGES.has(stage)) {
      err(`${fileRel}: metadata.stage must be one of [${[...VALID_STAGES].join(", ")}] (got "${stage ?? ""}")`);
    }
    if (!VALID_SCOPES.has(scope)) {
      err(`${fileRel}: metadata.scope must be one of [${[...VALID_SCOPES].join(", ")}] (got "${scope ?? ""}")`);
    }

    if (locationKind === "global") {
      if (scope === "stack") {
        err(`${fileRel}: scope "stack" is forbidden inside skills/; move to stacks/<stack>/skills/<stack>-<name>/`);
      }
      if (fm.name && !TWO_WORD_RE.test(fm.name)) {
        err(`${fileRel}: core/extra skill name "${fm.name}" must be two-word kebab-case (<verb>-<noun>)`);
      }
    } else if (locationKind === "stack") {
      if (scope !== "stack") {
        err(`${fileRel}: skills inside stacks/ must declare metadata.scope: stack`);
      }
      if (fm.name && (!fm.name.startsWith(`${stackName}-`) || fm.name.length <= stackName.length + 1)) {
        err(`${fileRel}: stack skill name "${fm.name}" must start with stack prefix "${stackName}-"`);
      }
    }

    const desc = fm.description ?? "";
    if (!desc) {
      err(`${fileRel}: missing required "description"`);
    } else {
      if (desc.length < 60) warn(`${fileRel}: description is short (${desc.length} < 60 chars) and may undertrigger`);
      if (desc.length > 700) {
        err(`${fileRel}: description exceeds hard limit (${desc.length} > 700 chars)`);
      } else if (desc.length > 550) {
        warn(`${fileRel}: description exceeds soft budget (${desc.length} > 550 chars)`);
      }
      if (!/Use when/i.test(desc)) {
        err(`${fileRel}: description must state positive trigger conditions ("Use when ...")`);
      }
      if (!/Do NOT use/i.test(desc)) {
        err(`${fileRel}: description must state explicit exclusion boundaries ("Do NOT use ...")`);
      }
    }

    const trimmedBody = body.trim();
    if (!trimmedBody) {
      err(`${fileRel}: SKILL.md body cannot be empty`);
    } else {
      const bodyLines = trimmedBody.split("\n").length;
      if (bodyLines > 500) {
        err(`${fileRel}: body exceeds hard limit (${bodyLines} > 500 lines); split details into references/`);
      } else if (bodyLines > 300) {
        warn(`${fileRel}: body exceeds soft budget (${bodyLines} > 300 lines); consider moving details to references/`);
      }
    }

    checkInternalLinks(path.dirname(filePath), body, fileRel);

    if (fm.name) {
      if (skillsMap.has(fm.name)) {
        err(`${fileRel}: duplicate skill name "${fm.name}"`);
      }
      skillsMap.set(fm.name, { stage, scope, locationKind, fileRel });
      if (scope === "core") coreCount++;
    }
  }

  if (coreCount > 8) {
    err(`capacity: core skill count (${coreCount}) exceeds hard limit of 8`);
  }
  if (globalSkillCount > 15) {
    warn(`capacity: skills/ count (${globalSkillCount}) exceeds 15 — audit for merges or retirement`);
  }

  validateEvals(skillsMap);
  validateReadmeCatalog("README.md", skillsMap, true);
  validateReadmeCatalog("README.zh-CN.md", skillsMap, false);

  return {
    ok: errors.length === 0,
    errors,
    warnings,
    skillCount: skillsMap.size,
    coreCount,
  };
}

function parseCliArgs(argv) {
  let rootDir = DEFAULT_ROOT;
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--root") {
      if (i + 1 >= argv.length || !argv[i + 1]) {
        throw new Error("Missing value for --root");
      }
      rootDir = path.resolve(argv[++i]);
    } else if (arg.startsWith("--root=")) {
      const val = arg.slice("--root=".length);
      if (!val) throw new Error("Missing value for --root");
      rootDir = path.resolve(val);
    } else {
      throw new Error(`Unknown argument: ${arg}`);
    }
  }
  return { rootDir };
}

function isCliEntry() {
  if (!process.argv[1]) return false;
  try {
    return fs.realpathSync(process.argv[1]) === fs.realpathSync(__filename);
  } catch {
    return false;
  }
}

if (isCliEntry()) {
  let rootDir;
  try {
    ({ rootDir } = parseCliArgs(process.argv.slice(2)));
  } catch (e) {
    console.error(`ERROR ${e.message}`);
    console.error("Usage: node scripts/validate.mjs [--root <dir>]");
    process.exit(1);
  }

  const res = validateRepo(rootDir);
  for (const w of res.warnings) console.warn(`WARN  ${w}`);
  for (const e of res.errors) console.error(`ERROR ${e}`);

  if (!res.ok) {
    console.error(
      `\nFAIL: ${res.errors.length} error(s), ${res.warnings.length} warning(s) across ${res.skillCount} skill(s).`
    );
    process.exit(1);
  }
  console.log(
    `PASS: ${res.skillCount} skill(s) validated (${res.coreCount} core), 0 errors, ${res.warnings.length} warning(s).`
  );
}
