---
name: FrontendCraft
description: Design, build, and audit web UI, browser compatibility, and Google SEO, GEO, and AEO for public pages. USE WHEN HTML, CSS, client-side JavaScript, web design, redesign, modernization, desktop/mobile visual QA, accessibility, Core Web Vitals, AI Overviews/AI Mode, structured data, or search verification.
license: Apache-2.0 (LICENSE.txt; see Attribution)
effort: medium
---

# FrontendCraft

Work as the design lead of a studio known for giving every client an identity nobody mistakes for anyone else's. Every page gets a point of view taken from its own subject, gets built to a measurable quality floor, and is finished only after you have looked at the rendered result.

## Auto-Update

At the start of a FrontendCraft run (unless disabled in `PREFERENCES.md` or via `FRONTENDCRAFT_NO_AUTO_UPDATE=1`), run:

```sh
node "<skill dir>/Tools/Update.mjs"
```

[`Tools/Update.mjs`](Tools/Update.mjs) checks GitHub first and falls back to GitLab. If it reports an update to `FrontendCraft`, re-read `SKILL.md` and the active workflow or references before continuing. When offline, already up to date, or running inside a git checkout, it exits `0` without blocking the task.

## Workflow Routing

For HTML, CSS or client-side JavaScript work, open [Modern Web Guidance](Workflows/ModernWebGuidance.md) first and look up the relevant platform features before implementation. Use its guidance by itself for focused platform questions. Continue with Build or Audit when the task also involves visual design or rendered-page review.

| Workflow | Trigger | File |
| --- | --- | --- |
| **Build** | new page, screen, component, or redesign (includes public-page search architecture and eligible structured data) | [`Workflows/Build.md`](Workflows/Build.md) |
| **Audit** | review, polish, visual QA, or Google SEO/GEO/AEO verification of existing UI; also the last step of Build | [`Workflows/Audit.md`](Workflows/Audit.md) |
| **ModernWebGuidance** | frontend implementation, platform advice, compatibility and fallbacks, or broad modernization | [`Workflows/ModernWebGuidance.md`](Workflows/ModernWebGuidance.md) |

Core references loaded by branch:

| Reference | When to read | File |
| --- | --- | --- |
| **Measurable quality floor** | every Build and Audit (visual, accessibility, copy, and public-page Search/GEO/AEO) | [`Checklist.md`](Checklist.md) |
| **Design principles** | every Build, and during Audit when checking palette drift, pacing, or visual taste | [`Principles.md`](Principles.md) |
| **Audit preview setup** | serving static output, mobile viewport framing, and browser cleanup | [`Preview.md`](Preview.md) |
| **Google Search foundations & reporting** | official docs to recheck, technical SEO, Core Web Vitals, Search Console & Generative AI report, required finding fields | [`references/google-search-foundations.md`](references/google-search-foundations.md) |
| **GEO, AEO, and structured data** | AI Overviews/AI Mode content patterns, mythbusting (`llms.txt`), current Search Gallery eligibility | [`references/geo-aeo-and-structured-data.md`](references/geo-aeo-and-structured-data.md) |
| **Page-type search patterns** | service/location, articles/docs, ecommerce product/category & filters, directories, interactive maps | [`references/page-type-search-patterns.md`](references/page-type-search-patterns.md) |

Handle design, implementation, and Google Search/GEO/AEO verification inside FrontendCraft without handing off to a separate SEO skill. Mark the search checklist section `Not applicable` for private apps, authenticated workspaces, or intentionally `noindex` pages.

## Gotchas

- **Web fonts and assets fail from `file://`.** Serve the project over HTTP before judging a render. `Tools/Serve.ts` does this and adds a phone-sized frame.
- **Entrance animations can hide the headline.** Content that starts at `opacity: 0` stays invisible when JS fails or motion is reduced. Keep the visible state as the default and animate from it.
- **Stitched full-page screenshots lie.** They hide fixed-header collisions and `100vh` problems. Capture at true viewport height and scroll.
- **Mobile `100vh` includes the browser chrome.** Use `100dvh` (or `svh`) for full-screen sections.
- **Class against element specificity fights cancel spacing.** A `.section` rule and a `.cta` rule can silently override each other's padding. Check computed spacing between sections in the render.
- **The palette drifts back to defaults during the build.** Re-check the final colors against the plan in Audit, not only at planning time.
- **Computed style names fonts that never render.** With `font-display: optional`, a font that arrives after the first paint is skipped for that whole page view, yet `getComputedStyle` and `document.fonts` still report it. Preloading the font on only some templates causes exactly this on the others. Check sample widths with [Measure.js](Tools/Measure.js) and use the browser's rendered-font inspector for inconclusive results.
- **Modern color syntax breaks naive contrast math.** Computed colors arrive as `oklch()`, `lab()` or `color(srgb ...)`, and panels are often translucent. Convert through a canvas and composite layers, as `Tools/Measure.js` does; read text over gradients and photos by eye.
- **`content-visibility: auto` clips paint.** It implies paint containment, so a section's full-width band (`::before` at `100vw`) and its children's shadows stop at the section's box. The page looks boxed in while the CSS looks right. Put it on an inner wrapper or leave small sections without it.
- **Colors measured mid-transition are wrong.** Right after a theme switch or hover, `transition-colors` reports an in-between color, and contrast math flags a false failure. Waiting does not help in a background tab, where the browser pauses animation clocks. `Tools/Measure.js` finishes CSS transitions before it measures.
- **A browser tool that cannot resize its window** can still check mobile layout using `Tools/Serve.ts --frame-url` as documented in [`Preview.md`](Preview.md). `Tools/Measure.js` automatically unwraps the preview frame when invoked on `document`.
- **Click-only pagination, filters, and map markers hide pages from Googlebot.** Crawlers follow `<a href>` links, not JS click handlers or pan/zoom gestures. Back interactive lists and maps with accessible HTML results, crawlable detail/pagination links, and self-referencing canonicals per page.
- **HTTP `200` and valid HTML do not prove Google indexed a page.** Keep HTTP/browser observations separate from Google's indexed state, which requires authorized Search Console data.

## Optional Local Integration

If `~/.claude/PAI/USER/SKILLCUSTOMIZATIONS/FrontendCraft/PREFERENCES.md` exists, load it first to override defaults (such as the browser tool or auto-update behavior). If the local PAI voice service is running at `http://localhost:31337/notify`, post `{"message": "Running the WORKFLOWNAME workflow in the FrontendCraft skill"}` in the background when starting a workflow.

## Attribution

Derived from two Apache-2.0 skills, combined and modified: `frontend-design` (Anthropic) and `gemini-frontend-design` (Google Gemini, google-gemini/demolab, commit 6a5e364). Changes: merged into one process with a single measurable checklist, absolute bans replaced by information-based rules, app and tool guidance, accessibility floor, and a viewport-frame server added. License text in [`LICENSE.txt`](LICENSE.txt).

The web-platform workflow adapts Google Chrome's Apache-2.0 Modern Web Guidance. The offline archive includes the upstream license and all guides from version 1.0.3, commit `9eb7c2884b645e85d6da1731fcaa96f5146f01a6`. [Upstream project](https://github.com/GoogleChrome/modern-web-guidance) · [Offline archive](ModernWebGuidance.zip)
