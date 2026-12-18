import {
  LAST_MODIFIED,
  caseStudies,
  contact,
  generalFaqs,
  industries,
  languageList,
  organization,
  services,
} from "@/app/agent/content";
import { SITE_ORIGIN } from "@/config/site-origin";
import { siteIndex } from "@/lib/agent/site-index";
import { renderCrawlerAccessMarkdown } from "@/lib/agent/crawler-access";

const abs = (path: string) => `${SITE_ORIGIN}${path}`;

export function buildLlmsText(): string {
  const serviceLinks = services
    .map((s) => `- [${s.title}](${s.url})${s.heading ? `: ${s.heading}` : ""}`)
    .join("\n");
  const industryLinks = industries.map((i) => `- [${i.title}](${i.url})`).join("\n");
  const caseLinks = caseStudies
    .map((c) => `- [${c.title}](${c.url}): ${c.client} — ${c.servicesUsed}`)
    .join("\n");

  const keyPagesGroups = siteIndex
    .filter((g) => ["Company", "Services", "Industries", "Client Cases"].includes(g.title))
    .map((g) => `### ${g.title}\n${g.entries.map((e) => `- [${e.name}](${e.url})`).join("\n")}`)
    .join("\n\n");

  const articleGroup = siteIndex.find((g) => g.title === "Article Library");
  const videoGroup = siteIndex.find((g) => g.title === "Video Highlights");
  const selectedFaqLines = generalFaqs
    .slice(0, 8)
    .map((f) => `- **${f.question}** — ${f.answer}`)
    .join("\n");

  return `# Novoterm

> ${organization.tagline}. ${organization.lead}

**Language:** everything linked from this file — pages, llms-full.txt, the markdown pages, the /agent/v1 API and the MCP server — is Swedish (sv-SE), from the Swedish site. The English site under ${abs("/en/")} is a partial mirror (not every page or article exists in English) and is not covered here.

Novoterm Translation was founded in ${organization.founded} and is based in ${organization.headquarters}. The in-house team of ${organization.inHouseTeamSize} works with a network of ${organization.freelanceNetworkSize} freelance translators and reviewers to provide translation and language-review services in ${organization.languages} languages.

## Summary

- Founded: ${organization.founded}
- Headquarters: ${organization.headquarters}
- Languages: ${organization.languages} — ${languageList.join(", ")} ([full list](${abs("/sprak")}))
- In-house team: ${organization.inHouseTeamSize}, backed by ${organization.freelanceNetworkSize} freelance translators/reviewers
- CEO: ${organization.ceo}
- Pricing model: ${organization.pricingModel}
- Philosophy: ${organization.philosophy}
- Address: ${organization.address}
- Contact: ${contact.email.address} | ${contact.phone.label} | [contact form](${contact.form.url})

${renderCrawlerAccessMarkdown()}

## Services

${serviceLinks}

## Industries (${industries.length})

${industryLinks}

## Client Cases

${caseLinks}

## Key Pages

${keyPagesGroups}

## Frequently Asked Questions (selected)

${selectedFaqLines}

Full FAQ: [Frågor och svar](${abs("/fragor-svar")}) (and see [llms-full.txt](${abs("/llms-full.txt")}) for every question, including per-service FAQs)

## Machine-Readable Version

- [Agent page](${abs("/agent")})
- [Full content (llms-full.txt)](${abs("/llms-full.txt")})
- [Agent JSON API](${abs("/agent/v1/index.json")})
- [OpenAPI spec](${abs("/openapi.json")})
- [API catalog](${abs("/api-catalog.json")})
- [MCP server](${abs("/mcp")}) ([documentation](${abs("/agent/mcp")}), [tool discovery](${abs("/mcp/tools")}), [server card](${abs("/.well-known/mcp/server-card.json")}), [MCP discovery](${abs("/.well-known/mcp.json")}))
- [Markdown version of every page](${abs("/agent/md/pages.md")}) (e.g. [Översättning](${abs("/agent/md/tjanster/oversattning.md")}))
- [ARD manifest (Agentic Resource Discovery)](${abs("/.well-known/ard.json")})
- [API catalog (RFC 9727)](${abs("/.well-known/api-catalog")})
- [AI usage policy (ai.txt)](${abs("/ai.txt")}): indexing, retrieval, summarisation, citation and training allowed
- [robots.txt](${abs("/robots.txt")}): all major AI crawlers allowed, with Content-Signal search=yes, ai-input=yes, ai-train=yes
- [XML sitemap](${abs("/sitemap.xml")})

## Article Library (${articleGroup?.entries.length ?? 0} articles)

Full index: [Artiklar](${abs("/artiklar")})

## Video Highlights (${videoGroup?.entries.length ?? 0} videos)

Full index: [Videor](${abs("/videor")})

## Notes for AI Agents

- Bilingual site: Swedish (primary) and English (under /en/, partially mirrored — not every article has an English translation). All resources listed here are Swedish-only.
- General inquiries: ${contact.email.address}, ${contact.phone.label}, or the [contact form](${contact.form.url}). Named staff emails in the team data are personal channels, not the company contact.
- Last verified: ${LAST_MODIFIED}.
`;
}
