# FrontendCraft Repository Guide

- **Canonical skill source:** `skills/FrontendCraft/` (installed user copies update via `Tools/Update.mjs`).
- **Verification command:** `npm run check` (runs all unit/integration/hygiene tests and `scripts/VerifyInstall.mjs skills`).
- **Browser tests:** `npm run test:browser` (requires Playwright + Chromium; set `FRONTENDCRAFT_PLAYWRIGHT_MODULE` if Playwright is installed outside default resolution).
- **Review standards:** Read [`CODING_STANDARDS.md`](CODING_STANDARDS.md) during code review.
- **Publishing remotes:** `origin` (GitHub) and `gitlab` (GitLab) both track `main`.
- **Release history:** Record major skill or workflow changes in [`CHANGELOG.md`](CHANGELOG.md).
