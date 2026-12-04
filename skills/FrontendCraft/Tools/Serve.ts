#!/usr/bin/env bun
// Serve a static folder on 127.0.0.1 and offer a fixed-size viewport frame,
// so browser tools that cannot resize their window can still check mobile layout.
//
//   bun|node Serve.ts <folder> [port]
//   bun|node Serve.ts --frame-url <page-url> [width] [height]

import { realpathSync } from "node:fs";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { extname, resolve, sep } from "node:path";
import { readFile, stat } from "node:fs/promises";
import { fileURLToPath } from "node:url";

export const PREVIEW_FRAME_ID = "frontendcraft-preview";
export const PREVIEW_FRAME_PATH = "/__frame";
export const DEFAULT_FRAME_WIDTH = 390;
export const DEFAULT_FRAME_HEIGHT = 844;
export const DEFAULT_PORT = 4173;

const MIN_DIMENSION = 200;
const MAX_DIMENSION = 4000;

const CONTENT_TYPES: Record<string, string> = {
  ".avif": "image/avif",
  ".css": "text/css; charset=utf-8",
  ".gif": "image/gif",
  ".html": "text/html; charset=utf-8",
  ".ico": "image/x-icon",
  ".jpeg": "image/jpeg",
  ".jpg": "image/jpeg",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".map": "application/json; charset=utf-8",
  ".md": "text/markdown; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".mp4": "video/mp4",
  ".otf": "font/otf",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".ttf": "font/ttf",
  ".txt": "text/plain; charset=utf-8",
  ".wasm": "application/wasm",
  ".webm": "video/webm",
  ".webmanifest": "application/manifest+json; charset=utf-8",
  ".webp": "image/webp",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".xml": "application/xml; charset=utf-8",
};

export interface FrameDimensions {
  width?: number | string | null;
  height?: number | string | null;
}

export interface PreviewServer {
  root: string;
  port: number;
  siteUrl: URL;
  mobileUrl: URL;
  frameUrl(routeOrUrl: string | URL, dimensions?: FrameDimensions): URL;
  stop(): Promise<void>;
}

const pagePath = (page: URL): string => page.pathname + page.search + page.hash;

const parsePort = (value: number | string | undefined, fallback = DEFAULT_PORT): number => {
  if (value === undefined) return fallback;
  if (typeof value === "string" && value.trim() === "") {
    throw new Error(`invalid port: ${value}`);
  }
  const port = Number(value);
  if (!Number.isInteger(port) || port < 0 || port > 65535) {
    throw new Error(`invalid port: ${value}`);
  }
  return port;
};

const parseDimension = (value: number | string | null | undefined, fallback: number): number => {
  if (value === null || value === undefined || value === "") return fallback;
  const size = Number(value);
  return Number.isInteger(size) && size >= MIN_DIMENSION && size <= MAX_DIMENSION ? size : fallback;
};

const escapeAttr = (value: string): string =>
  value.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

// Single validator for both CLI --frame-url and HTTP /__frame requests.
function parseSafeLoopbackPage(raw: string | URL, base?: URL): URL | null {
  let page: URL;
  if (raw instanceof URL) {
    page = raw;
  } else if (base) {
    if (!raw.startsWith("/") || !URL.canParse(raw, base)) return null;
    page = new URL(raw, base);
    if (page.origin !== base.origin) return null;
  } else {
    if (!raw || !URL.canParse(raw)) return null;
    page = new URL(raw);
  }
  if (
    page.protocol !== "http:" ||
    page.hostname !== "127.0.0.1" ||
    page.username ||
    page.password ||
    page.pathname.startsWith("//") ||
    page.pathname === PREVIEW_FRAME_PATH
  ) {
    return null;
  }
  return page;
}

export function buildFrameUrl(pageUrl: string | URL, dimensions: FrameDimensions = {}): URL {
  const page = parseSafeLoopbackPage(pageUrl);
  if (!page) {
    throw new Error("Use a page URL from the FrontendCraft static preview server at http://127.0.0.1.");
  }
  const width = parseDimension(dimensions.width, DEFAULT_FRAME_WIDTH);
  const height = parseDimension(dimensions.height, DEFAULT_FRAME_HEIGHT);
  const frame = new URL(PREVIEW_FRAME_PATH, page);
  frame.search = new URLSearchParams({
    w: String(width),
    h: String(height),
    path: pagePath(page),
  }).toString();
  return frame;
}

function renderFramePage(url: URL): Response {
  const w = parseDimension(url.searchParams.get("w"), DEFAULT_FRAME_WIDTH);
  const h = parseDimension(url.searchParams.get("h"), DEFAULT_FRAME_HEIGHT);
  const target = url.searchParams.get("path") ?? "/";
  const page = parseSafeLoopbackPage(target, url);
  const path = page ? pagePath(page) : "/";
  const html = `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><title>${w}x${h} frame</title>
<style>html,body{margin:0;background:#8a8f98}body{display:grid;place-items:start center;padding:16px}
iframe{width:${w}px;height:${h}px;border:0;background:#fff;box-shadow:0 0 0 1px #0004}</style></head>
<body><iframe id="${PREVIEW_FRAME_ID}" src="${escapeAttr(path)}" title="Page at ${w} by ${h}"></iframe></body></html>`;
  return new Response(html, { headers: { "content-type": "text/html; charset=utf-8" } });
}

type LookupHit = { file: string } | { redirect: string } | null;

async function lookupFile(root: string, pathname: string): Promise<LookupHit> {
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

async function fileResponse(filePath: string): Promise<Response> {
  const bytes = await readFile(filePath);
  const contentType = CONTENT_TYPES[extname(filePath).toLowerCase()] ?? "application/octet-stream";
  return new Response(bytes, {
    headers: { "cache-control": "no-store", "content-type": contentType },
  });
}

export function createPreviewHandler(rootDir: string): (req: Request) => Promise<Response> {
  const root = resolve(rootDir);
  return async (req: Request): Promise<Response> => {
    const url = new URL(req.url);
    if (url.pathname === PREVIEW_FRAME_PATH) return renderFramePage(url);
    const hit = await lookupFile(root, url.pathname);
    if (!hit) return new Response("Not found", { status: 404 });
    if ("redirect" in hit) {
      // One leading slash only, so "//host/" can never become a redirect to another site.
      const location = hit.redirect.replace(/^\/+/, "/") + url.search;
      return new Response(null, { status: 301, headers: { location } });
    }
    return fileResponse(hit.file);
  };
}

export async function startPreviewServer(
  rootDir: string,
  options: { port?: number } = {},
): Promise<PreviewServer> {
  const root = resolve(rootDir);
  const port = parsePort(options.port, DEFAULT_PORT);
  if (!(await stat(root).catch(() => null))?.isDirectory()) {
    throw new Error(`not a folder: ${root}`);
  }

  const handleRequest = createPreviewHandler(root);
  let actualPort = port;
  const server = createServer((req, res) => {
    void (async () => {
      try {
        const rawUrl = req.url || "/";
        if (!rawUrl.startsWith("/")) {
          res.writeHead(400, { "content-type": "text/plain; charset=utf-8" });
          res.end("Bad request");
          return;
        }
        const request = new Request(`http://127.0.0.1:${actualPort}${rawUrl}`, { method: req.method });
        const response = await handleRequest(request);
        const headers: Record<string, string> = {};
        response.headers.forEach((value, key) => {
          headers[key] = value;
        });
        res.writeHead(response.status, headers);
        if (response.body) {
          const buffer = Buffer.from(await response.arrayBuffer());
          res.end(buffer);
        } else {
          res.end();
        }
      } catch {
        if (!res.headersSent) {
          res.writeHead(500, { "content-type": "text/plain; charset=utf-8" });
        }
        res.end("Internal server error");
      }
    })();
  });
  await new Promise<void>((resolveListen, rejectListen) => {
    server.once("error", rejectListen);
    server.listen(port, "127.0.0.1", () => {
      server.off("error", rejectListen);
      resolveListen();
    });
  });
  actualPort = (server.address() as AddressInfo).port;
  const stopServer = () =>
    new Promise<void>((resolveClose, rejectClose) => {
      server.close((error) => (error ? rejectClose(error) : resolveClose()));
    });

  const siteUrl = new URL(`http://127.0.0.1:${actualPort}/`);
  const frameUrl = (routeOrUrl: string | URL, dimensions?: FrameDimensions) => {
    const resolved =
      routeOrUrl instanceof URL
        ? routeOrUrl
        : routeOrUrl.startsWith("/")
          ? new URL(routeOrUrl, siteUrl)
          : routeOrUrl;
    return buildFrameUrl(resolved, dimensions);
  };

  return {
    root,
    port: actualPort,
    siteUrl,
    mobileUrl: buildFrameUrl(siteUrl),
    frameUrl,
    stop: stopServer,
  };
}

async function runCli(argv: string[]): Promise<number | null> {
  const [command, ...rest] = argv;
  if (!command || command === "--help" || command === "-h") {
    console.log("usage: bun|node Serve.ts <folder> [port]   (default: 4173, use 0 for a free port)");
    console.log("       bun|node Serve.ts --frame-url <page-url> [width] [height]");
    return command ? 0 : 1;
  }

  if (command === "--frame-url") {
    const [pageUrlArg, widthArg, heightArg] = rest;
    try {
      const url = buildFrameUrl(pageUrlArg ?? "", { width: widthArg, height: heightArg });
      console.log(url.href);
      return 0;
    } catch (error) {
      console.error(error instanceof Error ? error.message : String(error));
      return 1;
    }
  }

  const [portArg] = rest;
  try {
    const port = parsePort(portArg, DEFAULT_PORT);
    const preview = await startPreviewServer(command, { port });
    console.log(`serving ${preview.root}`);
    console.log(`site:   ${preview.siteUrl.href}`);
    console.log(`mobile: ${preview.mobileUrl.href}`);
    return null; // Keep running until terminated.
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    return 1;
  }
}

const isMain = (() => {
  if (typeof import.meta.main === "boolean") return import.meta.main;
  if (!process.argv[1]) return false;
  const canonical = (p: string) => {
    try {
      return realpathSync(p);
    } catch {
      return resolve(p);
    }
  };
  const invoked = canonical(process.argv[1]);
  const self = canonical(fileURLToPath(import.meta.url));
  return process.platform === "win32"
    ? invoked.toLowerCase() === self.toLowerCase()
    : invoked === self;
})();

if (isMain) {
  const code = await runCli(process.argv.slice(2));
  if (code !== null) process.exit(code);
}
