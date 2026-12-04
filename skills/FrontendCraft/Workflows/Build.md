# Build

Design and build a page, screen or component following [Principles.md](../Principles.md) and [Checklist.md](../Checklist.md). Each step ends on its completion criterion; move on only when it holds.

## 1. Ground the subject

Write one line each for the subject, the audience, the page's primary job, and whether the page is a **public page intended for Google Search** (naming its page type: service/location, article/docs, ecommerce product/category, directory, interactive map, or non-indexed app/workspace). When the brief leaves any of them open, propose a concrete answer and confirm it with the user before designing; when the user has asked you to proceed without questions, state the assumption and continue.

**Done when** all four items are written and either confirmed or stated as assumptions.

## 2. Read the environment

In an existing codebase, list its framework, styling approach, design tokens and reusable components, and plan to extend them. When starting fresh, pick the lightest stack that fits (plain HTML and CSS unless the brief needs more).

**Done when** you can name the tokens and components you will reuse, or have written "fresh".

## 3. Choose the opening

Classify the format as content/tool or hero-led (see [Open with the format's real first screen](../Principles.md#open-with-the-formats-real-first-screen)) and pick the first-screen form that fits this subject.

**Done when** the format class and the first-screen form are written in one sentence each.

## 4. Plan the design

Write a compact plan:

- **Color:** 4 to 6 named hex values with roles (background, secondary surface, text, muted text, one accent; semantic colors only if needed).
- **Type:** the families, their roles, and the size scale.
- **Layout:** a one-sentence concept, alignment (left, centered, justified), and an ASCII wireframe of the first screen and one section below the fold at desktop and mobile widths.
- **The bold element:** the one memorable thing.
- **Motion:** the single orchestrated moment, if any, and which actions get responsive motion.
- **Imagery:** its source, following the order in [Imagery earns its place](../Principles.md#imagery-earns-its-place).
- **Search and structure (public pages only):** select the matching pattern from [`references/page-type-search-patterns.md`](../references/page-type-search-patterns.md) and [`references/geo-aeo-and-structured-data.md`](../references/geo-aeo-and-structured-data.md). Specify the canonical URL and redirect/sitemap rules, crawlable `<a href>` paths for lists/filters/pagination/maps (and which URL variants stay non-discoverable), direct-answer and sourcing structure, and eligible JSON-LD types verified against current Google documentation.

**Done when** every applicable bullet has a concrete value.

## 5. Review the plan against the brief

For each plan bullet, imagine a similar brief from a different client. If you would arrive at the same answer, it is a default rather than a choice: compare it against [Defaults versus choices](../Principles.md#defaults-versus-choices), revise it, and write what changed and why.

**Done when** every bullet carries a reason tied to this subject, and each revision is written down.

## 6. Build

Write the code from the revised plan to every applicable item in the [checklist](../Checklist.md), including the **Search, GEO, and AEO (public pages)** section when the site is public. Define tokens first, then semantic HTML and crawlable structure, then layout, then components, then motion and eligible JSON-LD. Use the subject's real content, written to [Words are design content](../Principles.md#words-are-design-content) with direct answers, firsthand detail, and clear attribution where applicable.

**Done when** the page runs locally without console errors and you believe every applicable checklist item holds.

## 7. Audit

Run [Audit](Audit.md) on the result in fix mode. Use its evidence and results for the completion check.

**Done when** every item passes with the required evidence or is not applicable, or the user explicitly accepts each remaining failure or unavailable check. Keep accepted failures and gaps in the report.
