import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { updateSkill } from "../skills/FrontendCraft/Tools/Update.mjs";

const updateScriptPath = fileURLToPath(
  new URL("../skills/FrontendCraft/Tools/Update.mjs", import.meta.url),
);
const dirSymlinkType = process.platform === "win32" ? "junction" : "dir";

function git(cwd, ...args) {
  return execFileSync("git", args, {
    cwd,
    encoding: "utf8",
    env: {
      ...process.env,
      GIT_AUTHOR_NAME: "Test",
      GIT_AUTHOR_EMAIL: "test@example.com",
      GIT_COMMITTER_NAME: "Test",
      GIT_COMMITTER_EMAIL: "test@example.com",
    },
  }).trim();
}

function makeUpstreamRepo(context, skills) {
  const root = mkdtempSync(join(tmpdir(), "frontendcraft update "));
  context.after(() => rmSync(root, { recursive: true, force: true }));
  const bare = join(root, "upstream.git");
  const work = join(root, "work");
  mkdirSync(bare);
  mkdirSync(work);
  git(bare, "init", "--bare", "--initial-branch=main");
  git(work, "init", "--initial-branch=main");
  git(work, "remote", "add", "origin", bare);

  function commitSkills(nextSkills, message) {
    rmSync(join(work, "skills"), { recursive: true, force: true });
    for (const [skillName, files] of Object.entries(nextSkills)) {
      for (const [relPath, content] of Object.entries(files)) {
        const full = join(work, "skills", skillName, relPath);
        mkdirSync(join(full, ".."), { recursive: true });
        writeFileSync(full, content);
      }
    }
    git(work, "add", "-A");
    git(work, "commit", "-m", message);
    git(work, "push", "origin", "main");
    return git(work, "rev-parse", "HEAD");
  }

  const initialSha = commitSkills(skills, "Initial commit");
  return { root, bare, initialSha, commitSkills };
}

function installLocalSkill(rootDir, name, files) {
  const dir = join(rootDir, name);
  for (const [relPath, content] of Object.entries(files)) {
    const full = join(dir, relPath);
    mkdirSync(join(full, ".."), { recursive: true });
    writeFileSync(full, content);
  }
  return dir;
}

test("pulls newer upstream commit, removes upstream-deleted files, and reports up-to-date on repeat run", (context) => {
  const { root, bare, initialSha, commitSkills } = makeUpstreamRepo(context, {
    FrontendCraft: {
      "SKILL.md": "---\nname: FrontendCraft\ndescription: v1\n---\n# v1\n",
      "Obsolete.md": "# Old\n",
    },
  });

  const skillDir = installLocalSkill(join(root, "installed"), "FrontendCraft", {
    "SKILL.md": "---\nname: FrontendCraft\ndescription: v0\n---\n# v0\n",
    "Obsolete.md": "# Old\n",
  });

  const first = updateSkill(skillDir, { remotes: [bare] });
  assert.equal(first.status, "updated");
  assert.equal(first.toCommit, initialSha);
  assert.deepEqual(first.updatedSkills, ["FrontendCraft"]);
  assert.match(readFileSync(join(skillDir, "SKILL.md"), "utf8"), /# v1/);

  const second = updateSkill(skillDir, { remotes: [bare] });
  assert.equal(second.status, "up-to-date");
  assert.equal(second.commit, initialSha);

  const nextSha = commitSkills(
    {
      FrontendCraft: {
        "SKILL.md": "---\nname: FrontendCraft\ndescription: v2\n---\n# v2\n",
        "references/NewGuide.md": "# New\n",
      },
    },
    "v2 removes Obsolete.md",
  );

  const third = updateSkill(skillDir, { remotes: [bare] });
  assert.equal(third.status, "updated");
  assert.equal(third.fromCommit, initialSha);
  assert.equal(third.toCommit, nextSha);
  assert.match(readFileSync(join(skillDir, "SKILL.md"), "utf8"), /# v2/);
  assert.equal(existsSync(join(skillDir, "references", "NewGuide.md")), true);
  assert.equal(existsSync(join(skillDir, "Obsolete.md")), false);
});

test("falls back to secondary remote and fails open when all remotes are unreachable", (context) => {
  const { root, bare, initialSha } = makeUpstreamRepo(context, {
    FrontendCraft: {
      "SKILL.md": "---\nname: FrontendCraft\ndescription: v1\n---\n# Fallback ok\n",
    },
  });

  const skillDir = installLocalSkill(join(root, "installed"), "FrontendCraft", {
    "SKILL.md": "---\nname: FrontendCraft\ndescription: local\n---\n# Local\n",
  });

  const offline = updateSkill(skillDir, {
    remotes: [join(root, "missing-1.git"), join(root, "missing-2.git")],
  });
  assert.equal(offline.status, "offline");
  assert.match(readFileSync(join(skillDir, "SKILL.md"), "utf8"), /# Local/);

  const fallback = updateSkill(skillDir, {
    remotes: [join(root, "missing-1.git"), bare],
  });
  assert.equal(fallback.status, "updated");
  assert.equal(fallback.remote, bare);
  assert.equal(fallback.toCommit, initialSha);
  assert.match(readFileSync(join(skillDir, "SKILL.md"), "utf8"), /# Fallback ok/);
});

test("updates installed sibling ChromeExtensions (even if added after FrontendCraft) without touching unrelated or missing siblings", (context) => {
  const { root, bare, initialSha } = makeUpstreamRepo(context, {
    FrontendCraft: {
      "SKILL.md": "---\nname: FrontendCraft\ndescription: fc v1\n---\n# FC v1\n",
    },
    ChromeExtensions: {
      "SKILL.md": "---\nname: ChromeExtensions\ndescription: ce v1\n---\n# CE v1\n",
      "references/Permissions.md": "# Permissions v1\n",
    },
    UnrelatedLocal: {
      "SKILL.md": "---\nname: UnrelatedLocal\ndescription: upstream\n---\n# Upstream\n",
    },
  });

  const installedRoot = join(root, "installed");
  const fcDir = installLocalSkill(installedRoot, "FrontendCraft", {
    "SKILL.md": "---\nname: FrontendCraft\ndescription: fc v0\n---\n# FC v0\n",
  });
  const unrelatedDir = installLocalSkill(installedRoot, "UnrelatedLocal", {
    "SKILL.md": "---\nname: UnrelatedLocal\ndescription: local\n---\n# Keep Local\n",
  });

  // First update with only FrontendCraft installed does not install ChromeExtensions or touch unrelated skills.
  const first = updateSkill(fcDir, { remotes: [bare] });
  assert.equal(first.status, "updated");
  assert.deepEqual(first.updatedSkills, ["FrontendCraft"]);
  assert.equal(existsSync(join(installedRoot, "ChromeExtensions")), false);
  assert.match(readFileSync(join(unrelatedDir, "SKILL.md"), "utf8"), /# Keep Local/);

  // Adding an older sibling ChromeExtensions later still triggers its update even though FrontendCraft is already at initialSha.
  const ceDir = installLocalSkill(installedRoot, "ChromeExtensions", {
    "SKILL.md": "---\nname: ChromeExtensions\ndescription: ce v0\n---\n# CE v0\n",
    "Stale.md": "# Stale\n",
  });

  const second = updateSkill(fcDir, { remotes: [bare] });
  assert.equal(second.status, "updated");
  assert.equal(second.toCommit, initialSha);
  assert.deepEqual(second.updatedSkills, ["ChromeExtensions"]);
  assert.match(readFileSync(join(ceDir, "SKILL.md"), "utf8"), /# CE v1/);
  assert.equal(existsSync(join(ceDir, "references", "Permissions.md")), true);
  assert.equal(existsSync(join(ceDir, "Stale.md")), false);

  const third = updateSkill(fcDir, { remotes: [bare] });
  assert.equal(third.status, "up-to-date");
});

test("skips updates when disabled by env or when skill resides inside a git checkout", (context) => {
  const { root, bare } = makeUpstreamRepo(context, {
    FrontendCraft: {
      "SKILL.md": "---\nname: FrontendCraft\ndescription: v1\n---\n# Remote\n",
    },
  });

  const installedDir = installLocalSkill(join(root, "installed"), "FrontendCraft", {
    "SKILL.md": "---\nname: FrontendCraft\ndescription: local\n---\n# Local\n",
  });

  const disabled = updateSkill(installedDir, {
    remotes: [bare],
    env: { FRONTENDCRAFT_NO_AUTO_UPDATE: "1" },
  });
  assert.equal(disabled.status, "skipped");
  assert.equal(disabled.reason, "disabled");
  assert.match(readFileSync(join(installedDir, "SKILL.md"), "utf8"), /# Local/);

  const checkoutSkill = join(root, "work", "skills", "FrontendCraft");
  const linkedSkill = join(root, "linked", "FrontendCraft");
  mkdirSync(join(root, "linked"), { recursive: true });
  symlinkSync(checkoutSkill, linkedSkill, dirSymlinkType);

  for (const target of [checkoutSkill, linkedSkill]) {
    const skipped = updateSkill(target, { remotes: [bare] });
    assert.equal(skipped.status, "skipped");
    assert.equal(skipped.reason, "git-checkout");
  }
});

test("CLI works both directly and through a symlinked skill directory, and handles offline, skip, and bad args", (context) => {
  const toolSource = readFileSync(updateScriptPath, "utf8");
  const { root, bare, initialSha } = makeUpstreamRepo(context, {
    FrontendCraft: {
      "SKILL.md": "---\nname: FrontendCraft\ndescription: v1\n---\n# CLI v1\n",
      "Tools/Update.mjs": toolSource,
    },
  });

  const installedSkill = installLocalSkill(join(root, "installed"), "FrontendCraft", {
    "SKILL.md": "---\nname: FrontendCraft\ndescription: v0\n---\n# CLI v0\n",
    "Tools/Update.mjs": toolSource,
  });

  // Invoke through a symlinked skill directory (matching ~/.claude/skills/FrontendCraft -> ~/.agents/skills/FrontendCraft).
  const symlinkedSkill = join(root, "claude-skills", "FrontendCraft");
  mkdirSync(join(root, "claude-skills"), { recursive: true });
  symlinkSync(installedSkill, symlinkedSkill, dirSymlinkType);
  const linkedTool = join(symlinkedSkill, "Tools", "Update.mjs");

  const updated = spawnSync(process.execPath, [linkedTool, "--remote", bare], { encoding: "utf8" });
  assert.equal(updated.status, 0, updated.stderr);
  assert.match(updated.stdout, new RegExp(`Updated FrontendCraft.*${initialSha.slice(0, 7)}`));
  assert.match(readFileSync(join(installedSkill, "SKILL.md"), "utf8"), /# CLI v1/);

  const upToDate = spawnSync(process.execPath, [linkedTool, "--remote", bare], { encoding: "utf8" });
  assert.equal(upToDate.status, 0, upToDate.stderr);
  assert.match(upToDate.stdout, /up to date/i);

  const offline = spawnSync(process.execPath, [linkedTool, "--remote", join(root, "nope.git")], {
    encoding: "utf8",
  });
  assert.equal(offline.status, 0, offline.stderr);
  assert.match(offline.stdout, /offline|skipped/i);

  const badArg = spawnSync(process.execPath, [linkedTool, "--bogus"], { encoding: "utf8" });
  assert.equal(badArg.status, 1);
  assert.match(badArg.stderr, /usage:/i);

  // Running the script directly inside this git checkout skips safely with exit 0.
  const inRepo = spawnSync(process.execPath, [updateScriptPath, "--remote", bare], { encoding: "utf8" });
  assert.equal(inRepo.status, 0, inRepo.stderr);
  assert.match(inRepo.stdout, /git checkout/i);
});
