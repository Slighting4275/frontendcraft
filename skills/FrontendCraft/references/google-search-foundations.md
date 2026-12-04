# Google Search foundations

Reference snapshot verified against official Google Search Central and Search Console documentation on **2026-12-04**.

## 1. Recheck official Google docs before every search audit

Before issuing recommendations in a search audit, recheck the relevant official Google pages below when browsing or web fetch is available:

- Search documentation updates: `https://developers.google.com/search/updates`
- Google Search Essentials: `https://developers.google.com/search/docs/essentials`
- Optimizing for generative AI features (AI Overviews and AI Mode): `https://developers.google.com/search/docs/fundamentals/ai-optimization-guide`
- Attribution and factuality in Search generative AI features: `https://developers.google.com/search/docs/fundamentals/gen-ai-attribution-factuality`
- Controlling content in generative AI features: `https://developers.google.com/search/docs/fundamentals/gen-ai-controls`
- Structured data Search Gallery: `https://developers.google.com/search/docs/appearance/structured-data/search-gallery`
- Search Console Generative AI performance report: `https://support.google.com/webmasters/answer/16984139`

Follow current links from those pages for the specific feature under review (for example, JavaScript SEO, canonicalization, sitemaps, pagination, or ecommerce URL structure).

**Offline fallback rule:** If browsing is unavailable, use the dated guidance in FrontendCraft's `references/` files and explicitly flag every recommendation that depends on live verification (especially rich-result eligibility, newly changed Search Console metrics, or recent policy updates).

## 2. Core technical requirements and best practices

Google Search Essentials establishes three pillars: technical requirements, spam policies, and key best practices. A page must be crawlable, indexable, and eligible to appear with a snippet in Google Search before it can appear in classic results, AI Overviews, or AI Mode.

### Crawlable HTML and links

- Serve primary content, headings, internal links, and metadata in clean, human-readable HTML.
- Use standard `<a href="...">` elements with resolvable URLs for every link Google should discover (navigation, cards, pagination, category hubs, detail pages). Do not rely on `onclick` handlers, `<button>` navigation, or `href="#"` / `javascript:void(0)` for crawlable paths.
- Use descriptive anchor text and descriptive `alt` text on meaningful images.

### Rendering and JavaScript

- Prefer server-rendered or statically generated HTML for public pages so primary content, canonicals, titles, and links do not depend on client-side hydration.
- When JavaScript renders or enhances content, verify both raw HTTP HTML and the rendered DOM. Ensure JS and CSS assets required for rendering are not blocked in `robots.txt`.
- Avoid client-only soft 404s (returning HTTP `200` with an empty or "not found" message); return HTTP `404` or `410` for missing pages.
- Do not hide primary content behind user-triggered clicks or scroll events that a crawler will not perform.

### Indexing, canonicals, redirects, and sitemaps

- **Indexing signals:** Check HTTP status codes, `robots.txt`, `<meta name="robots">`, and `X-Robots-Tag` headers. Confirm staging or development `noindex` / `Disallow: /` rules are removed before launch. Never block a URL in `robots.txt` if you expect Google to read its `noindex` tag or canonical tag.
- **Canonicals:** Emit a single, absolute `<link rel="canonical" href="...">` on every indexable HTML page (self-referencing on canonical pages, or pointing to the preferred URL on deliberate duplicates). Keep canonicals consistent across HTML, HTTP headers, internal links, and sitemaps. Remember canonical is a strong hint, not a directive.
- **Redirects:** Use permanent redirects (`301` or `308`) for permanent URL moves. Eliminate redirect chains and loops, and update internal links and sitemaps to point directly to final canonical URLs.
- **Sitemaps:** Include only canonical, indexable URLs returning HTTP `200`. Keep `<lastmod>` accurate only when meaningful page content changes. Reference the sitemap in `robots.txt` and submit it in Search Console when authorized.

### Mobile parity and Core Web Vitals

- **Mobile-first parity:** Google primarily indexes and evaluates the mobile version of a site. Ensure the mobile view serves the same primary content, headings, structured data, metadata, and crawlable links as desktop.
- **Core Web Vitals:** Design and verify against Google's page-experience thresholds:
  - **LCP (Largest Contentful Paint):** Target `<= 2.5s`. Preload or prioritize the hero/LCP image with `fetchpriority="high"`, avoid lazy-loading the LCP element, and minimize render-blocking resources.
  - **INP (Interaction to Next Paint):** Target `<= 200ms`. Keep main-thread JS light and avoid long synchronous handlers on filters, maps, and forms.
  - **CLS (Cumulative Layout Shift):** Target `<= 0.1`. Set explicit `width`/`height` or `aspect-ratio` on images, embeds, and map containers, and avoid injecting banners above existing content.

## 3. HTTP and browser observations versus Google's indexed state

Never claim that a page is indexed, de-indexed, ranking, or cited by Google based solely on local HTTP responses, HTML source, or browser rendering. Tag every search finding with its observation scope:

| Scope label | What it proves | What it does NOT prove |
| --- | --- | --- |
| `HTTP/HTML` | Status codes, headers, redirects, `robots.txt`, raw HTML, canonicals, JSON-LD, XML sitemaps | Whether JS alters the DOM or whether Google indexed the page |
| `Rendered browser` | Hydrated DOM, crawlable `<a href>` links, mobile parity, console/network errors, lab Core Web Vitals | Whether Googlebot crawled, indexed, or selected the page's canonical |
| `Search Console / Indexed state` | Google-selected canonical, crawl/index status, field Core Web Vitals, Search & Generative AI clicks/impressions/CTR/query groups | Unreleased local changes not yet deployed and recrawled |

Meeting all technical requirements does not guarantee that Google will crawl, index, or serve a page.

## 4. Using authorized Search Console data

When the user provides authorized access or exports from Google Search Console, verify indexed state and performance directly:

- **URL Inspection & Page Indexing:** Confirm Google-selected canonical vs. user-declared canonical, last crawl status, rendered HTML issues, and exclusion reasons.
- **Performance (Search results):** Review clicks, impressions, CTR, and position by page and query.
- **Generative AI performance report (`support.google.com/webmasters/answer/16984139`):**
  - Tracks **Clicks**, **Impressions**, and **CTR** for links shown in Google Search generative AI features (such as AI Overviews and AI Mode).
  - Supports **Pages** (grouped by final canonical URL after redirects), **Countries**, **Dates**, and **Devices** dimensions, plus **Search type** filters (`Web: text-based` and `Web: multimodal` including Lens and Circle to Search).
  - Use **Compare mode** to distinguish pages earning steady generative AI visibility from temporary spikes.
- **Insights report:** Review **AI query groups** (trending topics that surface the site in AI Overviews and AI Mode) and **impression share** for core business topics.
- **Generative AI controls (`developers.google.com/search/docs/fundamentals/gen-ai-controls`):**
  - **Search generative AI control** (set in Search Console settings) manages whether site content is used for grounding or displayed in Search and Discover generative AI features without acting as a classic Search ranking signal.
  - **`Google-Extended`** (set in `robots.txt`) limits use for training and grounding certain non-Search generative AI products and does not affect Search inclusion or ranking.

## Reporting search findings

### Official guidance verification header

At the top of the search section of every audit report, record:

- **Verification date:** `YYYY-MM-DD`
- **Official Google docs checked live:** list the URLs verified during this audit, or state `Offline fallback used (dated references snapshot: 2026-12-04)`.
- **Items requiring live verification:** list any rich-result eligibility, policy, or Search Console checks that could not be verified live.
- **Search Console availability:** state whether authorized Search Console data (URL Inspection, Page Indexing, Performance, Generative AI performance report, and Insights) was available or unavailable.

### Required finding fields

Every search finding must include all six fields:

1. **Affected URL or template:** exact URL path, route pattern, or template file.
2. **Observation scope:** explicit source tag (`HTTP/HTML`, `Rendered browser`, or `Search Console / Indexed state`).
3. **Evidence:** concrete observed value (status code, raw HTML snippet, `Measure.js` `search` output, JSON-LD error, or Search Console metric).
4. **Priority:**
   - `P0 Blocker`: prevents crawling, indexing, or rendering of primary public pages (accidental `noindex`, `robots.txt` block, broken canonicals, JS-only links with no `<a href>`, 5xx/soft-404 on core routes).
   - `P1 High`: major crawl-waste, duplicate-URL, mobile-parity, Core Web Vitals, or primary content/attribution defect affecting key templates.
   - `P2 Medium`: eligible structured data gaps, weak direct-answer/sourcing structure, metadata or internal-linking improvements.
   - `P3 Low`: minor polish, secondary enhancements, or non-blocking hygiene.
5. **Fix:** specific template, HTML, CSS, JS, header, sitemap, or content change.
6. **Verification:** exact local check (HTTP `curl`, raw vs. rendered DOM check, `Measure.js`, Rich Results Test / JSON-LD validation) and, when deployed, the corresponding Search Console check.

```markdown
| Priority | URL or template | Scope | Evidence | Fix | Verification |
| --- | --- | --- | --- | --- | --- |
| P0 Blocker | `/catalog/` (`src/pages/catalog.html`) | Rendered browser | Filter pagination uses `<button onclick>` with no `<a href>` | Replace with `<a href="/catalog/?page=2">` and self-referencing canonicals | Confirm `<a href>` in raw HTML and rendered DOM; after deploy, check URL Inspection in Search Console |
```
