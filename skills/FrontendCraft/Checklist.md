# FrontendCraft checklist

Record a result for each item and its required views. Include the screenshot, measured value, or source location that supports it, or name the specific evidence gap.

| Result | When to record it |
| --- | --- |
| Pass | The evidence covers every applicable required view and the item holds. An explicit brief override also counts as a pass. Record the override. |
| Fail | Evidence shows that the item fails in at least one required view. Record the failing views, cause, and source location. |
| Not checked | A required view or other evidence is unavailable and the item has no confirmed failure. Record the limitation. |
| Not applicable | The item does not apply to the page or feature. Record why. |

## Opening screen

- [ ] Content and tool formats show real content, controls or data inside the first viewport at 1440x900 and 390x844.
- [ ] Hero-led pages: the headline or lead visual commands the full width, the center or the depth of the viewport, rather than a half-width column.
- [ ] Hero supporting copy is 25 words or fewer, with one primary action (or an immediately usable interactive stage).
- [ ] The hero ends without a stat, spec or metadata strip.
- [ ] A hero image or color field runs to the top edge (y = 0) behind the header.
- [ ] The headline is visible and legible at rest, with JS disabled and with reduced motion.

## Navigation

- [ ] Desktop navigation fits on one line.
- [ ] The brand wordmark is visibly stronger (larger or bolder) than the menu links.
- [ ] A fixed header gains clear surface separation once scrolled; no content collides with it.

## Typography

- [ ] The planned fonts actually render on every page type. Use [Measure.js](Tools/Measure.js) for width evidence and the browser’s rendered-font inspector for inconclusive samples.
- [ ] At most 2 font families. Numbers use `font-variant-numeric: tabular-nums`; a monospace family appears only in code, docs or terminal tools.
- [ ] At most 3 font sizes below the hero (4 for a dense data table or dashboard). The hero headline and the wordmark are exempt.
- [ ] All body paragraphs and body lists share one size.
- [ ] Nothing smaller than 13px (0.8125rem) above the fold; body text 16px or larger; form inputs 16px or larger on mobile.
- [ ] Body measure 45 to 75 characters; serif body gets slightly more line-height than sans.
- [ ] Display tracking between -0.02em and -0.05em; display line-height 0.9 to 1.1.
- [ ] UI labels and table headers in sentence case.

## Color and contrast

- [ ] Tokens defined once (`:root` variables or Tailwind `@theme`, or the codebase's own system): background, secondary surface, text, muted text, one accent.
- [ ] Text contrast 4.5:1 or better (3:1 for text 24px and up, or 18.7px bold and up), including muted text and text over images.
- [ ] Control boundaries and focus indicators 3:1 or better against their surroundings.
- [ ] Extra colors appear only for real semantic or interactive state.
- [ ] Final palette matches the plan (no drift back to a default look).

## Structure

- [ ] Numbered markers only on real sequences (steps, timelines, ranked lists).
- [ ] Eyebrows, chips, badges and tags only where they carry information the heading does not (a status, a filter people use, a category that changes meaning).
- [ ] No simulated telemetry: no "live" dots, scroll cues or rotated edge text unless they reflect something real.
- [ ] At most one primary call to action per content section; a second action appears only when the workflow truly has two.
- [ ] Mode, size and filter choices use a segmented control, tabs, radios, switch or select, not a cluster of separate buttons.
- [ ] No card nested inside a card; radius and shadow vary with hierarchy.

## Layout and responsiveness

- [ ] No horizontal overflow at 390px and 1440px.
- [ ] Full-width section backgrounds and rules reach both viewport edges in the render. `content-visibility`, `contain: paint` or `overflow: clip` on the section cuts a wide `::before` down to the content box ([Measure.js](Tools/Measure.js) reports `clippedDecoration`).
- [ ] Cards read in order: what it is (kicker, name), a description, then where and the actions grouped at the bottom. No action stranded between content blocks; card footers line up across a row ([Measure.js](Tools/Measure.js) reports `cards.strandedAction` and `cards.footerMisaligned`).
- [ ] No clipped display words, no overlapping text and images.
- [ ] Below the fold keeps the opening's ambition with varied pacing.
- [ ] Full-screen sections use `dvh` or `svh`, not plain `vh`.
- [ ] Spacing between sections matches the plan in the render (no specificity fights).

## Interaction and motion

- [ ] Every control has hover, visible keyboard focus, active and disabled states; data views have loading, empty and error states.
- [ ] Touch targets 44 by 44 CSS px or larger on mobile, and never under 24 by 24. Links inside running text are exempt.
- [ ] Transitions 140 to 240ms with an ease-out curve such as `cubic-bezier(0.22, 1, 0.36, 1)`, naming explicit properties (never `transition: all`), animating `transform`, `opacity` or `clip-path`.
- [ ] At most one orchestrated motion moment nobody triggered; no idle looping motion.
- [ ] `@media (prefers-reduced-motion: reduce)` removes non-essential motion.

## Accessibility

- [ ] Semantic landmarks (`header`, `nav`, `main`, `footer`), one `h1`, heading levels in order.
- [ ] Every input has a visible label; every meaningful image has alt text, decorative images `alt=""`.
- [ ] Everything works by keyboard alone, in a sensible order.

## Copy

- [ ] Real content, or realistic content for the subject; no lorem ipsum.
- [ ] Headings lead with benefits, not raw specs.
- [ ] Buttons name their action, and the resulting message keeps the same verb.
- [ ] Errors say what happened and how to fix it.
- [ ] Headlines are whole: no single accented word, no `<br><em>` split.
- [ ] Generated copy in HTML and JS has no em dashes or spaced en dashes; user-supplied text unchanged.
- [ ] No filler ("seamless", "elevate", "reimagined", "unlock", "empower") and no comments about the design itself.

## Imagery and code

- [ ] Each item has its own image; aspect ratio matches its container; paths are project-relative; no guessed external URLs.
- [ ] Fonts load through `preconnect` plus stylesheet, `@font-face` with `font-display: swap`, or the framework's font loader.
- [ ] Images carry `width` and `height` (or `aspect-ratio`) so nothing shifts while loading.
- [ ] Browser console shows no errors; no failed network requests.

## Search, GEO, and AEO (public pages)

Mark this section `Not applicable` for authenticated workspaces, private tools, or intentionally `noindex` pages. Follow [`references/google-search-foundations.md`](references/google-search-foundations.md), [`references/geo-aeo-and-structured-data.md`](references/geo-aeo-and-structured-data.md), and [`references/page-type-search-patterns.md`](references/page-type-search-patterns.md).

- [ ] Official Google Search guidance rechecked at the start of the audit, or offline fallback to dated `references/` snapshots explicitly flagged with items needing live verification.
- [ ] Crawlable HTML and links: primary content, headings, metadata, and internal/detail/pagination links exist as real `<a href>` elements in initial HTML and rendered DOM without requiring click or scroll triggers.
- [ ] Indexing, canonicals, redirects, and sitemaps: public pages return HTTP `200`, have no unintended `noindex` or `robots.txt` block, declare a valid absolute `rel="canonical"`, use clean permanent redirects (`301`/`308`) without chains, and list only canonical `200` URLs in XML sitemaps.
- [ ] Filters, pagination, and interactive maps: maps have an accessible HTML results list with crawlable detail links, pagination uses crawlable `<a href>` links with self-referencing canonicals per page, and ephemeral map/sort/multi-facet URL variants are controlled against crawl traps and excluded from sitemaps.
- [ ] Mobile parity and Core Web Vitals: mobile serves equivalent primary content, links, metadata, and structured data as desktop; LCP asset is not lazy-loaded and layout reserves space (`width`/`height`/`aspect-ratio`) to meet Core Web Vitals targets (`LCP <= 2.5s`, `INP <= 200ms`, `CLS <= 0.1`).
- [ ] AI Overviews and AI Mode readiness: pages open with direct answers, include original or firsthand information where available, show clear sourcing and accurate attribution, keep visible FAQs only when they help readers, and avoid scaled thin doorway variants.
- [ ] Eligible structured data and no unsupported hacks: JSON-LD is valid, matches visible page content, and uses types verified as supported in the current Google Search Gallery; no deprecated rich results (such as FAQ or How-To rich results) or unsupported AI-only markup/`llms.txt` claims are recommended for Google Search.
- [ ] Observation scope and Search Console separation: findings identify the affected URL or template, observation scope (`HTTP/HTML`, `Rendered browser`, or `Search Console / Indexed state`), evidence, priority, fix, and verification without claiming indexed state from local HTTP/browser checks alone; authorized Search Console data and the Generative AI performance report are cited when available.
