# FrontendCraft

FrontendCraft helps coding agents design, build, and audit web interfaces, with integrated Google SEO, generative engine optimization (GEO), and answer engine optimization (AEO) for public pages. It includes Modern Web Guidance for browser APIs, compatibility, fallbacks, and legacy-pattern scans.

| Skill | Use it for |
| --- | --- |
| [FrontendCraft](skills/FrontendCraft/SKILL.md) | Web design, HTML, CSS, client-side JavaScript, browser compatibility, desktop and mobile audits, and Google SEO, GEO, and AEO for public pages |

## Install

### Ask your agent to install the skill

Paste the prompt for your agent into its chat or interactive session. The agent downloads the files, installs the folder, and checks the result. Keep the repository’s directory structure so FrontendCraft can find its workflows, references, and supporting tools.

#### Codex

```text
Use $skill-installer to install skills/FrontendCraft from
Slighting4275/frontendcraft on GitHub, branch main, for my user account.
Check whether it is already installed and keep an existing copy. Follow
"Verify an installation" in the repository README. Use a temporary source
checkout if the installer leaves no checkout to verify from. Report the
install path and tell me how to load it in a new Codex session.
```

If your Codex session lacks `$skill-installer` or cannot reach GitHub, use the Claude Code prompt below and replace “Claude Code” with “Codex.”

#### Claude Code

```text
Install FrontendCraft for my Claude Code user account. Fetch branch main from
https://gitlab.com/Slighting4275/frontendcraft, then copy the complete
skills/FrontendCraft directory into my Claude Code user skill directory. Skip
an existing copy. Follow "Verify an installation" in the repository README.
Report the install path and how to load the skill.
```

#### Antigravity (`agy`)

```text
Install FrontendCraft for my Antigravity user account. Fetch branch main from
https://gitlab.com/Slighting4275/frontendcraft. Determine which user skill
directory this Antigravity installation scans, then copy the complete
skills/FrontendCraft directory there. Skip an existing copy. Follow "Verify an
installation" in the repository README. Report the path and how to load the
skill in a new agy session.
```

After installation, start a new session and ask the agent whether it recognizes `FrontendCraft`. You can adapt the Claude Code prompt for another agent with user skill support by changing the product name.

## Manual installation

### Get the files

Clone either public repository over HTTPS. Run one of these commands.

```text
git clone https://github.com/Slighting4275/frontendcraft.git
git clone https://gitlab.com/Slighting4275/frontendcraft.git
```

Then open the `frontendcraft` directory. A ZIP downloaded from either repository works too. Extract it and open the extracted repository directory.

### Install in an agent that supports skills

Copy the whole `FrontendCraft` directory from `skills/` into your agent’s skill directory. The result should contain `FrontendCraft/SKILL.md` immediately under that directory, with its workflows, references, and tools alongside `SKILL.md`.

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
if [ -e "$skill_dir/FrontendCraft" ] || [ -L "$skill_dir/FrontendCraft" ]; then
  printf 'Already installed, skipped FrontendCraft\n'
else
  cp -R "skills/FrontendCraft" "$skill_dir/"
fi
```

#### Windows PowerShell

```powershell
$skillDir = Join-Path $HOME '.agents\skills'
New-Item -ItemType Directory -Path $skillDir -Force | Out-Null
$destination = Join-Path $skillDir 'FrontendCraft'
if (Test-Path -LiteralPath $destination) {
    Write-Output 'Already installed, skipped FrontendCraft'
} else {
    Copy-Item -LiteralPath 'skills\FrontendCraft' -Destination $skillDir -Recurse
}
```

### Verify an installation

From the cloned or extracted repository, run the verifier with the destination skill directory. The same command works on Linux and Windows with Node.js.

```text
node scripts/VerifyInstall.mjs "<skills-directory>"
```

The verifier checks the installed file inventory, frontmatter, workflow and reference links, and heading anchors against this checkout, and compares the offline guide archive. If an older or customized copy reports differences, review them before updating it.

Without Node.js, compare the installed `FrontendCraft` folder with `skills/FrontendCraft`. Open `SKILL.md` and check that the named workflows and references resolve, and confirm `ModernWebGuidance.zip` contains the guides and upstream license.

Start a new agent session. Confirm the agent lists `FrontendCraft`, then ask it to use the skill for your task.

## Use with an agent that reads files directly

Open the cloned or extracted repository as the agent’s workspace and give the agent this prompt:

> Use `skills/FrontendCraft/SKILL.md` for this web task. Read the relevant workflow and supporting files from the same skill directory.

If your agent only accepts attachments, provide the entire `skills/FrontendCraft` folder or a ZIP containing it so the agent can read the referenced workflows, references, and tools.

## Tooling

- For live Modern Web Guidance lookup and legacy scanning, use Node.js and npm. Run the workflow’s commands with `npx` on Linux or `npx.cmd` on Windows.
- For offline lookup, open or extract [ModernWebGuidance.zip](skills/FrontendCraft/ModernWebGuidance.zip) using your system’s ZIP tool. It contains 214 guides and their upstream license.
- For visual audits, use a browser and the project’s preview server. The bundled static preview helper runs with Bun or Node.js. The measurement script runs in the page’s browser context.
- For automatic updates, `skills/FrontendCraft/Tools/Update.mjs` uses Node.js and Git to pull newer releases from GitHub (with GitLab fallback). It skips git checkouts, fails open when offline, and can be disabled with `FRONTENDCRAFT_NO_AUTO_UPDATE=1` or a note in `PREFERENCES.md`.
- Claude PAI preferences and voice notifications are optional local integrations.

## License

FrontendCraft includes its Apache-2.0 license and source attribution in `skills/FrontendCraft/LICENSE.txt`. The offline archive includes the upstream Modern Web Guidance license.
