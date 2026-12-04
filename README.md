# FrontendCraft

FrontendCraft helps coding agents design, build, and audit web interfaces, with integrated Google SEO, generative engine optimization (GEO), and answer engine optimization (AEO) for public pages. It includes Modern Web Guidance for browser APIs, compatibility, fallbacks, and legacy-pattern scans. ChromeExtensions is a companion skill for building Manifest V3 extensions and preparing Chrome Web Store submissions.

| Skill | Use it for |
| --- | --- |
| [FrontendCraft](skills/FrontendCraft/SKILL.md) | Web design, HTML, CSS, client-side JavaScript, browser compatibility, desktop and mobile audits, and Google SEO, GEO, and AEO for public pages |
| [ChromeExtensions](skills/ChromeExtensions/SKILL.md) | Chrome extension development, debugging, and publishing |

## Install

### Ask your agent to install the skills

Paste the prompt for your agent into its chat or interactive session. The agent downloads the files, installs the two folders, and checks the result. Keep the repository’s directory structure so each skill can find its workflows and supporting files.

#### Codex

```text
Use $skill-installer to install skills/FrontendCraft and skills/ChromeExtensions
from Slighting4275/frontendcraft on GitHub, branch main, for my user account.
Check which skills are already installed and install any missing ones. Keep
existing copies. Follow "Verify an installation" in the repository README.
Use a temporary source checkout if the installer leaves no checkout to verify from.
Report the install paths and tell me how to load them in a new Codex session.
```

If your Codex session lacks `$skill-installer` or cannot reach GitHub, use the Claude Code prompt below and replace “Claude Code” with “Codex.”

#### Claude Code

```text
Install FrontendCraft and ChromeExtensions for my Claude Code user account.
Fetch branch main from https://gitlab.com/Slighting4275/frontendcraft, then copy
the complete skills/FrontendCraft and skills/ChromeExtensions directories into
my Claude Code user skill directory. Skip existing copies. Follow "Verify an
installation" in the repository README. Report the install paths and how to
load the skills.
```

#### Antigravity (`agy`)

```text
Install FrontendCraft and ChromeExtensions for my Antigravity user account.
Fetch branch main from https://gitlab.com/Slighting4275/frontendcraft. Determine
which user skill directory this Antigravity installation scans, then copy the
complete skills/FrontendCraft and skills/ChromeExtensions directories there.
Skip existing copies. Follow "Verify an installation" in the repository README.
Report the paths and how to load the skills in a new agy session.
```

After installation, start a new session and ask the agent whether it recognizes `FrontendCraft` and `ChromeExtensions`. You can adapt the Claude Code prompt for another agent with user skill support by changing the product name.

## Manual installation

### Get the files

Clone either public repository over HTTPS. Run one of these commands.

```text
git clone https://github.com/Slighting4275/frontendcraft.git
git clone https://gitlab.com/Slighting4275/frontendcraft.git
```

Then open the `frontendcraft` directory. A ZIP downloaded from either repository works too. Extract it and open the extracted repository directory.

### Install in an agent that supports skills

Copy the whole `FrontendCraft` and `ChromeExtensions` directories from `skills/` into your agent’s skill directory. The result should contain `FrontendCraft/SKILL.md` and `ChromeExtensions/SKILL.md` immediately under that directory, with each skill’s workflows and supporting files alongside its `SKILL.md`.

| Agent | User skill directory examples |
| --- | --- |
| Codex | `~/.agents/skills` on Linux or `%USERPROFILE%\.agents\skills` on Windows |
| Claude Code | `~/.claude/skills` on Linux or `%USERPROFILE%\.claude\skills` on Windows |
| Other agents | The skill directory configured for that agent |

Run the commands for your shell from the repository root. Set the destination to your agent’s directory. Both examples skip an existing installation so you can review local customizations before updating it.

#### Linux

```sh
skill_dir="$HOME/.agents/skills"
mkdir -p "$skill_dir"
for skill_name in FrontendCraft ChromeExtensions; do
  if [ -e "$skill_dir/$skill_name" ] || [ -L "$skill_dir/$skill_name" ]; then
    printf 'Already installed, skipped %s\n' "$skill_name"
    continue
  fi
  cp -R "skills/$skill_name" "$skill_dir/"
done
```

#### Windows PowerShell

```powershell
$skillDir = Join-Path $HOME '.agents\skills'
New-Item -ItemType Directory -Path $skillDir -Force | Out-Null
foreach ($skillName in @('FrontendCraft', 'ChromeExtensions')) {
    $destination = Join-Path $skillDir $skillName
    if (Test-Path -LiteralPath $destination) {
        Write-Output "Already installed, skipped $skillName"
        continue
    }
    Copy-Item -LiteralPath (Join-Path 'skills' $skillName) -Destination $skillDir -Recurse
}
```

### Verify an installation

From the cloned or extracted repository, run the verifier with the destination skill directory. The same command works on Linux and Windows with Node.js.

```text
node scripts/VerifyInstall.mjs "<skills-directory>"
```

To verify only one skill, append `FrontendCraft` or `ChromeExtensions`. The verifier checks the installed file inventory and workflow references against this checkout and compares the offline guide archive. If an older or customized copy reports differences, review them before updating it.

Without Node.js, compare the installed folders with their counterparts in `skills/`. Open each installed `SKILL.md` and check that the named workflows and their references resolve. For FrontendCraft, open `ModernWebGuidance.zip` and check that it contains the guides and upstream license.

Start a new agent session. Confirm the agent lists the skills you installed, then ask it to use the one that fits your task.

## Use with an agent that reads files directly

Open the cloned or extracted repository as the agent’s workspace. Give the agent one of these prompts.

> Use `skills/FrontendCraft/SKILL.md` for this web task. Read the relevant workflow and its supporting files from the same skill directory.

> Use `skills/ChromeExtensions/SKILL.md` for this Chrome extension task. Read its relevant workflow and follow the references it names.

If your agent only accepts attachments, provide the entire relevant skill folder or a ZIP containing it, so the agent can read the referenced workflows and guides.

## Tooling

- For live Modern Web Guidance lookup and legacy scanning, use Node.js and npm. Run the workflow’s commands with `npx` on Linux or `npx.cmd` on Windows.
- For offline lookup, open or extract [ModernWebGuidance.zip](skills/FrontendCraft/ModernWebGuidance.zip) using your system’s ZIP tool. It contains 214 guides and their upstream license.
- For visual audits, use a browser and the project’s preview server. The bundled static preview helper runs with Bun or Node.js. The measurement script runs in the page’s browser context.
- For automatic updates, `skills/FrontendCraft/Tools/Update.mjs` uses Node.js and Git to pull newer releases from GitHub (with GitLab fallback), updating `FrontendCraft` and an installed sibling `ChromeExtensions` directory when present. It skips git checkouts, fails open when offline, and can be disabled with `FRONTENDCRAFT_NO_AUTO_UPDATE=1` or a note in `PREFERENCES.md`.
- Claude PAI preferences and voice notifications are optional local integrations.

## License

The two skills include their Apache-2.0 license and source attribution in their respective directories. The offline archive includes the upstream Modern Web Guidance license.
