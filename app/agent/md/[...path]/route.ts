import { MD_BASE_PATH, MD_INDEX_PATH, markdownIndex, markdownPage } from "@/lib/agent/markdown-pages";

/**
 * Markdown version of every page: /agent/md/<page path>.md (see
 * lib/agent/markdown-pages.ts), plus the list of all of them at
 * /agent/md/pages.md. Each response names its canonical HTML page in a Link
 * header, so search engines treat the markdown as an alternate, not a duplicate.
 */

// Served by the function (like /llms.txt), not as pre-built static files:
// on Vercel, pre-built outputs get Next.js's own Vary header (router values
// only) in place of "Vary: Accept-Encoding", and the main site's cache in front
// of the rewrites then served Brotli copies of /agent/md/pages.md to clients
// that ask for no compression (seen 2026-12-18). Responses are still cached
// for an hour (Cache-Control below); building a page is a lookup in memory.
export const dynamic = "force-dynamic";

const headers = (extra: Record<string, string> = {}) => ({
  "Content-Type": "text/markdown; charset=utf-8",
  "Content-Language": "sv",
  "Cache-Control": "public, max-age=3600, s-maxage=3600",
  "Access-Control-Allow-Origin": "*",
  Vary: "Accept-Encoding",
  ...extra,
});

export async function GET(_request: Request, context: { params: Promise<{ path: string[] }> }) {
  const { path } = await context.params;
  const mdPath = `${MD_BASE_PATH}/${path.map((s) => { try { return decodeURIComponent(s); } catch { return s; } }).join("/")}`;
  if (mdPath === MD_INDEX_PATH) return new Response(markdownIndex(), { headers: headers() });
  const page = markdownPage(mdPath);
  if (!page) return new Response("Not Found", { status: 404, headers: { "Content-Type": "text/plain; charset=utf-8" } });
  return new Response(page.markdown, { headers: headers({ Link: `<${page.pageUrl}>; rel="canonical"` }) });
}
