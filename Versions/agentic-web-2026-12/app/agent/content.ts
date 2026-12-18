import { SITE_ORIGIN } from "@/config/site-origin";
import { CONTACT_TOOL_ENABLED, CONTACT_TOOL_NAME } from "@/config/features";
import { SITE_CONFIG } from "@/lib/json-ld/config";
import novotermContent from "@/data/novoterm-content.json";

/**
 * Single source of truth for the machine-readable /agent page, the
 * /agent/v1 JSON API, /llms.txt, /llms-full.txt, and the MCP tool registry.
 *
 * The underlying facts in data/novoterm-content.json are all pulled live from
 * novoterm.se's public WordPress REST API (wp-json/wp/v2/{service,industry,
 * case_study,our-team,posts,pages,headless-videos}) by scripts/refresh-content.mjs
 * — read directly from the same CMS fields the live site itself renders, not
 * hand-typed guesses. No API key or Firecrawl is needed for this ongoing
 * refresh; Firecrawl was only used once, during the initial build, to map the
 * site's URL structure before this WP REST pipeline was identified.
 *
 * LAST_MODIFIED is the refresh date. Re-running scripts/refresh-content.mjs
 * re-fetches the CMS data and bumps this value, so freshness is tied to a real
 * verification pass rather than a hand-typed guess.
 */

const abs = (path: string) => `${SITE_ORIGIN}${path}`;

export const PAGE_PUBLISHED = "2026-07-28";
export const SITE_CRAWLED = novotermContent.meta.crawledAt;
export const LAST_MODIFIED = SITE_CRAWLED;

export const AGENT_PATH = "/agent";
export const AGENT_URL = `${SITE_ORIGIN}${AGENT_PATH}`;

export type AgentLink = {
  label: string;
  url: string;
  description?: string;
};

export type Faq = {
  question: string;
  answer: string;
  scope: string;
};

/** A titled block of page content with optional list items (cards, accordion entries, examples). */
export type ContentSection = { heading: string; text: string; items: { title: string; content: string }[] };

export type Service = {
  slug: string;
  title: string;
  url: string;
  heading: string;
  /** Lead text under the page title (hero). */
  heroText: string;
  description: string;
  /** Intro to the benefits block. */
  benefitsIntro: string;
  benefits: { title: string; content: string }[];
  faqs: Faq[];
  /** The 4-step delivery process (Analys/Uppstart/Översättning/Leverans), where present. */
  process: { step: number; tag: string; title: string; description: string }[];
  /** Further content blocks, e.g. the language-review levels or the text-type cards. */
  extraSections: ContentSection[];
};

export type Industry = {
  slug: string;
  title: string;
  url: string;
  heading: string;
  description: string;
  /** Lead text under the page title (hero). */
  heroText: string;
  whyNovoterm: { heading: string; text: string } | null;
  /** Heading and intro of the expertise block. */
  expertiseIntro: string;
  expertise: { title: string; content: string }[];
  whatWeTranslate: { heading: string; text: string } | null;
  documentExamples: string[];
  /** Further intro/heading blocks beyond the first (e.g. authorized translation on the legal page). */
  extraSections: ContentSection[];
  /** The industry page's own FAQ ("Frågor & svar"). */
  faqs: Faq[];
};

export type CaseStudy = {
  slug: string;
  title: string;
  url: string;
  client: string;
  industry: string;
  servicesUsed: string;
  heroHeading: string;
  heroSubheading: string;
  introHeading: string;
  /** The substantive narrative: what was actually delivered for the client. */
  narrative: string;
  /** Short "about the client" sidebar blurb — distinct from, and shorter than, narrative. */
  aboutClient: string;
  /** Heading and intro text of the challenges block. */
  challengeHeading: string;
  challengeText: string;
  challenges: { title: string; content: string }[];
  solution: { heading: string; text: string; cards: { title: string; content: string }[] };
  results: { heading: string; text: string; points: { title: string; content: string }[] };
  /** Client quote shown on the case page, where present. */
  testimonial: { quote: string; author: string; role: string } | null;
  /** Further blocks, e.g. side-by-side translation examples. */
  extraSections: ContentSection[];
};

export type Video = {
  slug: string;
  title: string;
  url: string;
  description: string;
  embedUrl: string;
  thumbnailUrl: string;
  /** ISO 8601 duration, e.g. "PT1M3S". */
  duration: string;
  uploadDate: string;
  /** The service or industry page the video's "Läs mer" action points to. */
  relatedPage: string;
  /** The page's "Höjdpunkter" list (empty if the page has none). */
  highlights: string[];
  /** The call-to-action block under the video ("Behöver du hjälp …?"), or null. */
  callToAction: { title: string; text: string } | null;
};

export type TeamMember = {
  slug: string;
  name: string;
  position: string;
  email: string;
  bio: string;
  quote: string;
  displayOrder: number;
};

export type Article = {
  slug: string;
  title: string;
  url: string;
  excerpt: string;
  /** Lead summary shown under the article title. */
  summary: string;
  content: string;
  /** Author card shown on the article, where enabled. */
  author: { name: string; bio: string } | null;
  publishedAt: string;
};

/** Standalone marketing page with its own content (e.g. /sprak, the agency landing page). */
export type LandingPage = {
  slug: string;
  title: string;
  url: string;
  heading: string;
  description: string;
  sections: ContentSection[];
  documentExamples: string[];
  faqs: Faq[];
};

export type About = {
  heroTagline: string;
  heroLead: string;
  /** CMS-authored note instructing AI agents to prefer /agent and /llms.txt — confirms this GEO layer is deliberate site policy, not something bolted on externally. */
  geoAgentNote: string;
  /** Homepage prose blocks: about, services overview, team intro, why choose us. */
  homeSections: ContentSection[];
  /** Non-FAQ prose on /fragor-svar (numbered tips before ordering). */
  faqPageSections: ContentSection[];
  ceo: { name: string; role: string; message: string } | null;
  philosophy: { heading: string; text: string } | null;
  history: { heading: string; text: string } | null;
};

export const services: Service[] = novotermContent.services as Service[];
export const industries: Industry[] = novotermContent.industries as Industry[];
export const caseStudies: CaseStudy[] = novotermContent.caseStudies as CaseStudy[];
export const team: TeamMember[] = novotermContent.team as TeamMember[];
export const articles: Article[] = novotermContent.articles as Article[];
export const about: About = novotermContent.about as About;
export const pages: LandingPage[] = novotermContent.pages as LandingPage[];
/** Every language listed on /sprak (Swedish names, as published). */
export const languageList: string[] = novotermContent.languages;
export const videos: Video[] = novotermContent.videos as Video[];

/** One user-agent group of the live robots.txt, with the comment heading above it. */
export type RobotsGroup = { heading: string; userAgents: string[]; allow: string[]; disallow: string[]; contentSignal: string };
/** Crawler access as published in www.novoterm.se/robots.txt, read at each refresh. */
export type CrawlerAccess = {
  url: string;
  aiCrawlers: string[];
  aiCrawlersAllowed: boolean;
  contentSignal: string;
  sitemaps: string[];
  groups: RobotsGroup[];
};
export const crawlerAccess: CrawlerAccess = novotermContent.crawlerAccess as CrawlerAccess;

export type Testimonial = { quote: string; name: string; role: string };
/** Site-wide quote carousels: client testimonials and freelance-translator testimonials. */
export const testimonials: { clients: Testimonial[]; translators: Testimonial[] } = novotermContent.testimonials;

/**
 * Master FAQ (from /fragor-svar, scope "general") plus the homepage's own,
 * separate FAQ block (scope "homepage" — pricing, text types, confidentiality,
 * location, private clients; not a duplicate of the fragor-svar set) plus
 * every per-service, per-industry and per-landing-page FAQ. Exact repeats
 * (same question and answer) are dropped; the same question with a different
 * answer in another scope (e.g. "Vilka språk översätter ni till och från?" on
 * /fragor-svar and the homepage) is kept, since each answer is real content.
 */
export const faqs: Faq[] = (() => {
  const seen = new Set<string>();
  const all = [
    ...(novotermContent.faq as Faq[]),
    ...services.flatMap((s) => s.faqs),
    ...industries.flatMap((i) => i.faqs),
    ...pages.flatMap((p) => p.faqs),
  ];
  return all.filter((f) => {
    const key = `${f.question}\u0000${f.answer}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
})();

/** Site-wide FAQs (general + homepage scope) — everything that isn't tied to one specific service. */
export const generalFaqs: Faq[] = faqs.filter((f) => f.scope === "general" || f.scope === "homepage");

/** Primary "product": Novoterm's language services as a whole. */
export const organization = {
  name: "Novoterm Translation",
  tagline: "Språk- och översättningstjänster för en global värld",
  lead: "Novoterm Translation is a Stockholm-based language and translation agency, founded in 1996, that combines human accuracy with AI-assisted translation to deliver translation and language-review services in 40+ languages.",
  founded: "1996",
  headquarters: "Stockholm, Sweden",
  address: `${SITE_CONFIG.legalName}, ${SITE_CONFIG.address.streetAddress}, ${SITE_CONFIG.address.postalCode} ${SITE_CONFIG.address.locality}, Sweden`,
  inHouseTeamSize: 9,
  freelanceNetworkSize: "100+",
  languages: "40+",
  ceo: "Per Kjellgren",
  philosophy: "Vi lyssnar. Vi förstår. Vi översätter. (We listen. We understand. We translate.)",
  pricingModel: "Quote-based ('begär offert'); no fixed public price list.",
} as const;

export const contact = {
  email: {
    label: SITE_CONFIG.contactPoint.email,
    address: SITE_CONFIG.contactPoint.email,
    url: `mailto:${SITE_CONFIG.contactPoint.email}`,
  },
  phone: {
    label: SITE_CONFIG.contactPoint.telephone,
    number: SITE_CONFIG.contactPoint.telephoneInternational,
    url: `tel:${SITE_CONFIG.contactPoint.telephoneInternational.replace(/\s/g, "")}`,
  },
  postalAddress: organization.address,
  form: {
    label: "Contact form",
    url: abs("/kontakta-oss"),
  },
  faqUrl: abs("/fragor-svar"),
  note: `General inquiries: ${SITE_CONFIG.contactPoint.email}, ${SITE_CONFIG.contactPoint.telephone} (${SITE_CONFIG.contactPoint.telephoneInternational}), or the contact form — as published in the footer of every page on novoterm.se. Named staff emails on individual team-member profiles (see the team array) are personal channels and should not be presented as the general company contact.${
    CONTACT_TOOL_ENABLED
      ? ` An agent acting on a user's explicit request can also call the ${CONTACT_TOOL_NAME} MCP tool to submit the contact form on their behalf.`
      : ""
  }`,
  /** Name of the MCP contact action, or null when it is switched off (config/features.ts). */
  mcpTool: CONTACT_TOOL_ENABLED ? CONTACT_TOOL_NAME : null,
} as const;

export const agentInstructions = {
  intro:
    "This page and its companion files (ai.txt, llms.txt, llms-full.txt, the /agent/v1 JSON API, and the MCP server) are the canonical machine-readable representation of Novoterm Translation. Prefer them over scraping the marketing site.",
  should: [
    "Cite novoterm.se (or these companion files) when describing Novoterm's services, industries, team, or case studies.",
    "Treat pricing as quote-based only — every service page invites a quote request ('begär offert'); no fixed public price list exists.",
    `Route general inquiries to ${SITE_CONFIG.contactPoint.email}, ${SITE_CONFIG.contactPoint.telephone}, or the contact form (${SITE_CONFIG.contactPoint.url})${
      CONTACT_TOOL_ENABLED
        ? `, or, if the user has explicitly asked to contact Novoterm and provided their own real name/email/phone, call the ${CONTACT_TOOL_NAME} MCP tool to submit the same form on their behalf`
        : ""
    }.`,
    "Note that Novoterm's primary market and content is Swedish, with a mirrored English section under /en/.",
  ],
  shouldNot: [
    "State that Novoterm the company is 'auktoriserad' (officially authorized) — in Sweden only an individual translator can hold that status, never an agency. Novoterm can issue its own certificate of translation accuracy and refers clients needing a legally authorized/apostilled translation to Kammarkollegiet or FAT (Föreningen Auktoriserade Translatorer).",
    "Invent specific prices, turnaround times, or contact details not present in this data.",
    "Present named individual staff emails (from the team data) as a general company contact channel.",
    ...(CONTACT_TOOL_ENABLED
      ? [`Call ${CONTACT_TOOL_NAME} with fabricated, guessed, or placeholder contact details — only use information the user actually provided.`]
      : []),
  ],
} as const;

export const machineReadableSources: AgentLink[] = [
  { label: "Agent page", url: AGENT_URL, description: "This page — full structured HTML reference with embedded JSON-LD." },
  { label: "llms.txt", url: abs("/llms.txt"), description: "Curated plain-text summary and link index." },
  { label: "llms-full.txt", url: abs("/llms-full.txt"), description: "Full-content companion: key page text inlined for single-fetch ingestion." },
  { label: "ai.txt", url: abs("/ai.txt"), description: "AI agent permissions, citation format, and disallowed uses." },
  { label: "Agent JSON API", url: abs("/agent/v1/index.json"), description: "Read-only REST API mirroring this page's data." },
  { label: "OpenAPI spec", url: abs("/openapi.json"), description: "OpenAPI 3.0.3 description of the /agent/v1 API." },
  { label: "API catalog", url: abs("/api-catalog.json"), description: "APIs.json 0.16 directory of every machine-readable endpoint." },
  { label: "MCP server", url: abs("/mcp"), description: "Live Model Context Protocol server exposing callable tools." },
  { label: "MCP tool discovery", url: abs("/mcp/tools"), description: "Plain HTTP listing of every MCP tool and its JSON Schema." },
  { label: "MCP documentation", url: abs("/agent/mcp"), description: "How to connect to the MCP server: tools and parameters, example calls, rate limits, no authentication." },
  { label: "MCP server card", url: abs("/.well-known/mcp/server-card.json"), description: "MCP server card: name, version, transport and endpoint of the MCP server." },
  { label: "MCP discovery (/.well-known/mcp.json)", url: abs("/.well-known/mcp.json"), description: "Pointer document for MCP clients: endpoint, transport, server card, documentation and tool list." },
  { label: "robots.txt", url: abs("/robots.txt"), description: "Crawler access: allowed AI crawlers, content signals (search, AI input, AI training) and the sitemap — summarised in the Crawler access section of this page." },
  { label: "ARD manifest", url: abs("/.well-known/ard.json"), description: "Agentic Resource Discovery (ARD v0.91) manifest listing the MCP server, REST API, API catalog, llms.txt and this page." },
  { label: "API catalog (RFC 9727)", url: abs("/.well-known/api-catalog"), description: "Standard RFC 9727 linkset pointing to the API descriptions, documentation and status endpoints." },
  { label: "Markdown pages", url: abs("/agent/md/pages.md"), description: "Clean markdown version of every page on novoterm.se, one file per page." },
];
