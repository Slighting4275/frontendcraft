# GEO, AEO, and structured data

Follow the official-docs recheck and offline fallback rules in [`google-search-foundations.md`](google-search-foundations.md) before applying these recommendations in a search audit.

## 1. How Google approaches GEO and AEO

Google's AI optimization guide states that optimizing for generative AI features on Google Search (AI Overviews and AI Mode) is grounded in core Search SEO rather than a separate playbook.

- **Retrieval-augmented generation (grounding):** Generative AI features retrieve relevant, up-to-date pages from Google's Search index using core ranking and quality systems, then synthesize answers with clickable supporting links.
- **Query fan-out:** For complex questions, Google may run multiple concurrent related searches across the index to gather comprehensive coverage and corroborate claims.
- **Attribution and corroboration:** Claims in generative responses are checked against retrieved web results, data feeds, and Knowledge Graph sources. Clear, accurate, well-sourced pages are easier to corroborate and attribute accurately.

## 2. Content and UX guidance for AI Overviews and AI Mode

Apply these patterns when designing and writing public pages:

- **Lead with direct answers:** Put the clear, concrete answer or key takeaway near the top of the page or section before expanding into supporting detail, edge cases, and methodology.
- **Prioritize original, firsthand information:** Highlight real operational detail, first-party data, tested measurements, pricing/process specifics, case notes, and domain expertise rather than generic summaries any template could produce.
- **Make sourcing and attribution unambiguous:** Identify who published the page, cite primary sources for statistics or standards, display clear publication/update dates when freshness matters, and keep factual claims accurate and current.
- **Use visible FAQs only when they help readers:** Include concise, visible question-and-answer blocks when real users have recurring decision questions (shipping, service areas, compatibility, warranties, prerequisites). Keep them visible in HTML for readers; do not add bloated Q&A sections purely for search engines.
- **Support text with real media:** Pair explanations with original photos, diagrams, or videos with descriptive `alt` text, captions, and clean dimensions.
- **Avoid scaled content abuse:** Do not generate dozens of near-duplicate pages targeting minor query or fan-out variations. Consolidate related subtopics into genuinely useful pages.

## 3. Myths and features that require live verification

Do not recommend third-party "AEO/GEO hacks" as Google Search requirements. Always check current Google documentation before recommending special files, AI-specific markup, or rich-result types:

- **`llms.txt` and AI-only Markdown files:** Google Search ignores `llms.txt` and other AI-only text files; creating them neither helps nor harms Google Search or Google generative AI visibility. Only add them if the user specifically wants them for non-Google tools or ecosystems, and state clearly that Google Search does not use them.
- **Artificial "chunking" or AI-only rewriting:** Do not fragment prose into awkward micro-blocks solely for AI parsers. Organize headings, paragraphs, lists, and tables for human clarity.
- **Special AI schema or micro-formats:** There is no special schema.org type required to appear in AI Overviews or AI Mode.
- **Inauthentic third-party mentions:** Do not recommend manufactured forum posts or paid mention schemes; spam policies apply across classic and generative Search.

## 4. Eligible structured data (Search Gallery)

Structured data (prefer JSON-LD) helps Google understand page entities and determine eligibility for supported rich results. Follow these rules on every public page:

1. **Verify live eligibility first:** Check `https://developers.google.com/search/docs/appearance/structured-data/search-gallery` before recommending any rich result type. If offline, use the dated snapshot below and flag rich-result eligibility for live verification.
2. **Match visible content:** Every property in JSON-LD (prices, ratings, hours, addresses, authors, availability, dates) must match what a human visitor sees on the page. Never mark up hidden, fabricated, or unverified claims.
3. **Validate syntax and policies:** Validate JSON-LD for required and recommended properties and compliance with Google's structured data policies (`sd-policies`). Remember structured data enables eligibility, not a guaranteed rich result.

### Supported core structured data types (snapshot from `google-search-foundations.md`)

Commonly applicable types currently listed in Google's Search Gallery:

| Category | Supported types | Typical use |
| --- | --- | --- |
| Navigation & identity | `BreadcrumbList`, `Organization`, `ProfilePage` | Site hierarchy, brand identity/logo/contact attribution, author/creator profiles |
| Local & services | `LocalBusiness`, `Event` | Physical or service-area businesses (hours, address, contact, actions), scheduled events |
| Articles & editorial | `Article`, `DiscussionForumPosting`, `QAPage` | News/blog/editorial articles, community threads, single-question Q&A pages |
| Ecommerce | `Product` (snippets & merchant listings), `ProductGroup` (variants), `MerchantReturnPolicy`, `OfferShippingDetails`, `LoyaltyProgram` | Product pages with pricing, availability, variants, shipping/return terms, and Merchant Center alignment |
| Media & specialized | `VideoObject`, `ImageObject` (license metadata), `Recipe`, `Dataset`, `JobPosting`, `SoftwareApplication`, `VacationRental`, `Course` (course list) | Media attribution, structured datasets, job listings, apps, rentals, course lists |

### Retired or removed rich-result types (do not recommend for Google rich results)

Google has retired several previously popular rich-result features. Do not pitch these as Google rich-result wins unless a live check of the Search Gallery shows a change:

- **FAQ rich results (`FAQPage`):** Support ended in May 2026 (visible FAQs remain useful for readers, but do not promise FAQ rich results).
- **How-To rich results (`HowTo`):** Retired earlier (2023).
- **Practice Problem (`Quiz`):** Retired in January 2026.
- **Other retired types (2025):** Book Actions, Course Info, Claim Review (`ClaimReview`), Estimated Salary (`Occupation`), Learning Video, Special Announcement (`SpecialAnnouncement`), and Vehicle Listing.
