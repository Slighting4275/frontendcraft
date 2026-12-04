#!/usr/bin/env node
import { spawnSync } from "node:child_process";
import {
  cpSync,
  existsSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  realpathSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const DEFAULT_REMOTES = [
  "https://github.com/Slighting4275/frontendcraft.git",
  "https://gitlab.com/Slighting4275/frontendcraft.git",
];
export const DEFAULT_BRANCH = "main";
export const VERSION_FILE = ".frontendcraft-version.json";
const COMPANION_SKILLS = ["ChromeExtensions"];

function runGit(args, timeoutMs, env) {
  return spawnSync("git", args, {
    encoding: "utf8",
    timeout: timeoutMs,
    env: { ...env, GIT_TERMINAL_PROMPT: "0" },
  });
}

function isDisabled(env) {
  const flag = String(env?.FRONTENDCRAFT_NO_AUTO_UPDATE ?? "").trim().toLowerCase();
  return flag === "1" || flag === "true" || flag === "yes";
}

function isSkillDir(dirPath) {
  return (
    Boolean(statSync(dirPath, { throwIfNoEntry: false })?.isDirectory()) &&
    existsSync(join(dirPath, "SKILL.md"))
  );
}

function isInsideGitCheckout(dirPath) {
  let current;
  try {
    current = realpathSync(dirPath);
  } catch {
    current = resolve(dirPath);
  }
  while (true) {
    if (existsSync(join(current, ".git"))) return true;
    const parent = dirname(current);
    if (parent === current) return false;
    current = parent;
  }
}

function readLocalCommit(skillDir) {
  const versionPath = join(skillDir, VERSION_FILE);
  if (!existsSync(versionPath)) return null;
  try {
    const parsed = JSON.parse(readFileSync(versionPath, "utf8"));
    return typeof parsed.commit === "string" ? parsed.commit : null;
  } catch {
    return null;
  }
}

function writeVersionFile(skillDir, commit, branch, remote) {
  writeFileSync(
    join(skillDir, VERSION_FILE),
    JSON.stringify({ commit, branch, remote, updatedAt: new Date().toISOString() }, null, 2) + "\n",
  );
}

function mirrorWithRollback(sourceDir, targetDir) {
  const backup = mkdtempSync(join(tmpdir(), "frontendcraft-backup-"));
  const existingEntries = readdirSync(targetDir).filter((entry) => entry !== VERSION_FILE);
  try {
    for (const entry of existingEntries) {
      cpSync(join(targetDir, entry), join(backup, entry), { recursive: true });
    }
    const sourceEntries = new Set(readdirSync(sourceDir));
    for (const entry of existingEntries) {
      if (!sourceEntries.has(entry)) {
        rmSync(join(targetDir, entry), { recursive: true, force: true });
      }
    }
    for (const entry of sourceEntries) {
      const dst = join(targetDir, entry);
      rmSync(dst, { recursive: true, force: true });
      cpSync(join(sourceDir, entry), dst, { recursive: true });
    }
  } catch (error) {
    for (const entry of readdirSync(targetDir)) {
      if (entry === VERSION_FILE) continue;
      rmSync(join(targetDir, entry), { recursive: true, force: true });
    }
    for (const entry of existingEntries) {
      cpSync(join(backup, entry), join(targetDir, entry), { recursive: true });
    }
    throw error;
  } finally {
    rmSync(backup, { recursive: true, force: true });
  }
}

function findInstalledCompanions(targetDir, primaryName) {
  const skillsParentDir = dirname(targetDir);
  const companions = [];
  for (const name of COMPANION_SKILLS) {
    if (name === primaryName) continue;
    const dir = join(skillsParentDir, name);
    if (isSkillDir(dir) && !isInsideGitCheckout(dir)) {
      companions.push({ name, dir });
    }
  }
  return companions;
}

export function updateSkill(skillDir, options = {}) {
  const env = options.env ?? process.env;
  if (isDisabled(env)) {
    return { status: "skipped", reason: "disabled" };
  }

  const targetDir = resolve(skillDir);
  if (isInsideGitCheckout(targetDir)) {
    return { status: "skipped", reason: "git-checkout" };
  }

  const primaryName = basename(targetDir);
  const remotes = options.remotes ?? DEFAULT_REMOTES;
  const branch = options.branch ?? DEFAULT_BRANCH;
  const timeoutMs = options.timeoutMs ?? 8000;

  const companions = findInstalledCompanions(targetDir, primaryName);
  const primaryCommit = readLocalCommit(targetDir);
  let lastReason = "unreachable";

  for (const remote of remotes) {
    const ls = runGit(["ls-remote", remote, `refs/heads/${branch}`], timeoutMs, env);
    if (ls.status !== 0 || ls.error) continue;
    const remoteCommit = ls.stdout.trim().split(/\s+/)[0];
    if (!remoteCommit || !/^[0-9a-f]{40}$/i.test(remoteCommit)) continue;

    const staleTargets = [];
    if (primaryCommit !== remoteCommit) {
      staleTargets.push({ name: primaryName, dir: targetDir });
    }
    for (const companion of companions) {
      if (readLocalCommit(companion.dir) !== remoteCommit) {
        staleTargets.push(companion);
      }
    }
    if (staleTargets.length === 0) {
      return { status: "up-to-date", commit: remoteCommit, remote };
    }

    const stage = mkdtempSync(join(tmpdir(), "frontendcraft-update-"));
    try {
      const clone = runGit(
        ["clone", "--depth", "1", "--branch", branch, remote, stage],
        Math.max(timeoutMs, 15000),
        env,
      );
      if (clone.status !== 0 || clone.error) {
        lastReason = "clone-failed";
        continue;
      }

      const fetchedSkillsRoot = join(stage, "skills");
      const fetchedPrimary = join(fetchedSkillsRoot, primaryName);
      if (!isSkillDir(fetchedPrimary)) {
        return { status: "error", reason: "missing-upstream-skill", remote };
      }

      const updatedSkills = [];
      for (const target of staleTargets) {
        const upstreamDir = join(fetchedSkillsRoot, target.name);
        if (!isSkillDir(upstreamDir)) continue;
        mirrorWithRollback(upstreamDir, target.dir);
        writeVersionFile(target.dir, remoteCommit, branch, remote);
        updatedSkills.push(target.name);
      }

      return {
        status: "updated",
        fromCommit: primaryCommit,
        toCommit: remoteCommit,
        remote,
        updatedSkills,
      };
    } finally {
      rmSync(stage, { recursive: true, force: true });
    }
  }

  return { status: "offline", reason: lastReason };
}

function parseCliArgs(argv) {
  const remotes = [];
  let branch = DEFAULT_BRANCH;
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--help" || arg === "-h") {
      return { help: true };
    }
    if (arg === "--remote" && argv[i + 1]) {
      remotes.push(argv[++i]);
      continue;
    }
    if (arg === "--branch" && argv[i + 1]) {
      branch = argv[++i];
      continue;
    }
    return { error: `Unknown or incomplete argument: ${arg}` };
  }
  return { remotes: remotes.length ? remotes : DEFAULT_REMOTES, branch };
}

function runCli(argv) {
  const parsed = parseCliArgs(argv);
  if (parsed.help) {
    console.log("usage: node Update.mjs [--remote <git-url>] [--branch <name>]");
    return 0;
  }
  if (parsed.error) {
    console.error(parsed.error);
    console.error("usage: node Update.mjs [--remote <git-url>] [--branch <name>]");
    return 1;
  }

  const skillDir = dirname(dirname(fileURLToPath(import.meta.url)));
  const result = updateSkill(skillDir, { remotes: parsed.remotes, branch: parsed.branch });

  if (result.status === "updated") {
    const from = result.fromCommit ? `${result.fromCommit.slice(0, 7)} -> ` : "";
    console.log(
      `Updated ${result.updatedSkills.join(", ")} (${from}${result.toCommit.slice(0, 7)}) from ${result.remote}`,
    );
  } else if (result.status === "up-to-date") {
    console.log(`${basename(skillDir)} is up to date (${result.commit.slice(0, 7)})`);
  } else if (result.status === "skipped") {
    const why =
      result.reason === "git-checkout"
        ? "running inside a git checkout"
        : "disabled via FRONTENDCRAFT_NO_AUTO_UPDATE";
    console.log(`Auto-update skipped (${why})`);
  } else if (result.status === "offline") {
    console.log(`Auto-update skipped (offline: ${result.reason})`);
  } else {
    console.log(`Auto-update skipped (${result.reason})`);
  }
  return 0;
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
