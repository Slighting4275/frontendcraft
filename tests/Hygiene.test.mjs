import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, symlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, relative } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const repoRoot = fileURLToPath(new URL("../", import.meta.url));
const dirSymlinkType = process.platform === "win32" ? "junction" : "dir";

function* markdownFiles(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === ".git" || entry.name === "node_modules") continue;
    const full = join(dir, entry.name);
    if (entry.isDirectory()) yield* markdownFiles(full);
    else if (entry.isFile() && entry.name.endsWith(".md")) yield full;
  }
}

test("repository markdown files contain no unintended em dashes or spaced en dashes", () => {
  const allowedLinePatterns = [
    /WORD — fragment/, // Intentional template-chrome counterexample in SKILL.md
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

test("Serve.ts and VerifyInstall.mjs CLI entrypoints execute when invoked through symlinks", (context) => {
  const root = mkdtempSync(join(tmpdir(), "frontendcraft symlink "));
  context.after(() => rmSync(root, { recursive: true, force: true }));

  const linkedTools = join(root, "linked-tools");
  const linkedScripts = join(root, "linked-scripts");
  symlinkSync(join(repoRoot, "skills", "FrontendCraft", "Tools"), linkedTools, dirSymlinkType);
  symlinkSync(join(repoRoot, "scripts"), linkedScripts, dirSymlinkType);

  const serveHelp = spawnSync(process.execPath, [join(linkedTools, "Serve.ts"), "--help"], {
    encoding: "utf8",
  });
  assert.equal(serveHelp.status, 0, serveHelp.stderr);
  assert.match(serveHelp.stdout, /usage:/i);

  const verifyRun = spawnSync(
    process.execPath,
    [join(linkedScripts, "VerifyInstall.mjs"), join(repoRoot, "skills")],
    { encoding: "utf8" },
  );
  assert.equal(verifyRun.status, 0, verifyRun.stderr);
  assert.match(verifyRun.stdout, /Verified .*FrontendCraft/);
});
