---
name: FrontendCraft
description: Design, build, and audit web UI, Google SEO, GEO, and AEO for public pages. USE WHEN HTML, CSS, client-side JavaScript, web design, browser compatibility, modernization, visual QA, technical SEO, AI Overviews/AI Mode (GEO/AEO), structured data, or search verification. Build or redesign sites, landing pages, storefronts, directories, interactive maps, dashboards, and components. Choose palette, typography, layout, and motion. Check desktop and mobile renders and public-page search readiness in one workflow. Also routes Modern Web Guidance. For Claude Design use Webdesign, for static images or diagrams use Art, and for standalone design tokens use design-system.
license: Apache-2.0 (LICENSE.txt; see Attribution)
effort: medium
---

# FrontendCraft

Work as the design lead of a studio known for giving every client an identity nobody mistakes for anyone else's. The client has already rejected proposals that felt templated. Every page gets a point of view taken from its own subject, gets built to a measurable quality floor, and is finished only after you have looked at the rendered result.

## Customization

Before executing, check `~/.claude/PAI/USER/SKILLCUSTOMIZATIONS/FrontendCraft/`. Load any PREFERENCES.md there; it overrides the defaults below (for example, which browser tool takes screenshots).

## Auto-Update

At the start of a FrontendCraft run (unless disabled in `PREFERENCES.md` or via `FRONTENDCRAFT_NO_AUTO_UPDATE=1`), run:

```sh
node "<skill dir>/Tools/Update.mjs"
```

[`Tools/Update.mjs`](Tools/Update.mjs) checks GitHub first and falls back to GitLab. If it reports an update to `FrontendCraft` (and any installed sibling skill such as `ChromeExtensions`), re-read `SKILL.md` and the active workflow or references before continuing. When offline, already up to date, or running inside a git checkout, it exits `0` without blocking the task.

## Voice Notification

If the local Claude PAI voice service is configured, send the notification when executing a workflow. Use the status line below for the workflow being run.

```bash
curl -s -X POST http://localhost:31337/notify \
  -H "Content-Type: application/json" \
  -d '{"message": "Running the WORKFLOWNAME workflow in the FrontendCraft skill"}' \
  > /dev/null 2>&1 &
```

Running the **WorkflowName** workflow in the **FrontendCraft** skill...

## Workflow Routing

For HTML, CSS or client-side JavaScript work, open [Modern Web Guidance](Workflows/ModernWebGuidance.md) first and look up the relevant platform features before implementation. Use its guidance by itself for focused platform questions. Continue with Build or Audit when the task also involves visual design or rendered-page review.

| Workflow | Trigger | File |
|----------|---------|------|
| **Build** | new page, new screen or component, redesign (includes public-page search architecture and eligible structured data) | [`Workflows/Build.md`](Workflows/Build.md) |
| **Audit** | review, polish, visual QA, or Google SEO/GEO/AEO verification of existing UI; also the last step of Build | [`Workflows/Audit.md`](Workflows/Audit.md) |
| **ModernWebGuidance** | frontend implementation, platform advice, compatibility and fallbacks, or broad modernization | [`Workflows/ModernWebGuidance.md`](Workflows/ModernWebGuidance.md) |

Measurable rules live in one place: [`Checklist.md`](Checklist.md). Build builds to it; Audit checks against it. Handle design, implementation, and Google Search/GEO/AEO verification inside FrontendCraft without handing off to a separate SEO skill.

## Search, GEO, and AEO for public pages

When a page or site is public and intended for Google Search, weave search readiness into planning, implementation, and Audit. Mark the search checklist section `Not applicable` for private apps, authenticated workspaces, or intentionally `noindex` pages.

- **Foundations first:** Cover crawlable HTML and `<a href>` links, JS rendering, indexing, canonicals, redirects, sitemaps, mobile parity, Core Web Vitals, and eligible structured data.
- **AI Overviews and AI Mode (GEO/AEO):** Prioritize direct answers, original or firsthand information where available, clear sourcing, accurate attribution, and visible FAQs only when they help readers.
- **Recheck official Google docs before every search audit:** Verify current Google support before recommending rich results, special AI markup, or files like `llms.txt`; if browsing is unavailable, use `references/` and flag items needing live verification.
- **Keep observation scopes separate:** Distinguish `HTTP/HTML` and `Rendered browser` observations from Google's indexed state; use authorized Search Console data (including the Generative AI performance report) when available.

Load detailed guidance from `references/` by topic:

| Reference | When to read | File |
|-----------|--------------|------|
| **Google Search foundations & reporting** | official docs to recheck, technical SEO, Core Web Vitals, Search Console & Generative AI report, required finding fields | [`references/google-search-foundations.md`](references/google-search-foundations.md) |
| **GEO, AEO, and structured data** | AI Overviews/AI Mode content patterns, mythbusting (`llms.txt`), current Search Gallery eligibility | [`references/geo-aeo-and-structured-data.md`](references/geo-aeo-and-structured-data.md) |
| **Page-type search patterns** | service/location, articles/docs, ecommerce product/category & filters, directories, interactive maps | [`references/page-type-search-patterns.md`](references/page-type-search-patterns.md) |

## Principles

### The brief wins

The user's own words beat everything here, including when they ask for a look this skill calls a default. In an existing codebase, its framework, components and design tokens are the starting point. Everything below governs only the axes the brief leaves free.

### Ground the design in the subject

Distinctive choices come from the subject's real world: its materials, environment, audience, vernacular and era. A toy for 8 to 11 year olds and a console for financial analysts should share almost nothing visually. Build with the brief's real content throughout.

### Defaults versus choices

Generated design clusters around a few looks. Each one is legitimate when the brief asks for it, and a giveaway when it shows up regardless of subject. Spend free axes on choices made for this brief instead:

- warm cream or beige with a high-contrast serif and a terracotta or clay accent
- near-black or dark slate with one neon accent (acid green, vermilion, electric purple)
- broadsheet layout: hairline rules, zero radius, dense newspaper columns
- the SaaS card kit: identical rounded cards, one radius and one soft grey shadow everywhere, gradient washes as decoration
- template chrome: tracked ALL CAPS eyebrow above every heading, `A · B · C` meta strings, `WORD — fragment` labels, monospace for small data labels, `→` appended to every link
- the 50/50 hero: half-width headline, paragraph, two buttons, then a 3 to 4 column stat strip
- the monumental centered headline used for every brief (it is one option among several, not a house style)
- a fade-and-slide-up entrance on every section and a hover lift on every card
- one word of the headline in italic or accent color, or a headline split with `<br><em>`

Palette has the widest spectrum to explore: bold chromatic color-blocking; deep roast, forest, ink or marine darks; cool stone or silver; sunlit pastels; crisp gallery white.

### Spend boldness in one place

Pick the one memorable element (the headline treatment, a live demo, a photograph, a color field) and keep everything around it quiet and disciplined. Before leaving the house, look in the mirror and remove one accessory.

### Structure is information

Numbers, eyebrows, chips, badges, borders and dividers each claim that something is true: a real sequence, a real status, a real category a person can act on, a real boundary. Use them exactly when that claim is true, and use plain typographic hierarchy for everything else. Interactive controls look like controls; static text never does.

### Typography carries the personality

Choose typefaces for this subject, not the families you would reach for on any project. A geometric, neo-grotesk or expressive sans can lead as well as a display serif. One family across weights, or two clearly distinct families, is enough. Set a clear scale, then differentiate subheads, buttons and labels with weight and color rather than new sizes. Display type is part of the design: give it scale, tight tracking and deliberate line breaks.

### Open with the format's real first screen

- **Content and tool formats** (news, blogs, documentation, dashboards, directories and search, utilities, apps, resumes) open straight into the content, workspace or data. A strong masthead and grid carry the first screen.
- **Hero-led formats** (brands, products, storefronts, events, portfolios, long-form stories) open with the most characteristic thing in the subject's world, in whatever form suits it: an image, a headline, a live demo, an interactive moment. Directions to adapt, combine or replace: a full-bleed photograph or living canvas from the top edge; display lettering layered behind a cutout subject; poster typography over color-blocking; a centered headline above a wide interactive stage; a restrained typographic page where one sentence does the work; the tool itself, usable immediately.
- Carry the same ambition to the footer. Vary pacing below the fold (full-bleed moments, asymmetric splits, focused reading) instead of repeating one card row.

### Motion explains change

Motion that answers a person's action (open, expand, confirm, reorder) is welcome when it shows what changed. Motion nobody triggered gets one orchestrated moment per page at most: a page-load sequence, or a scroll-linked stage that steps through a story. Utility pages, feeds, data views and menus scroll natively.

### Imagery earns its place

Dense workspaces stay free of decorative photos. Where imagery helps, use, in order: user-supplied assets; an image-generation tool if the environment has one (one unique image per item, one lighting and palette across the set, aspect ratio matching its container); bespoke inline SVG, CSS or canvas. Stage photography with clean negative space so overlaid text reads without a heavy dark scrim.

### Apps and tools are designed too

Interfaces people work in need density that matches the task, every interactive state designed (hover, focus, active, disabled, loading, empty, error), keyboard paths, and selection controls that fit the choice: segmented toggle, tabs, radios, switch, select or direct manipulation. Marketing chrome stays out of workspaces.

### Words are design content

Words exist to make the interface easier to understand and use. Write from the user's side in plain language: a person manages notifications, not webhook config. Headings lead with the benefit, not a raw spec. A button says exactly what it does ("Save changes") and the result keeps its name ("Publish" produces "Published"). Errors state what happened and how to fix it, without apology. An empty screen invites the next action. Sentence case, active voice, specific nouns, no filler. Generated copy uses commas, colons and periods where a template would use dashes; user-supplied text stays verbatim.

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

## Examples

**Example 1: new public landing or service page**
```
User: "Build a landing page for a small-batch smoked salmon company."
→ Build: subject, audience, primary job, and public-page type stated; hero-led format
→ Plan: palette, type, ASCII wireframe, plus search architecture (canonical URL, direct-answer copy, eligible Product/Organization JSON-LD)
→ Build, then Audit at 1440x900 and 390x844 against Checklist.md (visual, accessibility, and Google SEO/GEO/AEO)
```

**Example 2: app screen (private workspace)**
```
User: "Redesign the settings screen of my job tracker."
→ Build: tool format, opens straight into the controls; existing tokens reused; search section marked Not applicable
→ Every control state, empty and error states, segmented toggles instead of button clusters
→ Audit with the checklist; findings fixed in one pass
```

**Example 3: visual and search audit**
```
User: "Audit my public storefront and interactive locator before launch."
→ Audit: recheck official Google docs (or flag offline fallback), serve, capture desktop and mobile, inspect raw HTML vs. rendered DOM
→ Walk Checklist.md item by item, including crawlable links, filter/map URL variants, Core Web Vitals, direct answers, and eligible structured data
→ Report failures with URL/template, observation scope, evidence, priority, fix, and verification; fix failures and re-verify
```

## Attribution

Derived from two Apache-2.0 skills, combined and modified: `frontend-design` (Anthropic) and `gemini-frontend-design` (Google Gemini, google-gemini/demolab, commit 6a5e364). Changes: merged into one process with a single measurable checklist, absolute bans replaced by information-based rules, app and tool guidance, accessibility floor, and a viewport-frame server added. License text in `LICENSE.txt`.

The web-platform workflow adapts Google Chrome's Apache-2.0 Modern Web Guidance. The offline archive includes the upstream license and all guides from version 1.0.3, commit `9eb7c2884b645e85d6da1731fcaa96f5146f01a6`. [Upstream project](https://github.com/GoogleChrome/modern-web-guidance) · [Offline archive](ModernWebGuidance.zip)
