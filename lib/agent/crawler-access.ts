import { LAST_MODIFIED, crawlerAccess, type CrawlerAccess } from "@/app/agent/content";

/**
 * "Crawler access (robots.txt)" — shown near the top of llms.txt,
 * llms-full.txt and /agent (Dec 2026). Every value comes from the live
 * www.novoterm.se/robots.txt as read at the last refresh
 * (scripts/refresh-content.mjs → data/novoterm-content.json crawlerAccess),
 * so this never states a policy the site does not publish.
 */

const SIGNAL_LABELS: Record<string, string> = {
  search: "search indexing",
  "ai-input": "use as input to AI answers (retrieval, grounding)",
  "ai-train": "AI model training",
};

/** "search=yes, ai-input=yes" → [{ key, value, label, allowed }]. */
export function parseContentSignal(signal: string) {
  return signal
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => {
      const [key, value = ""] = part.split("=").map((x) => x.trim());
      return { key, value, label: SIGNAL_LABELS[key] || key, allowed: value.toLowerCase() === "yes" };
    });
}

/** A group may crawl the site unless it is disallowed from "/" without an "Allow: /". */
export const groupStatus = (g: CrawlerAccess["groups"][number]) =>
  g.allow.includes("/") || !g.disallow.includes("/") ? "allowed" : "not allowed";

/** Plain summary lines shared by the text and HTML versions. */
export function crawlerAccessFacts(ca: CrawlerAccess = crawlerAccess) {
  const signals = parseContentSignal(ca.contentSignal);
  const otherGroups = ca.groups.filter((g) => g.userAgents.join() !== ca.aiCrawlers.join());
  const disallow = [...new Set(ca.groups.flatMap((g) => g.disallow))];
  return { signals, otherGroups, disallow };
}

/** Markdown section for llms.txt and llms-full.txt. `heading` is "##" by default. */
export function renderCrawlerAccessMarkdown(heading = "##", ca: CrawlerAccess = crawlerAccess): string {
  const { signals, otherGroups, disallow } = crawlerAccessFacts(ca);
  const items = [
    `- **${ca.aiCrawlersAllowed ? "AI crawlers allowed (`Allow: /`)" : "AI crawlers named"}:** ${ca.aiCrawlers.join(", ")}`,
    ...otherGroups.map((g) => {
      const who = g.userAgents.includes("*") ? "every other crawler (`User-agent: *`)" : g.userAgents.join(", ");
      return `- **${g.heading || "Other crawlers"}:** ${groupStatus(g)} — ${who}`;
    }),
    `- **Content signals:** \`Content-Signal: ${ca.contentSignal}\` — ${signals
      .map((s) => `${s.label} ${s.allowed ? "allowed" : "not allowed"}`)
      .join("; ")}`,
    ...(disallow.length ? [`- **Not crawled:** ${disallow.map((d) => `\`${d}\``).join(", ")}`] : []),
    ...ca.sitemaps.map((u) => `- **Sitemap:** [${u}](${u})`),
  ];
  return [`${heading} Crawler access (robots.txt)`, `From [robots.txt](${ca.url}) (read ${LAST_MODIFIED}):`, items.join("\n")].join("\n\n");
}
