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
      "SKILL.md": "---\nname: AlphaSkill\n---\nSee [guide](Guide.md).\n",
      "Guide.md": "# Guide\n",
    },
    BetaSkill: {
      "SKILL.md": '---\nname: "BetaSkill"\n---\nUse [notes](refs/Notes.md#top).\n',
      "refs/Notes.md": "# Notes\n",
      "bundle.zip": Buffer.from("PK\x03\x04demo"),
    },
  });
  mkdirSync(join(sourceDir, "NotASkill"));

  assert.deepEqual(discoverSkills(sourceDir), ["AlphaSkill", "BetaSkill"]);
  appendFileSync(join(installedDir, "AlphaSkill", "Guide.md"), "\nLocal customization.\n");

  const report = verifyInstallation(installedDir, { sourceDir });
  assert.equal(report.ok, true);
  assert.equal(report.results.length, 2);

  const single = verifyInstallation(installedDir, { skill: "BetaSkill", sourceDir });
  assert.equal(single.ok, true);
  assert.deepEqual(single.results.map((r) => r.name), ["BetaSkill"]);

  assert.throws(
    () => verifyInstallation(installedDir, { skill: "MissingSkill", sourceDir }),
    /Unknown skill/,
  );
});

test("detects missing files, broken links, path traversal, frontmatter mismatches, and zip corruption", (context) => {
  const { sourceDir, installedDir } = makeFixtureRepo(context, {
    AlphaSkill: {
      "SKILL.md": "---\nname: AlphaSkill\n---\nSee [guide](Guide.md).\n",
      "Guide.md": "# Guide\n",
      "archive.zip": Buffer.from("expected-bytes"),
    },
  });

  writeFileSync(join(installedDir, "AlphaSkill", "SKILL.md"), "\uFEFF---\r\nname: WrongName\r\n---\r\n[escape](../outside.md)\n");
  rmSync(join(installedDir, "AlphaSkill", "Guide.md"));
  writeFileSync(join(installedDir, "AlphaSkill", "archive.zip"), "corrupted");

  const report = verifyInstallation(installedDir, { skill: "AlphaSkill", sourceDir });
  assert.equal(report.ok, false);
  const { problems } = report.results[0];
  assert.ok(problems.some((p) => /Missing file Guide\.md/.test(p)), problems.join("\n"));
  assert.ok(problems.some((p) => /archive\.zip differs/.test(p)), problems.join("\n"));
  assert.ok(problems.some((p) => /SKILL\.md must declare the name AlphaSkill/.test(p)), problems.join("\n"));
  assert.ok(problems.some((p) => /unavailable file \.\.\/outside\.md/.test(p)), problems.join("\n"));
});

test("ignores fenced blocks, inline code spans, external links, and anchors while supporting legacy table paths", (context) => {
  const { sourceDir, installedDir } = makeFixtureRepo(context, {
    DocSkill: {
      "SKILL.md": [
        "---",
        "name: 'DocSkill'",
        "---",
        "Inline code `[fake](MissingInline.md)` is ignored.",
        "External [Google](https://developers.google.com/search/updates) and [anchor](#top) and [root](/abs.md) are ignored.",
        "```md",
        "[fenced](MissingFence.md)",
        "```",
        "| Topic | File |",
        "| --- | --- |",
        "| Ref | `ReferenceFiles.md` |",
      ].join("\n"),
      "ReferenceFiles.md": "| Side panels | `SidePanel.md` |\n",
      "SidePanel.md": "# Side panel\n",
    },
  });

  assert.equal(verifyInstallation(installedDir, { skill: "DocSkill", sourceDir }).ok, true);

  writeFileSync(join(installedDir, "DocSkill", "ReferenceFiles.md"), "| Side panels | `MissingSidePanel.md` |\n");
  const broken = verifyInstallation(installedDir, { skill: "DocSkill", sourceDir });
  assert.equal(broken.ok, false);
  assert.match(broken.results[0].problems[0], /ReferenceFiles\.md references an unavailable file MissingSidePanel\.md/);
});

test("verifies the real repository skills tree and CLI exit status", (context) => {
  const realSkills = discoverSkills(DEFAULT_SOURCE_DIR);
  assert.ok(realSkills.includes("FrontendCraft"));
  assert.ok(realSkills.includes("ChromeExtensions"));

  const report = verifyInstallation(DEFAULT_SOURCE_DIR);
  assert.equal(report.ok, true, JSON.stringify(report.results, null, 2));

  const tempDest = mkdtempSync(join(tmpdir(), "frontendcraft cli "));
  context.after(() => rmSync(tempDest, { recursive: true, force: true }));
  cpSync(join(DEFAULT_SOURCE_DIR, "ChromeExtensions"), join(tempDest, "ChromeExtensions"), { recursive: true });

  const okCli = spawnSync(process.execPath, [verifierPath, tempDest, "ChromeExtensions"], { encoding: "utf8" });
  assert.equal(okCli.status, 0, okCli.stderr);
  assert.match(okCli.stdout, /Verified .*ChromeExtensions/);

  const badCli = spawnSync(process.execPath, [verifierPath, tempDest], { encoding: "utf8" });
  assert.equal(badCli.status, 1);
  assert.match(badCli.stderr, /Missing file SKILL\.md/);
});
