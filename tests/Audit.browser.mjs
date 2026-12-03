// Run with Playwright, Chromium, and Bun available: node --test tests/Audit.browser.mjs
import assert from "node:assert/strict";
import { execFileSync, spawn } from "node:child_process";
import { once } from "node:events";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createInterface } from "node:readline";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.FRONTENDCRAFT_PLAYWRIGHT_MODULE || "playwright");
const serve = fileURLToPath(new URL("../skills/FrontendCraft/Tools/Serve.ts", import.meta.url));
const measure = readFileSync(new URL("../skills/FrontendCraft/Tools/Measure.js", import.meta.url), "utf8");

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

test("measures settled, rendered content in native and framed previews", { timeout: 30000 }, async (context) => {
  const directory = mkdtempSync(join(tmpdir(), "frontendcraft preview "));
  const routeDirectory = join(directory, "catalog");
  mkdirSync(routeDirectory);
  writeFileSync(join(routeDirectory, "index.html"), fixture);
  const server = spawn("bun", [serve, directory, "0"], { stdio: ["ignore", "pipe", "inherit"] });
  let browser;
  context.after(async () => {
    if (browser) await browser.close();
    if (server.pid && server.exitCode === null && server.signalCode === null) {
      const exited = once(server, "exit");
      server.kill();
      await exited;
    }
    rmSync(directory, { recursive: true, force: true });
  });
  await once(server, "spawn");
  let base;
  for await (const line of createInterface({ input: server.stdout })) {
    base = line.match(/^site:\s+(http:\/\/127\.0\.0\.1:\d+)/)?.[1];
    if (base) break;
  }
  assert.ok(base, "The preview server did not report a URL");
  browser = await chromium.launch({ executablePath: process.env.FRONTENDCRAFT_CHROMIUM });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const report = (document = "document") => page.evaluate(`JSON.parse((${measure})(${document}))`);

  await page.goto(base + "/catalog/");
  await page.evaluate(() => {
    const entrance = document.getElementById("enter");
    entrance.style.opacity = "1";
    getComputedStyle(entrance).opacity;
  });
  const desktop = await report();
  assert.equal(desktop.viewport, "1440x900");
  assert.equal(desktop.transitionsFinished, 1);
  assert.equal(desktop.fontFamilies.Revealed, 1);
  assert.equal(desktop.fontFamilies.Invisible, undefined);
  assert.equal(desktop.fontFamilies.Deferred, undefined);
  assert.ok(desktop.coverage.deferredElements >= 2);
  assert.equal(desktop.fields.total, 0);
  assert.equal(desktop.cards.checked, 6);
  assert.deepEqual(desktop.cards.footerMisaligned, []);
  await page.locator("#B article a").first().evaluate((action) => { action.style.bottom = "10px"; });
  const misaligned = (await report()).cards.footerMisaligned;
  assert.equal(misaligned.length, 1);
  assert.match(misaligned[0], /"B 1", "B 2", "B 3"/);

  await page.evaluate(async () => {
    window.scrollTo(0, document.getElementById("deferred").offsetTop);
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  });
  const scrolled = await report();
  assert.ok(scrolled.coverage.scrollY > 0);
  assert.equal(scrolled.coverage.deferredElements, 0);
  assert.equal(scrolled.fontFamilies.Deferred, 1);
  assert.equal(scrolled.fields.total, 1);

  await page.setViewportSize({ width: 390, height: 844 });
  assert.equal((await report()).viewport, "390x844");
  await page.setViewportSize({ width: 1440, height: 900 });
  const route = "/catalog?sort=name&view=%2B%26#results";
  const framed = execFileSync("bun", [serve, "--frame-url", base + route], { encoding: "utf8" }).trim();
  assert.equal(new URL(framed).searchParams.get("path"), route);
  await page.goto(framed);
  const target = "#frontendcraft-preview";
  await page.frameLocator(target).locator("h1").waitFor();
  assert.equal(page.frames()[1].url(), base + route.replace("/catalog?", "/catalog/?"));
  assert.equal((await report(`document.querySelector("${target}").contentDocument`)).viewport, "390x844");
});

test("checks group opacity and reports unsupported paint for manual review", { timeout: 30000 }, async (context) => {
  const browser = await chromium.launch({ executablePath: process.env.FRONTENDCRAFT_CHROMIUM });
  context.after(() => browser.close());
  const page = await browser.newPage();
  await page.setContent(`<!doctype html><style>html { background: white; color: black; }</style>
    <p style="color:#ccc">Gray control</p>
    <div style="opacity:.2"><p>Black under opacity</p></div>
    <div style="opacity:.2;background:black;color:white"><p>White on translucent group</p></div>
    <div style="opacity:.4"><div style="opacity:.5"><p>Nested opacity</p></div></div>
    <div style="background:linear-gradient(white, gray)"><p>Gradient behind text</p>
      <p style="background:white;color:black">Opaque coverage</p></div>
    <p style="filter:invert(1)">Filtered text</p>`);
  const { contrast } = await page.evaluate(`JSON.parse((${measure})(document))`);
  assert.equal(contrast.fails, 4);
  for (const sample of ["Gray control", "Black under opacity", "White on translucent group", "Nested opacity"]) {
    assert.ok(contrast.sample.includes(`1.61 16px "${sample}"`), contrast.sample.join("\n"));
  }
  assert.equal(contrast.unknownOverImages, 1);
  assert.deepEqual(contrast.manualReview.reasons, { "image or gradient": 1, filter: 1 });
  assert.deepEqual(contrast.manualReview.sample, ['image or gradient "Gradient behind text"', 'filter "Filtered text"']);

  await page.setContent('<style>body{opacity:.2;color:white;background:black}</style><p>Canvas background</p>');
  const canvas = (await page.evaluate(`JSON.parse((${measure})(document))`)).contrast;
  assert.equal(canvas.fails, 0);
  assert.deepEqual(canvas.manualReview.reasons, { "document canvas background": 1 });
});

test("distinguishes unavailable, resolved, and ambiguous fonts", { timeout: 30000 }, async (context) => {
  const browser = await chromium.launch({ executablePath: process.env.FRONTENDCRAFT_CHROMIUM });
  context.after(() => browser.close());
  const page = await browser.newPage();
  await page.setContent(`<!doctype html>
    <h1 style='font-family:"FrontendCraft Absent Font",serif'>Wide, unmistakable headline</h1>
    <main><p style="font-family:monospace,serif">Extended font sample for width evidence</p></main>`);
  const fonts = async () => (await page.evaluate(`JSON.parse((${measure})(document))`)).renderedFont;
  const { headline, body } = await fonts();
  assert.equal(headline.declared, "FrontendCraft Absent Font");
  assert.equal(headline.rendering, "FALLBACK", headline.widths);
  assert.equal(body.rendering, "declared font", body.widths);
  await page.locator("p").evaluate((element) => { element.style.fontFamily = "serif, serif"; });
  const { body: ambiguous } = await fonts();
  assert.equal(ambiguous.rendering, "unclear", ambiguous.widths);
  assert.equal(await page.locator("h1 span, p span").count(), 0, "font probes are removed");
});

test("records the motion preference and supports audit evidence with page JavaScript off", { timeout: 30000 }, async (context) => {
  const browser = await chromium.launch({ executablePath: process.env.FRONTENDCRAFT_CHROMIUM });
  context.after(() => browser.close());
  const page = await browser.newPage({ reducedMotion: "no-preference" });
  const content = `<!doctype html><style>
    @layer effects {
      h1 { transition: all 0s, opacity .2s; }
      @media (prefers-reduced-motion: reduce) { h1 { transition: none; } }
    }
    </style><h1>Readable without scripts</h1>
    <script>document.querySelector("h1").textContent = "Enhanced by script";</script>`;
  await page.setContent(content);
  const report = () => page.evaluate(`JSON.parse((${measure})(document))`);
  const normal = await report();
  assert.equal(normal.coverage.reducedMotion, false);
  assert.equal(normal.reducedMotionRule, true);
  assert.equal(normal.transitionAll, 0);
  assert.equal(await page.locator("h1").textContent(), "Enhanced by script");

  await page.emulateMedia({ reducedMotion: "reduce" });
  assert.equal((await report()).coverage.reducedMotion, true);
  assert.equal(await page.locator("h1").evaluate((element) => getComputedStyle(element).transitionProperty), "none");
  await page.addStyleTag({ content: "@media (prefers-reduced-motion: no-preference) { h1 { opacity: .5; } }" });
  await page.locator("style").first().evaluate((style) => { style.remove(); });
  assert.equal((await report()).reducedMotionRule, true);
  const noScript = await browser.newPage({ javaScriptEnabled: false });
  await noScript.setContent(content);
  assert.equal(await noScript.locator("h1").textContent(), "Readable without scripts");
});
