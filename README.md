# FrontendCraft

FrontendCraft is a single portable skill that helps coding agents design, build, and audit web interfaces with integrated Google SEO, generative engine optimization (GEO), and answer engine optimization (AEO) for public pages.

| Skill | Use it for |
| --- | --- |
| [FrontendCraft](skills/FrontendCraft/SKILL.md) | Web design, HTML, CSS, client-side JavaScript, browser compatibility, desktop and mobile visual QA, and Google SEO, GEO, and AEO for public pages |

## What FrontendCraft integrates

FrontendCraft unifies four complementary skill workflows behind one invocation (see [CHANGELOG.md](CHANGELOG.md) for full integration history and release notes):

1. **Subject-grounded visual design (`frontend-design`):** Distinctive typography, color palettes, composition, and pacing tailored to the subject instead of generic templates.
2. **Structured build and visual audit (`gemini-frontend-design`):** A single measurable [Checklist.md](skills/FrontendCraft/Checklist.md), desktop (`1440x900`) and mobile (`390x844`) rendered verification, accessibility floors, and workspace/app interaction states.
3. **Modern Web Guidance (Google Chrome):** Live CLI lookup (`npx modern-web-guidance@latest`), Baseline browser compatibility and fallback guidance, `legacy-scan` modernization, and a bundled 214-guide offline archive ([ModernWebGuidance.zip](skills/FrontendCraft/ModernWebGuidance.zip)).
4. **Google SEO, GEO, and AEO for public pages:** Crawlable HTML and `<a href>` links, JS rendering parity, canonicals, redirects, sitemaps, Core Web Vitals (`LCP <= 2.5s`, `INP <= 200ms`, `CLS <= 0.1`), AI Overviews and AI Mode readiness, eligible structured data, live official Google doc rechecks, page-type patterns (service/location, articles/docs, ecommerce filters and pagination, directories, interactive maps), and authorized Search Console reporting in `skills/FrontendCraft/references/`.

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
| Codex / Antigravity | `~/.agents/skills` on Linux or `%USERPROFILE%\.agents\skills` on Windows |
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

The verifier checks the installed file inventory, required `SKILL.md` frontmatter, empty directories, workflow and reference links, GFM heading anchors, and the offline guide archive against this checkout. If an older or customized copy reports differences, review them before updating it.

Without Node.js, compare the installed `FrontendCraft` folder with `skills/FrontendCraft`. Open `SKILL.md` and check that the named workflows and references resolve, and confirm `ModernWebGuidance.zip` contains the guides and upstream license.

Start a new agent session. Confirm the agent lists `FrontendCraft`, then ask it to use the skill for your task.

## Use with an agent that reads files directly

Open the cloned or extracted repository as the agent’s workspace and give the agent this prompt:

> Use `skills/FrontendCraft/SKILL.md` for this web task. Read the relevant workflow and supporting files from the same skill directory.

If your agent only accepts attachments, provide the entire `skills/FrontendCraft` folder or a ZIP containing it so the agent can read the referenced workflows, references, and tools.

## Tooling and tests

- **Modern Web Guidance (live & offline):** Use Node.js and npm (`npx` on Linux, `npx.cmd` on Windows) for live feature lookup and `legacy-scan`, or inspect the bundled 214-guide archive [ModernWebGuidance.zip](skills/FrontendCraft/ModernWebGuidance.zip) offline.
- **Static preview server (`Tools/Serve.ts`):** Runs with either Bun or Node.js (`bun` or `node skills/FrontendCraft/Tools/Serve.ts <folder> [port]`) and generates mobile viewport frames via `--frame-url`.
- **Browser measurement script (`Tools/Measure.js`):** Runs in the page’s browser context, automatically unwrapping `#frontendcraft-preview` on framed mobile previews, and reports typography, contrast, layout, motion, accessibility, copy, and rendered Search/GEO/AEO evidence in one call.
- **Automatic skill updates (`Tools/Update.mjs`):** Uses Node.js and Git to check GitHub (falling back to GitLab) at the start of a FrontendCraft run. It updates installed copies cleanly with backup/rollback, skips `frontendcraft` source checkouts, fails open when offline, and can be disabled with `FRONTENDCRAFT_NO_AUTO_UPDATE=1` or a note in `PREFERENCES.md`.
- **Test suites:** Run `node --test tests/Serve.test.mjs tests/Update.test.mjs tests/VerifyInstall.test.mjs` (and `node --test tests/Audit.browser.mjs` when Playwright and Chromium are available).
- **Optional local integrations:** Claude PAI `PREFERENCES.md` and voice notifications are optional.

## Changelog and license

- See [CHANGELOG.md](CHANGELOG.md) for the full integration and release history.
- FrontendCraft includes its Apache-2.0 license and source attribution in [skills/FrontendCraft/LICENSE.txt](skills/FrontendCraft/LICENSE.txt). The offline archive includes the upstream Modern Web Guidance license.
