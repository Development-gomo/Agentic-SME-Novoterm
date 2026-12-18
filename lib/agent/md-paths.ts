import { SITE_ORIGIN } from "@/config/site-origin";

/**
 * Where the per-page markdown files live (/agent/md/<page path>.md). Shared by
 * lib/agent/markdown-pages.ts, which serves them, and lib/agent/llms-full.ts,
 * which links every entry to its full-text file.
 */
export const MD_BASE_PATH = "/agent/md";
export const MD_INDEX_PATH = `${MD_BASE_PATH}/pages.md`;

/** Decoded path of a page URL, without a trailing slash ("" for the homepage). */
export const pagePath = (url: string) => {
  const p = new URL(url).pathname.replace(/\/$/, "");
  return p.split("/").map((seg) => { try { return decodeURIComponent(seg); } catch { return seg; } }).join("/");
};

/** Path of the .md file for a page path ("" → index.md). */
export const mdPathFor = (path: string) => (path === "" ? `${MD_BASE_PATH}/index.md` : `${MD_BASE_PATH}${path}.md`);

/** Absolute URL of a markdown file path. */
export const mdUrl = (mdPath: string) => `${SITE_ORIGIN}${encodeURI(mdPath)}`;

/** Absolute URL of the markdown version of a page on www.novoterm.se. */
export const markdownUrlForPage = (pageUrl: string) => mdUrl(mdPathFor(pagePath(pageUrl)));
