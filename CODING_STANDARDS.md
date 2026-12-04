# Coding Standards

Reviewer judgement calls for this repository. Deterministic checks (skill file inventory, frontmatter, empty directories, skill and repo-root link/anchor integrity, zero-dependency import boundaries, standalone tool execution without warnings, symlinked CLI entrypoints, em-dash checks, and `Measure.js` retired-schema parity) are enforced by `npm run check`.

- **Single source of truth:** Measurable build and audit criteria live once in `skills/FrontendCraft/Checklist.md`. Keep `SKILL.md` thin as a router and push branch-specific guidance into `Principles.md`, `Workflows/`, and `references/`.
- **Deep modules with thin CLI adapters:** Keep `Tools/Serve.ts`, `Tools/Measure.js`, `Tools/Update.mjs`, and `scripts/VerifyInstall.mjs` importable behind small interfaces, with CLI wrappers handling only argument parsing, output formatting, and exit codes.
- **Cross-platform and public-release cleanliness:** Keep tools, tests, and install instructions portable across Linux and Windows (Node.js, and Bun where noted), with no private project names, domains, or machine-specific paths in release files.
