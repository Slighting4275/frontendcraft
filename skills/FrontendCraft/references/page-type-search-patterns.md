# Page-type search patterns

Select the pattern below that matches each public page type in the project. All examples are fictional.

## 1. Service and location pages

Example: `https://pinecrest-plumbing.example/services/water-heater-repair/` and `https://pinecrest-plumbing.example/locations/tacoma/`

- **Opening and direct answers:** State the exact service, service area, typical response window, pricing structure or estimate process, and primary booking/contact action in the opening viewport.
- **Original local proof:** Include firsthand details unique to that service or location (common local building/code issues, completed job notes, real team photos, licensing details, hours, and parking or dispatch coverage). Avoid cloning one template across 30 cities with only the city name swapped (doorway/scaled-content risk).
- **Crawlable structure:** Link every service page and every real location page through clean `<a href>` navigation and hub pages. Keep NAP (name, address or service area, phone) consistent with the site footer and Google Business Profile.
- **Structured data:** `LocalBusiness` (or a specific subtype such as `Plumber`) with accurate hours, area served, and contact info, plus `Organization` and `BreadcrumbList`. Add visible FAQs for real customer questions (emergency fees, warranties, permits) without promising FAQ rich results.

## 2. Articles and documentation

Example: `https://harborstone-roasters.example/guides/water-chemistry-for-pour-over/` or `https://velox-cli.example/docs/configuration/`

- **Opening and direct answers:** Put the summary or direct answer in the first paragraph or callout, followed by a scannable heading hierarchy (`h1` -> `h2` -> `h3`) that mirrors reader questions.
- **Sourcing and attribution:** Show the author (linking to a real author/profile page when applicable), published and last-updated dates, methodology or firsthand testing notes, and outbound links to primary sources.
- **Documentation specifics:**
  - Provide clean, stable, crawlable URLs per topic and crawlable sidebar/previous-next `<a href>` links.
  - Handle versioned docs intentionally: canonicalize minor patch versions to the active stable version or mark deprecated versions `noindex` if they duplicate current docs, while keeping historical versions reachable for users who need them.
  - Ensure code examples, tables, and tabbed snippets render meaningful HTML without requiring clicks to expose core reference text.
- **Structured data:** `Article` (for editorial/guides), `ProfilePage` (for author bios), and `BreadcrumbList`.

## 3. Ecommerce product and category pages

Example: `https://northwind-gear.example/packs/daypacks/` and `https://northwind-gear.example/products/ridge-24l-pack/`

- **Product detail pages:**
  - Render product name, price, currency, availability, core specs, shipping/return terms, and reviews/ratings (if real and first-party) in initial HTML.
  - Give each indexable variant either a clean canonical URL or a parent product URL with `ProductGroup` / `hasVariant` structured data so Google understands size/color variants without indexing dozens of thin duplicates.
  - Handle out-of-stock items intentionally: keep permanently stocked-out seasonal items live with clear availability status and related alternatives, or return `404`/`410` (or redirect to a direct successor) for permanently discontinued SKUs.
- **Category pages and faceted filters:**
  - **Indexable canonical URLs:** Only create clean, indexable URLs for high-value category and single-attribute landing pages with real demand and unique copy (for example, `/packs/waterproof-daypacks/`).
  - **Non-indexable filter combinations:** Multi-facet filters (`?color=slate&size=m&sort=price-asc&in_stock=1`), sort orders, and price sliders create crawl traps and near-duplicate pages. Keep them out of the XML sitemap, avoid exposing infinite crawlable `<a href>` permutations, and apply a consistent control strategy (canonical to the clean category URL, `noindex, follow` on non-canonical facet states, or `robots.txt` rules for pure sort/session parameters, while never blocking a URL whose `noindex` or canonical tag Google needs to read).
  - **Pagination:** Use real `<a href="?page=2">` links (or `/page/2/`) with self-referencing canonicals on each page (`?page=2` canonicalizes to `?page=2`, NOT to page 1). If using "Load more" or infinite scroll for UX, back it with crawlable paginated URLs so Googlebot can reach every product.
- **Structured data:** `Product` (or `ProductGroup`), `Offer` (price, currency, availability), `MerchantReturnPolicy`, `OfferShippingDetails`, and `BreadcrumbList`, aligned with Google Merchant Center feeds when used.

## 4. Directories

Example: `https://cedar-trail-directory.example/oregon/bike-shops/`

- **Hub and taxonomy architecture:** Build clean, crawlable category and region hubs with real editorial context (counts, selection criteria, local summary, related categories) so hub pages are not empty lists of links.
- **Empty and low-result states:** Prevent thin or zero-result filter combinations from being indexed (return `noindex` or avoid generating crawlable links to empty slices).
- **Listing detail pages:** Give each entity a unique canonical URL with structured, verifiable details (description, location, hours, primary source or verification date) rather than scraped boilerplate.
- **Pagination and sorting:** Paginate long directories with crawlable `<a href>` links and self-referencing canonicals per page; keep sort (`?sort=rating`) and view (`?view=compact`) variants non-canonical and out of sitemaps.
- **Structured data:** `BreadcrumbList` across hubs and details, plus the eligible entity schema on detail pages (`LocalBusiness`, `Organization`, `Event`, etc.) only where visible data supports it.

## 5. Interactive maps and filterable views

Example: `https://cedar-trail-directory.example/map/` or `https://pinecrest-plumbing.example/service-areas/`

Interactive map canvases (WebGL, canvas tiles, SVG markers) are opaque to crawlers and inaccessible to keyboard and screen-reader users on their own.

- **Accessible HTML results alongside the map:** Always render a semantic HTML list or table of matching locations/items in the DOM (and in initial HTML for the default view) with keyboard-accessible controls, clear headings, addresses/regions, and real `<a href="/locations/...">` links to detail pages.
- **Crawlable discovery without pan/zoom:** Do not require map drag, zoom, geolocation permission, or marker clicks to populate the HTML list or reveal detail links.
- **Pagination for large datasets:** Paginate the HTML results list with crawlable `<a href>` links so every entity is reachable even when the map clusters markers.
- **URL-variant discipline:**
  - **Discoverable and canonical:** Clean geographic or category landing pages (for example, `/locations/tacoma/`, `/trailheads/cascade-range/`) that have meaningful titles, headings, and HTML results. Include only these in XML sitemaps.
  - **Non-discoverable / ephemeral map state:** Viewport coordinates (`?lat=47.25&lng=-122.44&zoom=12`), bounding boxes (`?bbox=...`), arbitrary multi-filter combos, and map/list toggle flags (`?view=map`) should update client state via `history.replaceState` or hash/non-canonical parameters without generating crawlable `<a href>` links or sitemap entries. Canonicalize ephemeral map URLs back to the clean landing URL.
- **Performance and layout stability:** Reserve explicit dimensions (`aspect-ratio` or fixed responsive height) for the map container to prevent CLS, lazy-load heavy map SDKs after primary HTML content renders when the map is below the fold or secondary, and keep filter interactions responsive (INP `<= 200ms`).
