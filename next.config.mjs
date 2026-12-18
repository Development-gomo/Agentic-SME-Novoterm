/** @type {import('next').NextConfig} */

import path from "node:path";
import { fileURLToPath } from "node:url";

// Bundling and serverless file tracing start from this app's own folder.
// Added in December 2026, when this package was built in a subfolder of the
// repository next to an older package with its own package-lock.json (Next.js
// then picked the wrong folder as the workspace root). Since 2026-12-18 the
// package is at the repository root again; the setting keeps builds correct
// if a release is ever prepared in a subfolder.
const APP_ROOT = path.dirname(fileURLToPath(import.meta.url));

// RFC 8288 Link header pointing agents to the RFC 9727 API catalog, the
// OpenAPI description and the ARD manifest. www.novoterm.se sets the same
// header on its own pages; responses proxied from here keep this deployment's
// headers, so it is set here too. Not applied to /agent/md/* (each page sends
// its own canonical Link) or /.well-known/api-catalog (sends its own Link).
const DISCOVERY_LINK = [
  '<https://www.novoterm.se/.well-known/api-catalog>; rel="api-catalog"',
  '<https://www.novoterm.se/openapi.json>; rel="service-desc"; type="application/vnd.oai.openapi+json"',
  '<https://www.novoterm.se/.well-known/ard.json>; rel="ard"; type="application/json"',
].join(", ");

const PAGE_VARY = "rsc, next-router-state-tree, next-router-prefetch, next-router-segment-prefetch, Accept-Encoding";

const LINK_HEADER_PATHS = [
  "/agent",
  "/agent/mcp",
  "/agent/v1/:file*",
  "/llms.txt",
  "/llms-full.txt",
  "/ai.txt",
  "/api-catalog.json",
  "/openapi.json",
  "/mcp/tools",
  "/mcp/health",
  "/.well-known/ard.json",
  "/.well-known/mcp/server-card.json",
  "/.well-known/mcp.json",
];

const nextConfig = {
  turbopack: { root: APP_ROOT },
  outputFileTracingRoot: APP_ROOT,
  async rewrites() {
    return [
      // Advertised endpoint is /mcp; the route lives at app/mcp/[transport]/route.ts
      // so mcp-handler's Streamable HTTP transport resolves to /mcp/mcp internally.
      { source: "/mcp", destination: "/mcp/mcp" },
    ];
  },
  async headers() {
    return [
      // Every response says it varies by Accept-Encoding. On Vercel the CDN
      // compresses responses, but this app's responses carried no such Vary,
      // so the main site's cache in front of the rewrites stored whichever
      // encoding it fetched first and served it to every client — in Dec 2026
      // https://www.novoterm.se/llms.txt was gzip even for clients that ask
      // for no compression (Accept-Encoding: identity), i.e. unreadable bytes.
      { source: "/:path*", headers: [{ key: "Vary", value: "Accept-Encoding" }] },
      // The two HTML pages: Next.js sets its own Vary on pages (router
      // headers); give the full list so the result is right whether the
      // platform merges this header with Next.js's or replaces it.
      ...["/agent", "/agent/mcp"].map((source) => ({ source, headers: [{ key: "Vary", value: PAGE_VARY }] })),
      ...LINK_HEADER_PATHS.map((source) => ({ source, headers: [{ key: "Link", value: DISCOVERY_LINK }] })),
    ];
  },
};

export default nextConfig;
