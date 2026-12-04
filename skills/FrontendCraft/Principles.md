# Design Principles

Design guidance for [Build](Workflows/Build.md) and [Audit](Workflows/Audit.md). Measurable pass/fail rules live once in [Checklist.md](Checklist.md).

## The brief wins

The user's own words beat everything here, including when they ask for a look this skill calls a default. In an existing codebase, its framework, components and design tokens are the starting point. Everything below governs only the axes the brief leaves free.

## Ground the design in the subject

Distinctive choices come from the subject's real world: its materials, environment, audience, vernacular and era. A toy for 8 to 11 year olds and a console for financial analysts should share almost nothing visually. Build with the brief's real content throughout.

## Defaults versus choices

Spend every free axis on choices rooted in the brief's subject rather than repeating a house template. Palette has the widest spectrum to explore: bold chromatic color-blocking; deep roast, forest, ink or marine darks; cool stone or silver; sunlit pastels; crisp gallery white.

Treat these recurring patterns as legitimate only when the brief explicitly calls for them; otherwise replace them with subject-specific decisions:

- warm cream or beige with a high-contrast serif and a terracotta or clay accent
- near-black or dark slate with one neon accent (acid green, vermilion, electric purple)
- broadsheet layout: hairline rules, zero radius, dense newspaper columns
- the SaaS card kit: identical rounded cards, one radius and one soft grey shadow everywhere, gradient washes as decoration
- template chrome: tracked ALL CAPS eyebrow above every heading, `A · B · C` meta strings, `WORD — fragment` labels, monospace for small data labels, `→` appended to every link
- the 50/50 hero: half-width headline, paragraph, two buttons, then a 3 to 4 column stat strip
- the monumental centered headline used for every brief (it is one option among several, not a house style)
- a fade-and-slide-up entrance on every section and a hover lift on every card
- one word of the headline in italic or accent color, or a headline split with `<br><em>`

## Spend boldness in one place

Pick the one memorable element (the headline treatment, a live demo, a photograph, a color field) and keep everything around it quiet and disciplined. Before leaving the house, look in the mirror and remove one accessory.

## Structure is information

Numbers, eyebrows, chips, badges, borders and dividers each claim that something is true: a real sequence, a real status, a real category a person can act on, a real boundary. Use them exactly when that claim is true, and use plain typographic hierarchy for everything else. Interactive controls look like controls; static text never does.

## Typography carries the personality

Choose typefaces for this subject, not the families you would reach for on any project. A geometric, neo-grotesk or expressive sans can lead as well as a display serif. One family across weights, or two clearly distinct families, is enough. Set a clear scale, then differentiate subheads, buttons and labels with weight and color rather than new sizes. Display type is part of the design: give it scale, tight tracking and deliberate line breaks.

## Open with the format's real first screen

- **Content and tool formats** (news, blogs, documentation, dashboards, directories and search, utilities, apps, resumes) open straight into the content, workspace or data. A strong masthead and grid carry the first screen.
- **Hero-led formats** (brands, products, storefronts, events, portfolios, long-form stories) open with the most characteristic thing in the subject's world, in whatever form suits it: an image, a headline, a live demo, an interactive moment. Directions to adapt, combine or replace: a full-bleed photograph or living canvas from the top edge; display lettering layered behind a cutout subject; poster typography over color-blocking; a centered headline above a wide interactive stage; a restrained typographic page where one sentence does the work; the tool itself, usable immediately.
- Carry the same ambition to the footer. Vary pacing below the fold (full-bleed moments, asymmetric splits, focused reading) instead of repeating one card row.

## Motion explains change

Motion that answers a person's action (open, expand, confirm, reorder) is welcome when it shows what changed. Motion nobody triggered gets one orchestrated moment per page at most: a page-load sequence, or a scroll-linked stage that steps through a story. Utility pages, feeds, data views and menus scroll natively.

## Imagery earns its place

Dense workspaces stay free of decorative photos. Where imagery helps, use, in order: user-supplied assets; an image-generation tool if the environment has one (one unique image per item, one lighting and palette across the set, aspect ratio matching its container); bespoke inline SVG, CSS or canvas. Stage photography with clean negative space so overlaid text reads without a heavy dark scrim.

## Apps and tools are designed too

Interfaces people work in need density that matches the task, every interactive state designed (hover, focus, active, disabled, loading, empty, error), keyboard paths, and selection controls that fit the choice: segmented toggle, tabs, radios, switch, select or direct manipulation. Marketing chrome stays out of workspaces.

## Words are design content

Words exist to make the interface easier to understand and use. Write from the user's side in plain language: a person manages notifications, not webhook config. Headings lead with the benefit, not a raw spec. A button says exactly what it does ("Save changes") and the result keeps its name ("Publish" produces "Published"). Errors state what happened and how to fix it, without apology. An empty screen invites the next action. Sentence case, active voice, specific nouns, no filler. Generated copy uses commas, colons and periods where a template would use dashes; user-supplied text stays verbatim.
