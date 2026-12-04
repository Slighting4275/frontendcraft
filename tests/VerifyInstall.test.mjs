import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { appendFileSync, cpSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import {
  DEFAULT_SOURCE_DIR,
  discoverSkills,
  verifyInstallation,
} from "../scripts/VerifyInstall.mjs";

const verifierPath = fileURLToPath(new URL("../scripts/VerifyInstall.mjs", import.meta.url));

function makeFixtureRepo(context, skills) {
  const root = mkdtempSync(join(tmpdir(), "frontendcraft verify "));
  context.after(() => rmSync(root, { recursive: true, force: true }));
  const sourceDir = join(root, "source");
  const installedDir = join(root, "installed");
  mkdirSync(sourceDir);
  mkdirSync(installedDir);
  for (const [name, files] of Object.entries(skills)) {
    for (const [relPath, content] of Object.entries(files)) {
      for (const base of [sourceDir, installedDir]) {
        const full = join(base, name, relPath);
        mkdirSync(join(full, ".."), { recursive: true });
        writeFileSync(full, content);
      }
    }
  }
  return { sourceDir, installedDir };
}

test("discovers skills dynamically from SKILL.md folders and accepts local customizations", (context) => {
  const { sourceDir, installedDir } = makeFixtureRepo(context, {
    AlphaSkill: {
      "SKILL.md": "---\nname: AlphaSkill\ndescription: Alpha summary\n---\nSee [guide](Guide.md#usage-notes) and [local](#details).\n\n## Details\n",
      "Guide.md": "# Guide\n\n## Usage notes\n",
    },
    BetaSkill: {
      "SKILL.md": '---\nname: "BetaSkill"\ndescription: >\n  Folded multi-line summary.\n---\nUse [notes](refs/Notes.md#top-section).\n',
      "refs/Notes.md": "# Top section\n",
      "bundle.zip": Buffer.from("PK\x03\x04demo"),
    },
  });
  mkdirSync(join(sourceDir, "NotASkill"));

  assert.deepEqual(discoverSkills(sourceDir), ["AlphaSkill", "BetaSkill"]);
  appendFileSync(join(installedDir, "AlphaSkill", "Guide.md"), "\nLocal customization.\n");

  const report = verifyInstallation(installedDir, { sourceDir });
  assert.equal(report.ok, true, JSON.stringify(report.results, null, 2));
  assert.equal(report.results.length, 2);

  const single = verifyInstallation(installedDir, { skill: "BetaSkill", sourceDir });
  assert.equal(single.ok, true);
  assert.deepEqual(single.results.map((r) => r.name), ["BetaSkill"]);

  assert.throws(
    () => verifyInstallation(installedDir, { skill: "MissingSkill", sourceDir }),
    /Unknown skill/,
  );
});

test("detects missing files, broken anchors, missing description, traversal, empty dirs, and zip corruption", (context) => {
  const { sourceDir, installedDir } = makeFixtureRepo(context, {
    AlphaSkill: {
      "SKILL.md": "---\nname: AlphaSkill\ndescription: Alpha summary\n---\nSee [guide](Guide.md).\n",
      "Guide.md": "# Guide\n\n## Real heading\n",
      "archive.zip": Buffer.from("expected-bytes"),
    },
  });
  mkdirSync(join(sourceDir, "AlphaSkill", "EmptyFolder"));
  mkdirSync(join(installedDir, "AlphaSkill", "InstalledEmptyFolder"));

  writeFileSync(
    join(installedDir, "AlphaSkill", "SKILL.md"),
    "\uFEFF---\r\nname: WrongName\r\n---\r\n[escape](../outside.md)\n[bad local](#missing-local)\n[bad remote](Guide.md#missing-remote)\n",
  );
  writeFileSync(join(installedDir, "AlphaSkill", "archive.zip"), "corrupted");

  const report = verifyInstallation(installedDir, { skill: "AlphaSkill", sourceDir });
  assert.equal(report.ok, false);
  const { problems } = report.results[0];
  assert.ok(problems.some((p) => /Empty directory EmptyFolder/.test(p)), problems.join("\n"));
  assert.ok(problems.some((p) => /Empty directory InstalledEmptyFolder/.test(p)), problems.join("\n"));
  assert.ok(problems.some((p) => /archive\.zip differs/.test(p)), problems.join("\n"));
  assert.ok(problems.some((p) => /SKILL\.md must declare the name AlphaSkill/.test(p)), problems.join("\n"));
  assert.ok(problems.some((p) => /SKILL\.md must declare a non-empty description/.test(p)), problems.join("\n"));
  assert.ok(problems.some((p) => /unavailable file \.\.\/outside\.md/.test(p)), problems.join("\n"));
  assert.ok(problems.some((p) => /unavailable anchor #missing-local/.test(p)), problems.join("\n"));
  assert.ok(problems.some((p) => /unavailable anchor Guide\.md#missing-remote/.test(p)), problems.join("\n"));

  rmSync(join(installedDir, "AlphaSkill", "Guide.md"));
  const missingReport = verifyInstallation(installedDir, { skill: "AlphaSkill", sourceDir });
  assert.ok(missingReport.results[0].problems.some((p) => /Missing file Guide\.md/.test(p)));
});

test("ignores fenced blocks, inline code spans, external links, and supports legacy SKILL.md table paths", (context) => {
  const { sourceDir, installedDir } = makeFixtureRepo(context, {
    DocSkill: {
      "SKILL.md": [
        "---",
        "name: 'DocSkill'",
        "description: Doc summary",
        "---",
        "# Overview",
        "Inline code `[fake](MissingInline.md)` and `[fake](#missing)` are ignored.",
        "External [Google](https://developers.google.com/search/updates) and [root](/abs.md) are ignored.",
        "Local [overview](#overview) resolves.",
        "```md",
        "[fenced](MissingFence.md#nope)",
        "```",
        "| Topic | File |",
        "| --- | --- |",
        "| Guide | `Guide.md` |",
      ].join("\n"),
      "Guide.md": "# Guide\n",
    },
  });

  assert.equal(verifyInstallation(installedDir, { skill: "DocSkill", sourceDir }).ok, true);

  writeFileSync(
    join(installedDir, "DocSkill", "SKILL.md"),
    "---\nname: DocSkill\ndescription: Doc summary\n---\n| Topic | File |\n| --- | --- |\n| Missing | `MissingGuide.md` |\n",
  );
  const broken = verifyInstallation(installedDir, { skill: "DocSkill", sourceDir });
  assert.equal(broken.ok, false);
  assert.match(broken.results[0].problems[0], /SKILL\.md references an unavailable file MissingGuide\.md/);
});

test("verifies the real repository skills tree and CLI exit status", (context) => {
  const realSkills = discoverSkills(DEFAULT_SOURCE_DIR);
  assert.deepEqual(realSkills, ["FrontendCraft"]);

  const report = verifyInstallation(DEFAULT_SOURCE_DIR);
  assert.equal(report.ok, true, JSON.stringify(report.results, null, 2));

  const tempDest = mkdtempSync(join(tmpdir(), "frontendcraft cli "));
  context.after(() => rmSync(tempDest, { recursive: true, force: true }));
  cpSync(join(DEFAULT_SOURCE_DIR, "FrontendCraft"), join(tempDest, "FrontendCraft"), { recursive: true });

  const okCli = spawnSync(process.execPath, [verifierPath, tempDest, "FrontendCraft"], { encoding: "utf8" });
  assert.equal(okCli.status, 0, okCli.stderr);
  assert.match(okCli.stdout, /Verified .*FrontendCraft/);

  const unknownCli = spawnSync(process.execPath, [verifierPath, tempDest, "NoSuchSkill"], { encoding: "utf8" });
  assert.equal(unknownCli.status, 1);
  assert.match(unknownCli.stderr, /Unknown skill/);

  rmSync(join(tempDest, "FrontendCraft", "SKILL.md"));
  const badCli = spawnSync(process.execPath, [verifierPath, tempDest], { encoding: "utf8" });
  assert.equal(badCli.status, 1);
  assert.match(badCli.stderr, /Missing file SKILL\.md/);
});
