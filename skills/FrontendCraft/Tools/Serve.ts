#!/usr/bin/env bun
// Serve a static folder on 127.0.0.1 and offer a fixed-size viewport frame,
// so browser tools that cannot resize their window can still check mobile layout.
//
//   bun Serve.ts <folder> [port]
//   open http://127.0.0.1:<port>/                         the site
//   open http://127.0.0.1:<port>/__frame?w=390&h=844&path=/  the site in a 390x844 frame

import { resolve, sep } from "node:path";
import { stat } from "node:fs/promises";

const [folderArg, portArg] = process.argv.slice(2);
if (!folderArg || folderArg === "--help" || folderArg === "-h") {
  console.log("usage: bun Serve.ts <folder> [port]   (port defaults to 4173)");
  process.exit(folderArg ? 0 : 1);
}

const root = resolve(folderArg);
const port = Number(portArg ?? 4173);
if (!Number.isInteger(port) || port < 1 || port > 65535) {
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
  const size = (name: string, fallback: number) => {
    const n = Number(url.searchParams.get(name) ?? fallback);
    return Number.isInteger(n) && n >= 200 && n <= 4000 ? n : fallback;
  };
  const w = size("w", 390);
  const h = size("h", 844);
  const target = url.searchParams.get("path") ?? "/";
  // Only same-origin paths, so the frame cannot be pointed at another site.
  const path = target.startsWith("/") && !target.startsWith("//") ? target : "/";
  const html = `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><title>${w}x${h} frame</title>
<style>html,body{margin:0;background:#8a8f98}body{display:grid;place-items:start center;padding:16px}
iframe{width:${w}px;height:${h}px;border:0;background:#fff;box-shadow:0 0 0 1px #0004}</style></head>
<body><iframe src="${escapeAttr(path)}" title="Page at ${w} by ${h}"></iframe></body></html>`;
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
console.log(`site:   http://127.0.0.1:${server.port}/`);
console.log(`mobile: http://127.0.0.1:${server.port}/__frame?w=390&h=844&path=/`);
