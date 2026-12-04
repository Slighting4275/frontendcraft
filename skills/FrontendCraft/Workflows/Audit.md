# Audit

Check rendered pages against [Checklist.md](../Checklist.md) (using [Principles.md](../Principles.md) for visual taste, pacing, and palette drift), covering visual quality, accessibility, and (for public pages intended for Google Search) technical SEO, GEO, and AEO. Carry the requested scope through the audit. In report-only mode, collect evidence and describe fixes. When the task includes fixes, make project edits in step 6.

## 0. Verify Google Search guidance (public pages)

If the audit includes public pages intended for Google Search, recheck the relevant official Google Search documentation listed in [`references/google-search-foundations.md`](../references/google-search-foundations.md) before making recommendations (especially Search updates, Search Essentials, the AI optimization guide, the Search Gallery for structured data, and the Search Console Generative AI performance report).

- If browsing is unavailable, use the dated snapshots in `references/` and explicitly list which recommendations need live verification.
- Check whether authorized Google Search Console access or exports (including URL Inspection, Page Indexing, Performance, the Generative AI performance report, and Insights) are available. If not, record that indexed-state verification is unavailable and keep all findings scoped to `HTTP/HTML` and `Rendered browser` observations.

Skip this step for authenticated workspaces, private apps, or intentionally `noindex` pages.

**Done when** the official-doc verification status (live URLs checked or offline fallback) and Search Console availability are recorded, or the target is marked non-public.

## 1. Serve it

Follow [Audit preview](../Preview.md) to choose the server, viewport, and document for desktop and mobile. Record the page URLs and the resources to clean up.

**Done when** the page loads over HTTP with its web fonts and assets, and the mobile preview or its limitation is recorded.

## 2. Choose the pages

List the site's page types (home, service or location, article or documentation, ecommerce product or category, directory, interactive map or filter view, detail, search, form, and any page with its own layout) and audit one real page of each. A defect often lives in one template only. For public sites, also check `robots.txt`, XML sitemaps, and representative filter, pagination, or map URL variants against [`references/page-type-search-patterns.md`](../references/page-type-search-patterns.md).

**Done when** every page type has one sample page named (plus search control files and URL variants for public sites).

## 3. Capture

For every sample page, with the environment's browser or screenshot tool (a user's PREFERENCES.md may name one), capture:

- desktop 1440x900 (or the browser's real window): the first viewport, then each scrolled screen down to the footer, at true viewport height
- mobile 390x844: the same set, using the document selected by the preview setup
- the browser console and the failed network requests

Check hover and focus states by hovering and tabbing through at least the navigation and the primary action. If the site has light and dark themes, capture the first screen of each.

For each sample with a headline or lead visual, reload with page JavaScript disabled and capture the first viewport at each available size. For reduced motion, activate `prefers-reduced-motion: reduce` before loading, capture the opening, and repeat representative interactions that trigger motion. Check that the headline remains readable and that non-essential motion is removed. Use the same preview targets as the normal views. Record the state, theme, viewport, and evidence with each capture. [Audit preview](../Preview.md) covers browser setup and cleanup.

**Done when** the normal views, relevant JavaScript-off and reduced-motion views, and console and network results are captured or recorded as unavailable. If the browser cannot capture a required view, use the checklist's “Not checked” result for evidence that depends on it.

## 4. Measure

Evaluate [Measure.js](../Tools/Measure.js) on `document` at each available size and in each theme (it automatically unwraps `#frontendcraft-preview` on framed mobile previews). Start at the top after fonts have settled. The tool finishes running CSS transitions before measuring and briefly inserts a font probe after collecting the other metrics. Use a preview tab prepared for the audit. Compare the reported typography, contrast, motion, headings, labels, images, and touch targets with the screenshots.

- Review the samples in `contrast.manualReview` and the text counted in `contrast.skippedMidAnimation` in the rendered view. These are gaps in the estimate. Confirm any flagged contrast failures against the rendered page.
- For a font sample marked `unclear`, use the browser's rendered-font inspector on the original elements if available. Treat computed family names as declarations. Record any gap that remains.
- For reduced-motion evidence, use the observed behavior in the reduced-motion view. `coverage.reducedMotion` records the active browser preference. `reducedMotionRule` is a hint from readable stylesheets. Capture motion before running the tool so finishing transitions cannot hide it. If measurement cannot run in the JavaScript-off view, use its screenshot and interaction evidence.

If `coverage.deferredElements` is positive, scroll to the skipped sections, let them render, and measure again. Use `coverage.scrollY` to record where each snapshot was taken. Each report describes a single snapshot, so use the screenshots and section-specific evidence when combining findings. A `null` count means the browser could not detect deferred content. Record any remaining gaps in the audit evidence.

For public pages, use the `search` block returned by [Measure.js](../Tools/Measure.js) across desktop and mobile renders for `Rendered browser` evidence (canonicals, robots meta, JSON-LD validity and retired types, crawlable links, above-fold lazy images, and mobile parity), and pair it with `HTTP/HTML` checks (status codes, redirects, `robots.txt`, XML sitemaps, raw HTML) and authorized `Search Console / Indexed state` data where available per [Checklist.md](../Checklist.md) and [`references/page-type-search-patterns.md`](../references/page-type-search-patterns.md).

**Done when** every available view has measurements (and search evidence for public pages), flagged items are confirmed or dismissed with reasons, and gaps are recorded.

## 5. Walk the checklist

Use the [checklist’s results](../Checklist.md) item by item with all applicable views. Keep the view, evidence, and any cause or limitation together.

**Done when** every item has a result with evidence or a reason.

## 6. Fix and re-check

In report-only mode, record the least useful decoration as a proposed change, or give a short reason for keeping each, then proceed to Report.

When the task includes fixes, remove the one decoration that serves the brief least or justify keeping each. Fix the confirmed failures in one focused pass, then re-capture and re-measure the affected views and update their results.

**Done when** the updated results cover all affected views and explain every remaining failure or evidence gap.

## 7. Report

Lead with the failures ordered by severity and visitor impact. Give a short table with the checklist item, result, affected views, evidence, and any cause, override, or gap.

For public-page search audits, use the verification header, scope labels, and 6-field finding table in [`references/google-search-foundations.md#reporting-search-findings`](../references/google-search-foundations.md#reporting-search-findings). Follow the cleanup steps in [Audit preview](../Preview.md).
