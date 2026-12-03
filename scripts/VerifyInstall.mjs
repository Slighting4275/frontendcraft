import { readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const source = fileURLToPath(new URL("../skills/", import.meta.url));
const skills = ["FrontendCraft", "ChromeExtensions"];
const [destination, skill, ...extra] = process.argv.slice(2);
if (!destination || (skill && !skills.includes(skill)) || extra.length) {
  console.error("Usage: node scripts/VerifyInstall.mjs <skills-directory> [FrontendCraft|ChromeExtensions]");
  process.exit(1);
}

function* files(directory) {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) yield* files(path);
    else if (entry.isFile()) yield path;
  }
}

function isFile(path) {
  return statSync(path, { throwIfNoEntry: false })?.isFile();
}

function* references(markdown, path) {
  const prose = markdown.replace(/^ *`{3,}[^\n]*\n[\s\S]*?^ *`{3,}[ \t]*$/gm, "");
  for (const [, target] of prose.matchAll(/\]\(([^)\s]+)\)/g)) {
    if (!/^(?:[a-z][a-z\d+.-]*:|[/#])/i.test(target)) yield target.split("#")[0];
  }
  // Older copies can still use inline code for paths in these routing tables.
  if (path === "SKILL.md" || path === "ReferenceFiles.md") {
    for (const [, target] of prose.matchAll(/^\|[^\r\n]+\|[ \t]*`([^\x60\r\n]+\.md)`[ \t]*\|[ \t]*$/gm)) {
      yield target;
    }
  }
}

for (const name of skill ? [skill] : skills) {
  const expected = join(source, name);
  const installed = resolve(destination, name);
  const problems = [];
  for (const original of files(expected)) {
    const path = relative(expected, original);
    const copy = join(installed, path);
    if (!isFile(copy)) {
      problems.push(`Missing file ${path}`);
      continue;
    }
    if (path === "ModernWebGuidance.zip" && !readFileSync(original).equals(readFileSync(copy))) {
      problems.push(`${path} differs from the archive in this checkout`);
    }
    if (!path.endsWith(".md")) continue;
    const markdown = readFileSync(copy, "utf8");
    if (path === "SKILL.md") {
      const frontmatter = markdown.match(/^\uFEFF?---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/)?.[1];
      const declaredName = frontmatter?.match(/^name:[ \t]*(.+)$/m)?.[1].trim().replace(/^(["'])(.*)\1$/, "$2");
      if (declaredName !== name) problems.push(`SKILL.md must declare the name ${name}`);
    }
    for (const target of new Set(references(markdown, path))) {
      const resolved = resolve(dirname(copy), target);
      if (!resolved.startsWith(installed + sep) || !isFile(resolved)) {
        problems.push(`${path} references an unavailable file ${target}`);
      }
    }
  }
  if (problems.length) {
    console.error(`Could not verify ${installed}\n  ${problems.join("\n  ")}`);
    process.exitCode = 1;
  } else {
    console.log(`Verified ${installed}`);
  }
}
