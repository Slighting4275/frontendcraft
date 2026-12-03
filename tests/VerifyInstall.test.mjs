import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { appendFileSync, cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const source = fileURLToPath(new URL("../skills/", import.meta.url));
const verifier = fileURLToPath(new URL("../scripts/VerifyInstall.mjs", import.meta.url));

function copySkills(context, ...names) {
  const destination = mkdtempSync(join(tmpdir(), "frontendcraft skills "));
  context.after(() => rmSync(destination, { recursive: true, force: true }));
  for (const name of names) cpSync(join(source, name), join(destination, name), { recursive: true });
  return destination;
}

function verify(destination, ...names) {
  const run = spawnSync(process.execPath, [verifier, destination, ...names], { encoding: "utf8" });
  if (run.error) throw run.error;
  return run;
}

test("checks both copied skills and accepts a customized workflow", (context) => {
  const destination = copySkills(context, "FrontendCraft", "ChromeExtensions");
  appendFileSync(join(destination, "FrontendCraft", "Workflows", "Audit.md"), "\nLocal audit preference.\n");
  const run = verify(destination);
  assert.equal(run.status, 0, run.stderr);
  assert.match(run.stdout, /Verified .*FrontendCraft/);
  assert.match(run.stdout, /Verified .*ChromeExtensions/);
});

for (const name of ["FrontendCraft", "ChromeExtensions"]) {
  test(`checks ${name} when installed by itself`, (context) => {
    const destination = copySkills(context, name);
    const standalone = verify(destination, name);
    assert.equal(standalone.status, 0, standalone.stderr);
    const pair = verify(destination);
    assert.equal(pair.status, 1);
    assert.match(pair.stderr, /Missing file SKILL\.md/);
  });
}

test("reports missing workflows, broken references, and archive corruption", (context) => {
  const destination = copySkills(context, "FrontendCraft");
  const skill = join(destination, "FrontendCraft");
  rmSync(join(skill, "Workflows", "Audit.md"));
  writeFileSync(join(skill, "ModernWebGuidance.zip"), "truncated");
  const run = verify(destination, "FrontendCraft");
  assert.equal(run.status, 1);
  assert.match(run.stderr, /Missing file Workflows[/\\]Audit\.md/);
  assert.match(run.stderr, /SKILL\.md references an unavailable file Workflows\/Audit\.md/);
  assert.match(run.stderr, /ModernWebGuidance\.zip differs/);
});

test("verifies reference targets used by a standalone ChromeExtensions skill", (context) => {
  const destination = copySkills(context, "ChromeExtensions");
  const index = join(destination, "ChromeExtensions", "ReferenceFiles.md");
  const original = readFileSync(index, "utf8");
  const sidePanel = "| Side panels | [`SidePanel.md`](SidePanel.md) |";
  assert.ok(original.includes(sidePanel));
  for (const wrongReference of [
    "| Side panels | [`SidePanel.md`](MissingSidePanel.md) |",
    "| Side panels | `MissingSidePanel.md` |",
  ]) {
    writeFileSync(index, original.replace(sidePanel, wrongReference));
    const run = verify(destination, "ChromeExtensions");
    assert.equal(run.status, 1);
    assert.match(run.stderr, /ReferenceFiles\.md references an unavailable file MissingSidePanel\.md/);
  }
});
