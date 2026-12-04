# FrontendCraft Repository Guide

- **Canonical skill source:** `skills/FrontendCraft/` (standalone folder with its own `package.json`; installed copies update via `Tools/Update.mjs`).
- **Executable modules:** [`Serve.ts`](skills/FrontendCraft/Tools/Serve.ts) (preview server + mobile frame), [`Measure.js`](skills/FrontendCraft/Tools/Measure.js) (browser audit metrics), [`Update.mjs`](skills/FrontendCraft/Tools/Update.mjs) (GitHub/GitLab self-updater), and [`VerifyInstall.mjs`](scripts/VerifyInstall.mjs) (install/link verifier).
- **Verification gates:** `npm run check` (unit, hygiene, import-boundary, link, and install checks) and `npm run test:browser` (live Chromium tests for `Measure.js` and `Serve.ts`; set `FRONTENDCRAFT_PLAYWRIGHT_MODULE` if Playwright is outside default resolution).
- **Review standards:** Read [`CODING_STANDARDS.md`](CODING_STANDARDS.md) during code review.
- **Publishing & CI verification:** Push `main` to both `origin` (GitHub) and `gitlab` (GitLab), then verify parity (`git ls-remote origin main && git ls-remote gitlab main`) and CI (`curl -s https://api.github.com/repos/Slighting4275/frontendcraft/actions/runs?per_page=2`).
- **Release history:** Record major skill or workflow changes in [`CHANGELOG.md`](CHANGELOG.md).
