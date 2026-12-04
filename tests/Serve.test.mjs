import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import {
  DEFAULT_FRAME_HEIGHT,
  DEFAULT_FRAME_WIDTH,
  PREVIEW_FRAME_ID,
  buildFrameUrl,
  createPreviewHandler,
  startPreviewServer,
} from "../skills/FrontendCraft/Tools/Serve.ts";

const servePath = fileURLToPath(new URL("../skills/FrontendCraft/Tools/Serve.ts", import.meta.url));

function makeSite(context) {
  const root = mkdtempSync(join(tmpdir(), "frontendcraft serve "));
  context.after(() => rmSync(root, { recursive: true, force: true }));
  writeFileSync(join(root, "index.html"), "<h1>Home</h1>");
  mkdirSync(join(root, "catalog"));
  writeFileSync(join(root, "catalog", "index.html"), "<h1>Catalog</h1>");
  writeFileSync(join(root, "style.css"), "body { color: black; }");
  writeFileSync(join(root, "hero.avif"), "avif-bytes");
  writeFileSync(join(root, "module.wasm"), "wasm-bytes");
  writeFileSync(join(root, "notes.md"), "# Notes");
  return root;
}

test("serves files, redirects bare directories with query strings, and guards against traversal and open redirects", async (context) => {
  const root = makeSite(context);
  const handler = createPreviewHandler(root);

  const home = await handler(new Request("http://127.0.0.1:4173/"));
  assert.equal(home.status, 200);
  assert.equal(home.headers.get("cache-control"), "no-store");
  assert.equal(await home.text(), "<h1>Home</h1>");

  const dirRedirect = await handler(new Request("http://127.0.0.1:4173/catalog?sort=name"));
  assert.equal(dirRedirect.status, 301);
  assert.equal(dirRedirect.headers.get("location"), "/catalog/?sort=name");

  // Multiple leading slashes must collapse to a single slash so it cannot redirect off-origin.
  const doubleSlash = await handler(new Request("http://127.0.0.1:4173//catalog?x=1"));
  assert.equal(doubleSlash.status, 301);
  assert.equal(doubleSlash.headers.get("location"), "/catalog/?x=1");

  const traversal = await handler(new Request("http://127.0.0.1:4173/%2e%2e/etc/passwd"));
  assert.equal(traversal.status, 404);

  const malformed = await handler(new Request("http://127.0.0.1:4173/%ZZ"));
  assert.equal(malformed.status, 404);

  const missing = await handler(new Request("http://127.0.0.1:4173/does-not-exist.html"));
  assert.equal(missing.status, 404);
});

test("validates frame URLs, clamps invalid dimensions, prevents frame recursion, and escapes iframe src", async (context) => {
  const root = makeSite(context);
  const handler = createPreviewHandler(root);

  const built = buildFrameUrl("http://127.0.0.1:4173/catalog/?sort=name&view=%2B%26#results", {
    width: 430,
    height: 932,
  });
  assert.equal(built.pathname, "/__frame");
  assert.equal(built.searchParams.get("w"), "430");
  assert.equal(built.searchParams.get("h"), "932");
  assert.equal(built.searchParams.get("path"), "/catalog/?sort=name&view=%2B%26#results");

  const outOfRange = buildFrameUrl("http://127.0.0.1:4173/", { width: 50, height: 99999 });
  assert.equal(outOfRange.searchParams.get("w"), String(DEFAULT_FRAME_WIDTH));
  assert.equal(outOfRange.searchParams.get("h"), String(DEFAULT_FRAME_HEIGHT));

  for (const rejected of [
    "https://127.0.0.1:4173/",
    "http://example.com/",
    "http://user:pass@127.0.0.1:4173/",
    "http://127.0.0.1:4173/__frame?path=/",
    "http://127.0.0.1:4173//evil.example/",
    "not-a-url",
  ]) {
    assert.throws(() => buildFrameUrl(rejected), /http:\/\/127\.0\.0\.1/);
  }

  // Recursive /__frame and protocol-relative targets fall back to "/".
  for (const unsafePath of ["/__frame", "//evil.example/", "https://evil.example/"]) {
    const res = await handler(
      new Request(`http://127.0.0.1:4173/__frame?path=${encodeURIComponent(unsafePath)}`),
    );
    assert.equal(res.status, 200);
    const html = await res.text();
    assert.match(html, new RegExp(`<iframe id="${PREVIEW_FRAME_ID}" src="/"`));
  }

  // Special HTML attribute characters in query/hash are escaped.
  const xssTarget = '/catalog/?q="><script>alert(1)</script>&a=1';
  const escapedRes = await handler(
    new Request(`http://127.0.0.1:4173/__frame?w=400&h=800&path=${encodeURIComponent(xssTarget)}`),
  );
  const escapedHtml = await escapedRes.text();
  assert.ok(!escapedHtml.includes("<script>alert(1)</script>"), escapedHtml);
  assert.ok(escapedHtml.includes("&amp;a=1"), escapedHtml);
  assert.ok(escapedHtml.includes("&quot;") || escapedHtml.includes("%22"), escapedHtml);
});

test("starts and stops a loopback preview server programmatically and rejects bad inputs", async (context) => {
  const root = makeSite(context);
  const preview = await startPreviewServer(root, { port: 0 });
  context.after(() => preview.stop());

  assert.ok(preview.port > 0);
  const res = await fetch(new URL("/style.css", preview.siteUrl));
  assert.equal(res.status, 200);
  assert.equal(res.headers.get("content-type"), "text/css; charset=utf-8");
  assert.equal(await res.text(), "body { color: black; }");

  const avif = await fetch(new URL("/hero.avif", preview.siteUrl));
  assert.equal(avif.headers.get("content-type"), "image/avif");
  const wasm = await fetch(new URL("/module.wasm", preview.siteUrl));
  assert.equal(wasm.headers.get("content-type"), "application/wasm");
  const md = await fetch(new URL("/notes.md", preview.siteUrl));
  assert.equal(md.headers.get("content-type"), "text/markdown; charset=utf-8");

  // Spoofed Host header cannot break URL parsing or hijack loopback origin.
  const spoofedHost = await fetch(new URL("/style.css", preview.siteUrl), {
    headers: { host: "bad host:invalid" },
  });
  assert.equal(spoofedHost.status, 200);

  const framed = preview.frameUrl("/catalog/?page=2");
  const frameRes = await fetch(framed);
  assert.equal(frameRes.status, 200);
  assert.match(await frameRes.text(), /src="\/catalog\/\?page=2"/);

  await assert.rejects(() => startPreviewServer(join(root, "missing")), /not a folder/);
  await assert.rejects(() => startPreviewServer(root, { port: 70000 }), /invalid port/);
  await assert.rejects(() => startPreviewServer(root, { port: "" }), /invalid port/);
  await assert.rejects(() => startPreviewServer(root, { port: "   " }), /invalid port/);
});

test("CLI adapter supports --frame-url and rejects unsafe URLs", () => {
  const runtimes = [process.execPath];
  if (
    !process.execPath.toLowerCase().includes("bun") &&
    spawnSync("bun", ["--version"], { encoding: "utf8" }).status === 0
  ) {
    runtimes.push("bun");
  }

  for (const runtime of runtimes) {
    const ok = spawnSync(runtime, [servePath, "--frame-url", "http://127.0.0.1:4173/catalog/?a=1#top"], {
      encoding: "utf8",
    });
    assert.equal(ok.status, 0, ok.stderr);
    assert.equal(
      new URL(ok.stdout.trim()).searchParams.get("path"),
      "/catalog/?a=1#top",
    );

    const bad = spawnSync(runtime, [servePath, "--frame-url", "http://example.com/"], {
      encoding: "utf8",
    });
    assert.equal(bad.status, 1);
    assert.match(bad.stderr, /http:\/\/127\.0\.0\.1/);
  }
});
