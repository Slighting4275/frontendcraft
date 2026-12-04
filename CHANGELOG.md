# Changelog

All notable changes to FrontendCraft are documented here.

## How Four Skills Were Integrated Into FrontendCraft

FrontendCraft unifies four distinct frontend capabilities into a single skill invocation so an agent handles visual design, modern web platform APIs, accessibility and rendered QA, and Google Search readiness without handing off across separate skills.

1. **`frontend-design` (Anthropic, Apache-2.0)**
   - Contributed the studio design lead perspective, subject-grounded visual direction, typography and color-spectrum principles, and explicit recognition of generic generated-UI defaults.
   - Integrated into `skills/FrontendCraft/SKILL.md` (`Principles`) and `Workflows/Build.md` (plan review against defaults).

2. **`gemini-frontend-design` (Google Gemini, `google-gemini/demolab`, commit `6a5e364`, Apache-2.0)**
   - Contributed structured layout craft, component hierarchy, motion discipline, and visual polish.
   - Merged with `frontend-design` into one `Build` and `Audit` process governed by a single measurable `Checklist.md`. Absolute bans were replaced with information-based structural rules, workspace/app state coverage and accessibility floors were added, and rendered desktop (`1440x900`) and mobile (`390x844`) verification was built around `Tools/Serve.ts` and `Tools/Measure.js`.

3. **Google Chrome `Modern Web Guidance` (Apache-2.0, v1.0.3, commit `9eb7c2884b645e85d6da1731fcaa96f5146f01a6`)**
   - Contributed up-to-date web-platform guidance for dialogs, popovers, container queries, anchor positioning, view transitions, forms, accessibility, Core Web Vitals, security, and broad legacy-pattern modernization.
   - Integrated as `Workflows/ModernWebGuidance.md` with live `npx modern-web-guidance@latest` search, retrieve, and `legacy-scan` steps, Baseline Widely Available and `Baseline YYYY` fallback rules, and a bundled 214-guide offline snapshot in `ModernWebGuidance.zip`.

4. **Google SEO, GEO, and AEO Workflow (replacing separate SEO skill handoffs)**
   - Replaced handoffs to standalone SEO skills with a project-agnostic, public-page search workflow verified against official Google Search Central and Search Console documentation (`2026-12-04`).
   - Core triggers, scope rules (marked `Not applicable` for private workspaces), and live official-doc recheck requirements live in `SKILL.md`, `Workflows/Build.md`, `Workflows/Audit.md`, and `Checklist.md` (including `LCP <= 2.5s`, `INP <= 200ms`, `CLS <= 0.1`).
   - Detailed rules live in three orthogonal `references/` modules:
     - `references/google-search-foundations.md`: official Google URLs to recheck (with offline fallback rules), crawlable HTML and `<a href>` links, JS rendering, indexing, canonicals, redirects, sitemaps, Core Web Vitals, `HTTP/HTML` vs. `Rendered browser` vs. `Search Console / Indexed state` scope separation, authorized Search Console and Generative AI performance report usage, and the 6-field search audit reporting format.
     - `references/geo-aeo-and-structured-data.md`: AI Overviews and AI Mode grounding and query fan-out guidance, direct answers, firsthand value, sourcing and attribution, helpful visible FAQs, mythbusting (`llms.txt` ignored by Google Search, no artificial chunking or AI-only markup), supported Search Gallery types, and retired rich results.
     - `references/page-type-search-patterns.md`: patterns by page type (service and location pages, articles and documentation, ecommerce product and category pages with filters and pagination, directories, and interactive maps with accessible HTML results and canonical vs. ephemeral URL discipline).
   - Rendered-browser search evidence (canonicals, robots meta, JSON-LD parsing and retired `@type` detection, crawlable links, JS-navigation buttons, above-fold lazy images, and visible canvases) was folded directly into `Tools/Measure.js` (`measureSearch()`).

---

## 2026-12-04

### Code-Review Hardening and Documentation
- Hardened CLI main-module detection (`isMain`) in `scripts/VerifyInstall.mjs` and `skills/FrontendCraft/Tools/Serve.ts` using `realpathSync` and Windows case-folding so symlinked installs and Windows drive-letter variations never silently no-op.
- Updated `tests/Serve.test.mjs`, `skills/FrontendCraft/Tools/Serve.ts` usage output, and `skills/FrontendCraft/Preview.md` to support and test both Node.js (`process.execPath`) and Bun.
- Deduplicated port validation (`parsePort`) and replaced the `-1` sentinel return with `number | null` in `Tools/Serve.ts`.
- Extracted an internal `measureSearch()` helper in `Tools/Measure.js` and aligned `retiredRichResultTypes` with actual retired schema.org `@type` values (`FAQPage`, `HowTo`, `Quiz`, `ClaimReview`, `SpecialAnnouncement`).
- Added quantitative Core Web Vitals targets (`LCP <= 2.5s`, `INP <= 200ms`, `CLS <= 0.1`) directly to `skills/FrontendCraft/Checklist.md` to preserve single-source-of-truth measurable rules.
- Extended `scripts/VerifyInstall.mjs` to detect empty directories in both source and installed skill folders.
- Pinned `Tools/Update.mjs` to upstream `skills/FrontendCraft` (supporting renamed/lowercase local folders) and continued fallback to GitLab if a primary remote lacks `skills/FrontendCraft`.
- Added this `CHANGELOG.md` and refreshed `README.md`.

### Single-Skill Focus and Automatic Updates
- Removed the unrelated `ChromeExtensions` companion skill from the repository and simplified `README.md`, `SKILL.md`, `Tools/Update.mjs`, and test suites around `FrontendCraft` alone.
- Added `skills/FrontendCraft/Tools/Update.mjs` and `tests/Update.test.mjs` for automatic remote updates on each `FrontendCraft` run (GitHub primary with GitLab fallback, fast `git ls-remote` SHA check, rollback-protected file sync, offline fail-open exit `0`, `FRONTENDCRAFT_NO_AUTO_UPDATE=1` and `PREFERENCES.md` opt-out, and `isSourceCheckout` protection that skips `frontendcraft` source checkouts while still updating installed copies inside unrelated dotfiles git repos).

### Architecture Deepening and Verification
- Deepened `Tools/Serve.ts` into a unified `node:http` and `node:fs/promises` preview-server module (`startPreviewServer`, `createPreviewHandler`, `buildFrameUrl`) running identically on Node.js and Bun with a single loopback target validator, expanded modern MIME table, and guarded request/Host handling, tested directly in `tests/Serve.test.mjs`.
- Deepened `Tools/Measure.js` to auto-unwrap `#frontendcraft-preview` on framed mobile previews (recording `coverage.framed`), unify quote-aware `fontFamily` parsing, consolidate DOM scans, and report rendered `search` evidence; refactored `tests/Audit.browser.mjs` onto a shared Chromium harness with isolated contexts covering visual, contrast, font, motion, layout, accessibility, and search metrics.
- Deepened `scripts/VerifyInstall.mjs` into an importable verification module (`discoverSkills`, `verifyInstallation`) with dynamic skill discovery, generic `.zip` comparison, inline-code stripping, GFM heading anchor validation, required `SKILL.md` `name` and `description` frontmatter checks, and fast synthetic fixture tests in `tests/VerifyInstall.test.mjs`.

### Integrated Google SEO, GEO, and AEO
- Integrated Google Search, AI Overviews/AI Mode (GEO/AEO), page-type search patterns, live official-doc rechecks, observation-scope separation, and authorized Search Console reporting directly into `FrontendCraft` (`SKILL.md`, `Checklist.md`, `Workflows/Build.md`, `Workflows/Audit.md`, and `references/`).

---

## 2026-12-02

- Improved FrontendCraft rendered audits (`Tools/Measure.js`, `Tools/Serve.ts`, `Preview.md`, `Checklist.md`, `Workflows/Audit.md`), added browser verification (`tests/Audit.browser.mjs`), and added portable installation verification (`scripts/VerifyInstall.mjs`, `tests/VerifyInstall.test.mjs`).
- Added portable installation instructions, public HTTPS clone URLs, and copy-paste in-agent installation prompts for Codex, Claude Code, and Antigravity (`agy`) in `README.md`.
- Initial public release combining `frontend-design`, `gemini-frontend-design`, and Google Chrome `Modern Web Guidance` into `skills/FrontendCraft`.
