import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { cpSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, symlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, relative, resolve, sep } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const repoRoot = fileURLToPath(new URL("../", import.meta.url));
const skillRoot = join(repoRoot, "skills", "FrontendCraft");
const dirSymlinkType = process.platform === "win32" ? "junction" : "dir";

function* markdownFiles(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === ".git" || entry.name === "node_modules") continue;
    const full = join(dir, entry.name);
    if (entry.isDirectory()) yield* markdownFiles(full);
    else if (entry.isFile() && entry.name.endsWith(".md")) yield full;
  }
}

function stripFencedCode(markdown) {
  return markdown.replace(/^ *`{3,}[^\n]*\n[\s\S]*?^ *`{3,}[ \t]*$/gm, "");
}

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

function extractModuleSpecifiers(source) {
  const specifiers = [];
  const patterns = [
    /(?:^|[\s;])(?:import|export)\s+(?:[^"'`]*?\s+from\s+)?["']([^"']+)["']/gm,
    /\b(?:import|require)\s*\(\s*["']([^"']+)["']\s*\)/g,
  ];
  for (const pattern of patterns) {
    for (const [, specifier] of source.matchAll(pattern)) {
      specifiers.push(specifier);
    }
  }
  return specifiers;
}

test("repository markdown files contain no unintended em dashes or spaced en dashes", () => {
  const allowedLinePatterns = [
    /WORD — fragment/, // Intentional template-chrome counterexample
  ];
  const violations = [];
  for (const file of markdownFiles(repoRoot)) {
    const rel = relative(repoRoot, file);
    const lines = readFileSync(file, "utf8").split(/\r?\n/);
    lines.forEach((line, index) => {
      if (!/[—]| – /.test(line)) return;
      if (allowedLinePatterns.some((pattern) => pattern.test(line))) return;
      violations.push(`${rel}:${index + 1}: ${line.trim()}`);
    });
  }
  assert.deepEqual(violations, [], `Found disallowed dashes:\n${violations.join("\n")}`);
});

test("standalone copied FrontendCraft tools run cleanly with zero stderr warnings", (context) => {
  const root = mkdtempSync(join(tmpdir(), "frontendcraft standalone "));
  context.after(() => rmSync(root, { recursive: true, force: true }));

  const copiedSkill = join(root, "FrontendCraft");
  cpSync(skillRoot, copiedSkill, { recursive: true });

  for (const tool of ["Serve.ts", "Update.mjs"]) {
    const run = spawnSync(process.execPath, [join(copiedSkill, "Tools", tool), "--help"], {
      encoding: "utf8",
    });
    assert.equal(run.status, 0, `${tool} failed: ${run.stderr}`);
    assert.equal(run.stderr.trim(), "", `${tool} emitted unexpected stderr:\n${run.stderr}`);
    assert.match(run.stdout, /usage:/i);
  }
});

test("Serve.ts, Update.mjs, and VerifyInstall.mjs CLI entrypoints execute when invoked through symlinks", (context) => {
  const root = mkdtempSync(join(tmpdir(), "frontendcraft symlink "));
  context.after(() => rmSync(root, { recursive: true, force: true }));

  const linkedTools = join(root, "linked-tools");
  const linkedScripts = join(root, "linked-scripts");
  symlinkSync(join(skillRoot, "Tools"), linkedTools, dirSymlinkType);
  symlinkSync(join(repoRoot, "scripts"), linkedScripts, dirSymlinkType);

  for (const tool of ["Serve.ts", "Update.mjs"]) {
    const helpRun = spawnSync(process.execPath, [join(linkedTools, tool), "--help"], {
      encoding: "utf8",
    });
    assert.equal(helpRun.status, 0, helpRun.stderr);
    assert.match(helpRun.stdout, /usage:/i);
  }

  const verifyRun = spawnSync(
    process.execPath,
    [join(linkedScripts, "VerifyInstall.mjs"), join(repoRoot, "skills")],
    { encoding: "utf8" },
  );
  assert.equal(verifyRun.status, 0, verifyRun.stderr);
  assert.match(verifyRun.stdout, /Verified .*FrontendCraft/);
});

test("bundled skill tools and verifier stay zero-dependency and inside their boundary", () => {
  const toolsDir = join(skillRoot, "Tools");
  const toolFiles = readdirSync(toolsDir)
    .filter((name) => /\.(?:[cm]?js|[cm]?ts)$/.test(name))
    .map((name) => join(toolsDir, name));
  const verifierFile = join(repoRoot, "scripts", "VerifyInstall.mjs");

  const violations = [];
  for (const file of [...toolFiles, verifierFile]) {
    const boundary = file.startsWith(skillRoot + sep) ? skillRoot : repoRoot;
    const rel = relative(repoRoot, file);
    for (const specifier of extractModuleSpecifiers(readFileSync(file, "utf8"))) {
      if (specifier.startsWith("node:")) continue;
      if (specifier.startsWith("./") || specifier.startsWith("../")) {
        const target = resolve(dirname(file), specifier);
        if (!target.startsWith(boundary + sep)) {
          violations.push(`${rel} imports outside boundary: ${specifier}`);
        }
        continue;
      }
      violations.push(`${rel} has non-stdlib dependency: ${specifier}`);
    }
  }
  assert.deepEqual(violations, [], `Found import-boundary violations:\n${violations.join("\n")}`);
});

test("repo-root markdown files have valid relative links and anchors", () => {
  const rootDocs = readdirSync(repoRoot, { withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith(".md"))
    .map((entry) => join(repoRoot, entry.name));

  const slugCache = new Map();
  const slugsFor = (filePath) => {
    if (!slugCache.has(filePath)) {
      slugCache.set(filePath, extractHeadingSlugs(readFileSync(filePath, "utf8")));
    }
    return slugCache.get(filePath);
  };

  const problems = [];
  for (const docPath of rootDocs) {
    const rel = relative(repoRoot, docPath);
    const prose = stripFencedCode(readFileSync(docPath, "utf8")).replace(/`[^`\r\n]*`/g, "");
    for (const [, raw] of prose.matchAll(/\]\(([^)\s]+)\)/g)) {
      if (/^(?:[a-z][a-z\d+.-]*:|\/)/i.test(raw)) continue;
      const [target, anchor] = raw.split("#");
      const resolved = target ? resolve(dirname(docPath), target) : docPath;
      const isFile = statSync(resolved, { throwIfNoEntry: false })?.isFile() ?? false;
      if (!resolved.startsWith(repoRoot) || !isFile) {
        problems.push(`${rel} references unavailable file ${raw}`);
        continue;
      }
      if (anchor && resolved.endsWith(".md") && !slugsFor(resolved).has(anchor.toLowerCase())) {
        problems.push(`${rel} references unavailable anchor ${raw}`);
      }
    }
  }
  assert.deepEqual(problems, [], `Found broken root markdown links:\n${problems.join("\n")}`);
});

test("Measure.js retiredRichResultTypes matches geo-aeo-and-structured-data.md", () => {
  const measureSrc = readFileSync(join(skillRoot, "Tools", "Measure.js"), "utf8");
  const setMatch = measureSrc.match(/retiredRichResultTypes\s*=\s*new Set\(\[([\s\S]*?)\]\)/);
  assert.ok(setMatch, "Could not locate retiredRichResultTypes in Measure.js");
  const codeTypes = [...setMatch[1].matchAll(/["']([^"']+)["']/g)].map((m) => m[1]).sort();

  const docSrc = readFileSync(
    join(skillRoot, "references", "geo-aeo-and-structured-data.md"),
    "utf8",
  );
  const sectionMatch = docSrc.match(
    /### Retired or removed rich-result types[\s\S]*?(?=\n##|\n###|$)/,
  );
  assert.ok(sectionMatch, "Could not locate retired rich-result section in geo-aeo-and-structured-data.md");
  const docTypes = [...new Set([...sectionMatch[0].matchAll(/`([A-Z][A-Za-z0-9]+)`/g)].map((m) => m[1]))].sort();

  assert.deepEqual(
    codeTypes,
    docTypes,
    `Measure.js retiredRichResultTypes (${codeTypes.join(", ")}) drifted from geo-aeo-and-structured-data.md (${docTypes.join(", ")})`,
  );
});
