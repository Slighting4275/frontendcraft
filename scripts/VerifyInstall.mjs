import { readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

export const DEFAULT_SOURCE_DIR = fileURLToPath(new URL("../skills/", import.meta.url));

function isFile(path) {
  return statSync(path, { throwIfNoEntry: false })?.isFile() ?? false;
}

function* files(directory) {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) yield* files(path);
    else if (entry.isFile()) yield path;
  }
}

export function discoverSkills(sourceDir = DEFAULT_SOURCE_DIR) {
  return readdirSync(sourceDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && isFile(join(sourceDir, entry.name, "SKILL.md")))
    .map((entry) => entry.name)
    .sort();
}

function* extractReferences(markdown, path) {
  const withoutFences = markdown.replace(/^ *`{3,}[^\n]*\n[\s\S]*?^ *`{3,}[ \t]*$/gm, "");
  // Older copies can still use inline code for paths in these routing tables.
  if (path === "SKILL.md" || path === "ReferenceFiles.md") {
    for (const [, target] of withoutFences.matchAll(/^\|[^\r\n]+\|[ \t]*`([^\x60\r\n]+\.md)`[ \t]*\|[ \t]*$/gm)) {
      yield target;
    }
  }
  // Strip inline code spans so prose examples like `[label](missing.md)` are ignored.
  const prose = withoutFences.replace(/`[^`\r\n]*`/g, "");
  for (const [, target] of prose.matchAll(/\]\(([^)\s]+)\)/g)) {
    if (!/^(?:[a-z][a-z\d+.-]*:|[/#])/i.test(target)) yield target.split("#")[0];
  }
}

function checkSkill(name, expectedDir, installedDir) {
  const problems = [];
  for (const original of files(expectedDir)) {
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
    if (path === "SKILL.md") {
      const frontmatter = markdown.match(/^\uFEFF?---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/)?.[1];
      const declaredName = frontmatter?.match(/^name:[ \t]*(.+)$/m)?.[1].trim().replace(/^(["'])(.*)\1$/, "$2");
      if (declaredName !== name) problems.push(`SKILL.md must declare the name ${name}`);
    }
    for (const target of new Set(extractReferences(markdown, path))) {
      const resolved = resolve(dirname(copy), target);
      if (!resolved.startsWith(installedDir + sep) || !isFile(resolved)) {
        problems.push(`${path} references an unavailable file ${target}`);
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
  const available = discoverSkills(DEFAULT_SOURCE_DIR);
  const [destination, skill, ...extra] = argv;
  if (!destination || (skill && !available.includes(skill)) || extra.length) {
    console.error(`Usage: node scripts/VerifyInstall.mjs <skills-directory> [${available.join("|")}]`);
    return 1;
  }
  const { ok, results } = verifyInstallation(destination, { skill });
  for (const result of results) {
    if (result.ok) {
      console.log(`Verified ${result.installed}`);
    } else {
      console.error(`Could not verify ${result.installed}\n  ${result.problems.join("\n  ")}`);
    }
  }
  return ok ? 0 : 1;
}

const isMain =
  Boolean(process.argv[1]) && resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isMain) {
  process.exitCode = runCli(process.argv.slice(2));
}
