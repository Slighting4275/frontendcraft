// Run with Playwright and Chromium available: node --test tests/Audit.browser.mjs
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, before, test } from "node:test";
import { PREVIEW_FRAME_ID, startPreviewServer } from "../skills/FrontendCraft/Tools/Serve.ts";

const require = createRequire(import.meta.url);
function loadPlaywright() {
  if (process.env.FRONTENDCRAFT_PLAYWRIGHT_MODULE) {
    return require(process.env.FRONTENDCRAFT_PLAYWRIGHT_MODULE);
  }
  try {
    return require("playwright");
  } catch (initialError) {
    try {
      const env = { ...process.env };
      delete env.npm_config_prefix;
      delete env.NPM_CONFIG_PREFIX;
      const globalRoot = execFileSync(process.platform === "win32" ? "npm.cmd" : "npm", ["root", "-g"], {
        encoding: "utf8",
        env,
      }).trim();
      return require(join(globalRoot, "playwright"));
    } catch {
      throw initialError;
    }
  }
}
const { chromium } = loadPlaywright();
const measure = readFileSync(new URL("../skills/FrontendCraft/Tools/Measure.js", import.meta.url), "utf8");

let browser;

before(async () => {
  browser = await chromium.launch({ executablePath: process.env.FRONTENDCRAFT_CHROMIUM });
});

after(async () => {
  if (browser) await browser.close();
});

async function withPage(context, options = {}) {
  const browserContext = await browser.newContext(options);
  context.after(() => browserContext.close());
  return browserContext.newPage();
}

const measurePage = (page, target = "document") =>
  page.evaluate(`JSON.parse((${measure})(${target}))`);

function grid(group) {
  const cards = [1, 2, 3].map((number) => `<article><h2>${group} ${number}</h2>
    <p>One short description for this item.</p><a href="#results">Read more</a></article>`);
  return `<section class="grid" id="${group}">${cards.join("")}</section>`;
}

const fixture = `<!doctype html><meta charset="utf-8"><style>
  main { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
  .grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
  article { height: 210px; position: relative; }
  article a { display: block; position: absolute; bottom: 10px; }
  #B article a { bottom: 36px; }
  #enter { opacity: 0; transition: opacity 200s; }
  #deferred { content-visibility: auto; contain-intrinsic-size: auto 250px; }
</style>
<h1>Measurement fixture</h1>
<main>${grid("A")}${grid("B")}</main>
<section id="enter"><h4 style="font-family:Revealed">Revealed heading</h4></section>
<div style="opacity:0"><h6 style="font-family:Invisible;color:#ddd">Hidden by ancestor</h6></div>
<div style="height:3600px"></div>
<section id="deferred"><p id="results" style="font-family:Deferred">Deferred detail</p>
  <input aria-label="Deferred input"></section>
<div style="height:900px"></div>`;

test("measures settled, rendered content in native and auto-unwrapped framed previews", { timeout: 30000 }, async (context) => {
  const directory = mkdtempSync(join(tmpdir(), "frontendcraft preview "));
  const routeDirectory = join(directory, "catalog");
  mkdirSync(routeDirectory);
  writeFileSync(join(routeDirectory, "index.html"), fixture);
  const preview = await startPreviewServer(directory, { port: 0 });
  context.after(async () => {
    await preview.stop();
    rmSync(directory, { recursive: true, force: true });
  });

  const page = await withPage(context, { viewport: { width: 1440, height: 900 } });
  const base = preview.siteUrl.origin;

  await page.goto(base + "/catalog/");
  await page.evaluate(() => {
    const entrance = document.getElementById("enter");
    entrance.style.opacity = "1";
    getComputedStyle(entrance).opacity;
  });
  const desktop = await measurePage(page);
  assert.equal(desktop.viewport, "1440x900");
  assert.equal(desktop.coverage.framed, false);
  assert.equal(desktop.transitionsFinished, 1);
  assert.equal(desktop.fontFamilies.Revealed, 1);
  assert.equal(desktop.fontFamilies.Invisible, undefined);
  assert.equal(desktop.fontFamilies.Deferred, undefined);
  assert.ok(desktop.coverage.deferredElements >= 2);
  assert.equal(desktop.fields.total, 0);
  assert.equal(desktop.cards.checked, 6);
  assert.deepEqual(desktop.cards.footerMisaligned, []);
  await page.locator("#B article a").first().evaluate((action) => { action.style.bottom = "10px"; });
  const misaligned = (await measurePage(page)).cards.footerMisaligned;
  assert.equal(misaligned.length, 1);
  assert.match(misaligned[0], /"B 1", "B 2", "B 3"/);

  await page.evaluate(async () => {
    window.scrollTo(0, document.getElementById("deferred").offsetTop);
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  });
  const scrolled = await measurePage(page);
  assert.ok(scrolled.coverage.scrollY > 0);
  assert.equal(scrolled.coverage.deferredElements, 0);
  assert.equal(scrolled.fontFamilies.Deferred, 1);
  assert.equal(scrolled.fields.total, 1);

  await page.setViewportSize({ width: 390, height: 844 });
  assert.equal((await measurePage(page)).viewport, "390x844");
  await page.setViewportSize({ width: 1440, height: 900 });

  const route = "/catalog?sort=name&view=%2B%26#results";
  const framed = preview.frameUrl(route);
  assert.equal(framed.searchParams.get("path"), route);
  await page.goto(framed.href);
  const target = `#${PREVIEW_FRAME_ID}`;
  await page.frameLocator(target).locator("h1").waitFor();
  assert.equal(page.frames()[1].url(), base + route.replace("/catalog?", "/catalog/?"));

  // Measure.js auto-unwraps #frontendcraft-preview when invoked on the host document.
  const autoFramed = await measurePage(page);
  assert.equal(autoFramed.viewport, "390x844");
  assert.equal(autoFramed.coverage.framed, true);

  // Explicit contentDocument argument remains supported for backwards compatibility.
  const explicitFramed = await measurePage(page, `document.querySelector("${target}").contentDocument`);
  assert.equal(explicitFramed.viewport, "390x844");
  assert.equal(explicitFramed.coverage.framed, false);
});

test("checks group opacity and reports unsupported paint for manual review", { timeout: 30000 }, async (context) => {
  const page = await withPage(context);
  await page.setContent(`<!doctype html><style>html { background: white; color: black; }</style>
    <p style="color:#ccc">Gray control</p>
    <div style="opacity:.2"><p>Black under opacity</p></div>
    <div style="opacity:.2;background:black;color:white"><p>White on translucent group</p></div>
    <div style="opacity:.4"><div style="opacity:.5"><p>Nested opacity</p></div></div>
    <div style="background:linear-gradient(white, gray)"><p>Gradient behind text</p>
      <p style="background:white;color:black">Opaque coverage</p></div>
    <p style="filter:invert(1)">Filtered text</p>
    <p style="font-size:24px;color:#8a8a8a">Large text passing 3:1</p>
    <p style="background:linear-gradient(black,gray);-webkit-background-clip:text;background-clip:text;color:transparent">Clipped text</p>`);
  const { contrast } = await measurePage(page);
  assert.equal(contrast.fails, 4);
  for (const sample of ["Gray control", "Black under opacity", "White on translucent group", "Nested opacity"]) {
    assert.ok(contrast.sample.includes(`1.61 16px "${sample}"`), contrast.sample.join("\n"));
  }
  assert.equal(contrast.unknownOverImages, 1);
  assert.deepEqual(contrast.manualReview.reasons, {
    "image or gradient": 1,
    filter: 1,
    "background clipped to text": 1,
  });

  await page.setContent('<style>body{opacity:.2;color:white;background:black}</style><p>Canvas background</p>');
  const canvas = (await measurePage(page)).contrast;
  assert.equal(canvas.fails, 0);
  assert.deepEqual(canvas.manualReview.reasons, { "document canvas background": 1 });
});

test("distinguishes unavailable, resolved, and ambiguous fonts", { timeout: 30000 }, async (context) => {
  const page = await withPage(context);
  await page.setContent(`<!doctype html>
    <h1 style='font-family:"FrontendCraft, Absent Font",serif'>Wide, unmistakable headline</h1>
    <main><p style="font-family:monospace,serif">Extended font sample for width evidence</p></main>`);
  const report = await measurePage(page);
  assert.equal(report.fontFamilies["FrontendCraft, Absent Font"], 1);
  const { headline, body } = report.renderedFont;
  assert.equal(headline.declared, "FrontendCraft, Absent Font");
  assert.equal(headline.rendering, "FALLBACK", headline.widths);
  assert.equal(body.rendering, "declared font", body.widths);
  await page.locator("p").evaluate((element) => { element.style.fontFamily = "serif, serif"; });
  const { body: ambiguous } = (await measurePage(page)).renderedFont;
  assert.equal(ambiguous.rendering, "unclear", ambiguous.widths);
  assert.equal(await page.locator("h1 span, p span").count(), 0, "font probes are removed");
});

test("records the motion preference and supports audit evidence with page JavaScript off", { timeout: 30000 }, async (context) => {
  const page = await withPage(context, { reducedMotion: "no-preference" });
  const content = `<!doctype html><style>
    @layer effects {
      h1 { transition: all 0s, opacity .2s; }
      @media (prefers-reduced-motion: reduce) { h1 { transition: none; } }
    }
    </style><h1>Readable without scripts</h1>
    <script>document.querySelector("h1").textContent = "Enhanced by script";</script>`;
  await page.setContent(content);
  const normal = await measurePage(page);
  assert.equal(normal.coverage.reducedMotion, false);
  assert.equal(normal.reducedMotionRule, true);
  assert.equal(normal.transitionAll, 0);
  assert.equal(await page.locator("h1").textContent(), "Enhanced by script");

  await page.emulateMedia({ reducedMotion: "reduce" });
  assert.equal((await measurePage(page)).coverage.reducedMotion, true);
  assert.equal(await page.locator("h1").evaluate((element) => getComputedStyle(element).transitionProperty), "none");
  await page.addStyleTag({ content: "@media (prefers-reduced-motion: no-preference) { h1 { opacity: .5; } }" });
  await page.locator("style").first().evaluate((style) => { style.remove(); });
  assert.equal((await measurePage(page)).reducedMotionRule, true);

  const noScript = await withPage(context, { javaScriptEnabled: false });
  await noScript.setContent(content);
  assert.equal(await noScript.locator("h1").textContent(), "Readable without scripts");
});

test("reports clipped decorations, stranded card actions, landmarks, fields, images, touch targets, and copy flags", { timeout: 30000 }, async (context) => {
  const page = await withPage(context, { viewport: { width: 1280, height: 800 } });
  await page.setContent(`<!doctype html><meta charset="utf-8"><style>
    .band { position: relative; width: 400px; overflow-x: clip; }
    .band::before { content: ""; position: absolute; width: 900px; height: 20px; left: -100px; }
    .tiny { font-size: 11px; }
    .small-btn { width: 28px; height: 28px; display: inline-block; }
    .big-btn, input { min-width: 48px; min-height: 48px; display: inline-block; }
  </style>
  <header><nav><a class="big-btn" href="#main">Home</a></nav></header>
  <main id="main">
    <h1>Audit coverage</h1>
    <h3>Skipped heading level</h3>
    <p class="tiny">Small above fold — copy →</p>
    <p>Running text with an <a href="#inline">inline link</a> stays exempt.</p>
    <button class="small-btn">Go</button>
    <section class="band" id="hero-band"><p>Clipped band</p></section>
    <form>
      <label>Named <input type="text"></label>
      <input type="email">
    </form>
    <img src="data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs=">
    <section class="cards">
      <article class="item">
        <h2>Card One</h2>
        <a class="big-btn" href="#one">Act early</a>
        <p>This description sits underneath the stranded action link.</p>
      </article>
      <article class="item">
        <h2>Card Two</h2>
        <p>This description sits properly above its action link.</p>
        <a class="big-btn" href="#two">Act later</a>
      </article>
      <article class="item">
        <h2>Card Three</h2>
        <p>Another description sitting properly above its action link.</p>
        <a class="big-btn" href="#three">Act last</a>
      </article>
    </section>
  </main>
  <footer><p>Footer note</p></footer>`);

  const report = await measurePage(page);
  assert.deepEqual(report.landmarks, ["header", "nav", "main", "footer"]);
  assert.equal(report.headings.h1, 1);
  assert.equal(report.headings.skippedLevels, 1);
  assert.equal(report.clippedDecoration.length, 1);
  assert.match(report.clippedDecoration[0], /section#hero-band\.band \(overflow: clip\)/);
  assert.equal(report.smallAboveFold.count, 1);
  assert.equal(report.fields.total, 2);
  assert.equal(report.fields.unlabeled, 1);
  assert.equal(report.images.total, 1);
  assert.equal(report.images.noAlt, 1);
  assert.equal(report.images.noSize, 1);
  assert.equal(report.touchTargets.under44, 1);
  assert.match(report.touchTargets.sample[0], /"Go"/);
  assert.equal(report.cards.checked, 3);
  assert.equal(report.cards.strandedCount, 1);
  assert.match(report.cards.strandedAction[0], /"Card One": "Act early" above the description/);
  assert.equal(report.emDashes, 1);
  assert.equal(report.arrowSuffixes, 1);
});

test("reports rendered search, structured data, crawlable link, and above-fold lazy image evidence", { timeout: 30000 }, async (context) => {
  const page = await withPage(context, { viewport: { width: 1280, height: 800 } });
  await page.setContent(`<!doctype html><html lang="en"><head>
    <meta charset="utf-8">
    <title>Daypacks | Northwind Gear</title>
    <meta name="description" content="Weather-sealed daypacks tested in the Cascades.">
    <meta name="robots" content="index,follow">
    <link rel="canonical" href="https://northwind-gear.example/packs/daypacks/">
    <script type="application/ld+json">
      {"@context":"https://schema.org","@graph":[{"@type":"BreadcrumbList"},{"@type":"FAQPage"},{"@type":"Quiz"},{"@type":"Occupation"}]}
    </script>
    <script type="application/ld+json">{ invalid json</script>
  </head><body>
    <main>
      <h1>Daypacks</h1>
      <img src="data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs=" width="600" height="400" loading="lazy" alt="Hero pack">
      <img src="data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs=" width="200" height="200" fetchpriority="high" alt="Badge">
      <a href="/products/ridge-24l/">Ridge 24L</a>
      <a href="#">Empty hash link</a>
      <a href="javascript:void(0)">JS void link</a>
      <button onclick="location.href='/products/cascade-28l/'">View product</button>
      <canvas width="300" height="150"></canvas>
    </main>
  </body></html>`);

  const { search } = await measurePage(page);
  assert.equal(search.title, "Daypacks | Northwind Gear");
  assert.equal(search.metaDescriptionCount, 1);
  assert.equal(search.metaDescription, "Weather-sealed daypacks tested in the Cascades.");
  assert.deepEqual(search.canonicals, ["https://northwind-gear.example/packs/daypacks/"]);
  assert.deepEqual(search.robotsMeta, ["index,follow"]);
  assert.equal(search.jsonLd.count, 2);
  assert.deepEqual(search.jsonLd.types, ["BreadcrumbList", "FAQPage", "Quiz", "Occupation"]);
  assert.deepEqual(search.jsonLd.retiredRichResultTypes, ["FAQPage", "Quiz", "Occupation"]);
  assert.equal(search.jsonLd.invalid.length, 1);
  assert.equal(search.links.crawlable, 1);
  assert.equal(search.links.nonCrawlable, 2);
  assert.equal(search.links.jsNavButtons, 1);
  assert.match(search.links.jsNavSample[0], /"View product"/);
  assert.equal(search.lcpImages.aboveFold, 2);
  assert.equal(search.lcpImages.lazyAboveFold, 1);
  assert.equal(search.lcpImages.highPriority, 1);
  assert.equal(search.visibleCanvases, 1);
});
