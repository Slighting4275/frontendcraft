import { readFileSync, readdirSync, realpathSync, statSync } from "node:fs";
import { dirname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

export const DEFAULT_SOURCE_DIR = fileURLToPath(new URL("../skills/", import.meta.url));

function isFile(path) {
  return statSync(path, { throwIfNoEntry: false })?.isFile() ?? false;
}

function walkTree(directory) {
  const filePaths = [];
  const emptyDirs = [];
  function visit(current) {
    const entries = readdirSync(current, { withFileTypes: true });
    if (entries.length === 0 && current !== directory) {
      emptyDirs.push(current);
      return;
    }
    for (const entry of entries) {
      const full = join(current, entry.name);
      if (entry.isDirectory()) visit(full);
      else if (entry.isFile()) filePaths.push(full);
    }
  }
  visit(directory);
  return { filePaths, emptyDirs };
}

export function discoverSkills(sourceDir = DEFAULT_SOURCE_DIR) {
  return readdirSync(sourceDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && isFile(join(sourceDir, entry.name, "SKILL.md")))
    .map((entry) => entry.name)
    .sort();
}

const stripFencedCode = (markdown) =>
  markdown.replace(/^ *`{3,}[^\n]*\n[\s\S]*?^ *`{3,}[ \t]*$/gm, "");

function headingSlug(rawHeading) {
  return rawHeading
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/`([^`]*)`/g, "$1")
    .replace(/<[^>]+>/g, "")
    .replace(/[*~]/g, "")
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s_-]/gu, "")
    .replace(/ /g, "-");
}

function extractHeadingSlugs(markdown) {
  const slugs = new Set();
  const counts = new Map();
  for (const [, rawHeading] of stripFencedCode(markdown).matchAll(/^#{1,6}[ \t]+(.+?)[ \t]*#*[ \t]*$/gm)) {
    const base = headingSlug(rawHeading);
    if (!base) continue;
    const seen = counts.get(base) ?? 0;
    counts.set(base, seen + 1);
    slugs.add(seen === 0 ? base : `${base}-${seen}`);
  }
  return slugs;
}

function extractReferences(markdown, path) {
  const withoutFences = stripFencedCode(markdown);
  const refs = [];
  const seen = new Set();
  const push = (target, anchor) => {
    const key = `${target}#${anchor ?? ""}`;
    if (seen.has(key)) return;
    seen.add(key);
    refs.push({ target, anchor: anchor || null });
  };

  // Older SKILL.md copies can still use inline code for paths in routing tables.
  if (path === "SKILL.md") {
    for (const [, raw] of withoutFences.matchAll(/^\|[^\r\n]+\|[ \t]*`([^\x60\r\n]+\.md(?:#[^\x60\r\n]+)?)`[ \t]*\|[ \t]*$/gm)) {
      const [target, anchor] = raw.split("#");
      push(target, anchor);
    }
  }

  // Strip inline code spans so prose examples like `[label](missing.md)` are ignored.
  const prose = withoutFences.replace(/`[^`\r\n]*`/g, "");
  for (const [, raw] of prose.matchAll(/\]\(([^)\s]+)\)/g)) {
    if (/^(?:[a-z][a-z\d+.-]*:|\/)/i.test(raw)) continue;
    if (raw.startsWith("#")) {
      const anchor = raw.slice(1).trim();
      if (anchor) push("", anchor);
      continue;
    }
    const [target, anchor] = raw.split("#");
    push(target, anchor);
  }
  return refs;
}

function parseFrontmatter(markdown) {
  const block = markdown.match(/^\uFEFF?---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/)?.[1];
  if (!block) return {};
  const fields = {};
  const lines = block.split(/\r?\n/);
  for (let i = 0; i < lines.length; i++) {
    const match = lines[i].match(/^([a-zA-Z0-9_-]+):[ \t]*(.*)$/);
    if (!match) continue;
    const [, key, rawValue] = match;
    const trimmed = rawValue.trim();
    if (trimmed === ">" || trimmed === "|" || trimmed === ">-" || trimmed === "|-") {
      const blockLines = [];
      while (i + 1 < lines.length && /^[ \t]+/.test(lines[i + 1])) {
        i++;
        blockLines.push(lines[i].trim());
      }
      fields[key] = blockLines.join(" ").trim();
    } else {
      fields[key] = trimmed.replace(/^(["'])(.*)\1$/, "$2").trim();
    }
  }
  return fields;
}

function checkSkill(name, expectedDir, installedDir) {
  const problems = [];
  const { filePaths, emptyDirs } = walkTree(expectedDir);
  for (const dir of emptyDirs) {
    problems.push(`Empty directory ${relative(expectedDir, dir)}`);
  }
  if (statSync(installedDir, { throwIfNoEntry: false })?.isDirectory()) {
    const installedTree = walkTree(installedDir);
    for (const dir of installedTree.emptyDirs) {
      const rel = relative(installedDir, dir);
      if (!problems.includes(`Empty directory ${rel}`)) {
        problems.push(`Empty directory ${rel}`);
      }
    }
  }

  const slugCache = new Map();
  const slugsFor = (filePath) => {
    if (!slugCache.has(filePath)) {
      slugCache.set(filePath, extractHeadingSlugs(readFileSync(filePath, "utf8")));
    }
    return slugCache.get(filePath);
  };

  for (const original of filePaths) {
    const path = relative(expectedDir, original);
    const copy = join(installedDir, path);
    if (!isFile(copy)) {
      problems.push(`Missing file ${path}`);
      continue;
    }
    if (path.endsWith(".zip") && !readFileSync(original).equals(readFileSync(copy))) {
      problems.push(`${path} differs from the archive in this checkout`);
    }
    if (!path.endsWith(".md")) continue;

    const markdown = readFileSync(copy, "utf8");
    slugCache.set(copy, extractHeadingSlugs(markdown));

    if (path === "SKILL.md") {
      const frontmatter = parseFrontmatter(markdown);
      if (frontmatter.name !== name) problems.push(`SKILL.md must declare the name ${name}`);
      if (!frontmatter.description) problems.push(`SKILL.md must declare a non-empty description`);
    }

    for (const { target, anchor } of extractReferences(markdown, path)) {
      if (!target) {
        if (anchor && !slugsFor(copy).has(anchor.toLowerCase())) {
          problems.push(`${path} references an unavailable anchor #${anchor}`);
        }
        continue;
      }
      const resolved = resolve(dirname(copy), target);
      if (!resolved.startsWith(installedDir + sep) || !isFile(resolved)) {
        problems.push(`${path} references an unavailable file ${target}`);
        continue;
      }
      if (anchor && resolved.endsWith(".md") && !slugsFor(resolved).has(anchor.toLowerCase())) {
        problems.push(`${path} references an unavailable anchor ${target}#${anchor}`);
      }
    }
  }
  return { name, installed: installedDir, ok: problems.length === 0, problems };
}

export function verifyInstallation(destination, { skill, sourceDir = DEFAULT_SOURCE_DIR } = {}) {
  const available = discoverSkills(sourceDir);
  if (skill && !available.includes(skill)) {
    throw new Error(`Unknown skill "${skill}". Expected one of: ${available.join(", ")}`);
  }
  const names = skill ? [skill] : available;
  const results = names.map((name) =>
    checkSkill(name, join(sourceDir, name), resolve(destination, name)),
  );
  return { ok: results.every((result) => result.ok), results };
}

function runCli(argv) {
  const [destination, skill, ...extra] = argv;
  if (!destination || extra.length) {
    console.error("Usage: node scripts/VerifyInstall.mjs <skills-directory> [skill-name]");
    return 1;
  }
  let report;
  try {
    report = verifyInstallation(destination, { skill });
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    return 1;
  }
  for (const result of report.results) {
    if (result.ok) {
      console.log(`Verified ${result.installed}`);
    } else {
      console.error(`Could not verify ${result.installed}\n  ${result.problems.join("\n  ")}`);
    }
  }
  return report.ok ? 0 : 1;
}

const isMain = (() => {
  if (!process.argv[1]) return false;
  const canonical = (p) => {
    try {
      return realpathSync(p);
    } catch {
      return resolve(p);
    }
  };
  const invoked = canonical(process.argv[1]);
  const self = canonical(fileURLToPath(import.meta.url));
  return process.platform === "win32"
    ? invoked.toLowerCase() === self.toLowerCase()
    : invoked === self;
})();

if (isMain) {
  process.exitCode = runCli(process.argv.slice(2));
}
