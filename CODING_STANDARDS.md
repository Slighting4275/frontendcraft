# Coding Standards

Reviewer judgement calls for this repository. Deterministic rules (link/anchor integrity, frontmatter, empty directories, em-dash checks, symlinked CLI entrypoints, and security invariants) are enforced by `npm run check`.

- **Self-contained skill folder:** `skills/FrontendCraft/` must work when copied directly into a user's skill directory without the rest of this repository. Never import from `scripts/`, `tests/`, or repo-root files inside `skills/FrontendCraft/Tools/`.
- **Single source of truth:** Measurable build and audit criteria live once in `skills/FrontendCraft/Checklist.md`. Keep `SKILL.md` thin and push detailed domain guidance into `Workflows/` and `references/`.
- **Deep modules with thin CLI adapters:** Keep `Tools/Serve.ts`, `Tools/Measure.js`, `Tools/Update.mjs`, and `scripts/VerifyInstall.mjs` zero-dependency and importable behind small interfaces, with CLI wrappers handling only argument parsing, output formatting, and exit codes.
- **Cross-platform portability:** Keep tools, tests, and install instructions working on both Linux and Windows under Node.js (and Bun where noted), with no private project names, domains, or machine-specific paths in release files.
