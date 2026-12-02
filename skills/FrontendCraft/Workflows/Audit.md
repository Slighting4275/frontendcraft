# Audit

Check a rendered page against `Checklist.md` and fix what fails. Judge the render, not the source: code that looks right is not evidence.

## 1. Serve it

Run the project's own dev server, or serve a static folder with `bun <skill dir>/Tools/Serve.ts <folder> [port]`. Note the URL.

**Done when** the page loads over HTTP with its web fonts and assets.

## 2. Choose the pages

List the site's page types (home, index or category, detail, search, form, and any page with its own layout) and audit one real page of each. A defect often lives in one template only.

**Done when** every page type has one sample page named.

## 3. Capture

For every sample page, with the environment's browser or screenshot tool (a user's PREFERENCES.md may name one), capture:

- desktop 1440x900 (or the browser's real window): the first viewport, then each scrolled screen down to the footer, at true viewport height
- mobile 390x844: the same set. If the tool cannot resize its window, open `<url>/__frame?w=390&h=844&path=<page path>` from `Tools/Serve.ts`; the frame scrolls on its own, so scroll it with the tool's scroll or JS (`document.querySelector('iframe').contentWindow.scrollBy(0, 800)`)
- the browser console and the failed network requests

Check hover and focus states by hovering and tabbing through at least the navigation and the primary action. If the site has light and dark themes, capture the first screen of each.

**Done when** you hold screenshots of every screen at both sizes for every sample page, plus the console and network results. If no screenshot tool exists, say so plainly, audit the code instead, and mark every visual item "not checked".

## 4. Measure

Evaluate `Tools/Measure.js` in each sample page, at both sizes and in each theme: run the file's contents as an expression and call it with `document` (or the frame's `contentDocument`). It reports the rendered font, type sizes, contrast, motion CSS, headings, labels, images and touch targets. Treat its numbers as leads: confirm each flagged item against the screenshot or a direct measurement before marking it failed, and judge text marked "unknown" (over gradients and photos) by eye. The tool finishes CSS transitions before measuring, so a theme switch or hover fade reads at its settled color; text still under looping animation is counted in `contrast.skippedMidAnimation`, so judge it in the screenshot.

**Done when** every sample page has measurements, and every flagged item is confirmed or dismissed with a reason.

## 5. Walk the checklist

Look at the screenshots and go through `Checklist.md` item by item. Mark each pass, fail or not applicable, with the evidence (the screenshot, the measured value, the line of code). For each failure, find the cause in the source and name the file and line.

**Done when** every item in the checklist has a mark and evidence.

## 6. Remove one accessory

Name the one decoration that serves the brief least and remove it, or write one line for each remaining decoration on why it earns its place.

**Done when** one element is cut or every decoration is justified.

## 7. Fix and re-check

When the user asked for a report only, skip to step 8. Otherwise fix every failure in one focused pass, then re-capture and re-measure the views the fixes touched and re-mark those items.

**Done when** every item is pass or not applicable, or each remaining failure is listed for the user with the reason it stands.

## 8. Report

Give the user a short table: checklist section, result, evidence and source location for any failure or override. Lead with what fails, ordered by how many visitors it affects. Stop any server you started and close the tabs you opened.
