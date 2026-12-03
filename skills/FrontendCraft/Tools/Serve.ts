#!/usr/bin/env bun
// Serve a static folder on 127.0.0.1 and offer a fixed-size viewport frame,
// so browser tools that cannot resize their window can still check mobile layout.
//
//   bun Serve.ts <folder> [port]
//   bun Serve.ts --frame-url <page-url> [width] [height]

import { resolve, sep } from "node:path";
import { stat } from "node:fs/promises";

const [folderArg, portArg, widthArg, heightArg] = process.argv.slice(2);
if (!folderArg || folderArg === "--help" || folderArg === "-h") {
  console.log("usage: bun Serve.ts <folder> [port]   (default: 4173, use 0 for a free port)");
  console.log("       bun Serve.ts --frame-url <page-url> [width] [height]");
  process.exit(folderArg ? 0 : 1);
}

const defaultWidth = 390;
const defaultHeight = 844;
const dimension = (value: string | null | undefined, fallback: number) => {
  const size = Number(value ?? fallback);
  return Number.isInteger(size) && size >= 200 && size <= 4000 ? size : fallback;
};
const pagePath = (page: URL) => page.pathname + page.search + page.hash;
function frameUrl(page: URL, width = defaultWidth, height = defaultHeight): URL {
  const frame = new URL("/__frame", page);
  frame.search = new URLSearchParams({ w: String(width), h: String(height), path: pagePath(page) }).toString();
  return frame;
}

if (folderArg === "--frame-url") {
  const page = portArg && URL.canParse(portArg) ? new URL(portArg) : null;
  if (!page || page.protocol !== "http:" || page.hostname !== "127.0.0.1" ||
      page.username || page.password || page.pathname.startsWith("//") || page.pathname === "/__frame") {
    console.error("Use a page URL from the FrontendCraft static preview server at http://127.0.0.1.");
    process.exit(1);
  }
  console.log(frameUrl(page, dimension(widthArg, defaultWidth), dimension(heightArg, defaultHeight)).href);
  process.exit(0);
}

const root = resolve(folderArg);
const port = Number(portArg ?? 4173);
if (!Number.isInteger(port) || port < 0 || port > 65535) {
  console.error(`invalid port: ${portArg}`);
  process.exit(1);
}
if (!(await stat(root).catch(() => null))?.isDirectory()) {
  console.error(`not a folder: ${root}`);
  process.exit(1);
}

const escapeAttr = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

function framePage(url: URL): Response {
  const w = dimension(url.searchParams.get("w"), defaultWidth);
  const h = dimension(url.searchParams.get("h"), defaultHeight);
  const target = url.searchParams.get("path") ?? "/";
  const page = target.startsWith("/") && URL.canParse(target, url) ? new URL(target, url) : null;
  const path = page && page.origin === url.origin && !page.pathname.startsWith("//") && page.pathname !== "/__frame"
    ? pagePath(page)
    : "/";
  const html = `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><title>${w}x${h} frame</title>
<style>html,body{margin:0;background:#8a8f98}body{display:grid;place-items:start center;padding:16px}
iframe{width:${w}px;height:${h}px;border:0;background:#fff;box-shadow:0 0 0 1px #0004}</style></head>
<body><iframe id="frontendcraft-preview" src="${escapeAttr(path)}" title="Page at ${w} by ${h}"></iframe></body></html>`;
  return new Response(html, { headers: { "content-type": "text/html; charset=utf-8" } });
}

type Hit = { file: string } | { redirect: string } | null;

async function lookup(pathname: string): Promise<Hit> {
  let decoded: string;
  try {
    decoded = decodeURIComponent(pathname);
  } catch {
    return null;
  }
  const candidate = resolve(root, "." + decoded);
  if (candidate !== root && !candidate.startsWith(root + sep)) return null;
  const info = await stat(candidate).catch(() => null);
  if (info?.isFile()) return { file: candidate };
  if (info?.isDirectory()) {
    // Folder without its trailing slash: redirect so relative links in index.html resolve.
    if (!pathname.endsWith("/")) return { redirect: pathname + "/" };
    const index = resolve(candidate, "index.html");
    if ((await stat(index).catch(() => null))?.isFile()) return { file: index };
  }
  return null;
}

const server = Bun.serve({
  hostname: "127.0.0.1",
  port,
  async fetch(req) {
    const url = new URL(req.url);
    if (url.pathname === "/__frame") return framePage(url);
    const hit = await lookup(url.pathname);
    if (!hit) return new Response("Not found", { status: 404 });
    if ("redirect" in hit) {
      // One leading slash only, so "//host/" can never become a redirect to another site.
      const location = hit.redirect.replace(/^\/+/, "/") + url.search;
      return new Response(null, { status: 301, headers: { location } });
    }
    return new Response(Bun.file(hit.file), { headers: { "cache-control": "no-store" } });
  },
});

console.log(`serving ${root}`);
const site = new URL(`http://127.0.0.1:${server.port}/`);
console.log(`site:   ${site.href}`);
console.log(`mobile: ${frameUrl(site).href}`);
