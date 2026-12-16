import {
  about,
  articles,
  caseStudies,
  contact,
  faqs,
  generalFaqs,
  industries,
  languageList,
  organization,
  pages,
  services,
  team,
  testimonials,
  videos,
} from "@/app/agent/content";
import { SITE_ORIGIN } from "@/config/site-origin";
import { CONTACT_FIELD_LIMITS, ContactInquiryValidationError, submitContactInquiry } from "@/lib/agent/contact";
import { CONTACT_TOOL_ENABLED } from "@/config/features";
import { SITE_CONFIG } from "@/lib/json-ld/config";
import { z } from "zod";
import { errorContent, jsonContent, type McpTool } from "./types";

/** Identity advertised over the MCP protocol and on /mcp/health. */
export const MCP_SERVER_NAME = "novoterm";
export const MCP_SERVER_VERSION = "1.5.0";

/** Base URL of the REST API the MCP tools mirror. */
export const MCP_API_BASE = `${SITE_ORIGIN}/agent/v1`;

const readOnly = {
  readOnlyHint: true,
  destructiveHint: false,
  idempotentHint: true,
  openWorldHint: false,
} as const;

/** submit_contact_inquiry reaches a real external system and sends a real inquiry — not read-only, not idempotent, not destructive. */
const writesExternal = {
  readOnlyHint: false,
  destructiveHint: false,
  idempotentHint: false,
  openWorldHint: true,
} as const;

const getCompany: McpTool = {
  name: "get_company",
  title: "Get Company",
  description:
    "Returns Novoterm Translation's company identity: founding year, headquarters and postal address, team size, languages served, philosophy, pricing model, general contact details (email, phone, contact form), client and translator testimonials, and the CEO's letter/company history from the /om-oss page.",
  inputSchema: {},
  annotations: readOnly,
  handler: () =>
    jsonContent({
      name: SITE_CONFIG.name,
      legalName: SITE_CONFIG.legalName,
      url: SITE_CONFIG.url,
      founded: organization.founded,
      headquarters: organization.headquarters,
      // Same shape as /agent/v1/company.json, plus the formatted one-line form.
      address: SITE_CONFIG.address,
      postalAddress: organization.address,
      sameAs: SITE_CONFIG.sameAs,
      inHouseTeamSize: organization.inHouseTeamSize,
      freelanceNetworkSize: organization.freelanceNetworkSize,
      languages: organization.languages,
      languageList,
      ceo: organization.ceo,
      philosophy: organization.philosophy,
      pricingModel: organization.pricingModel,
      contact,
      about,
      testimonials,
    }),
};

const listServices: McpTool = {
  name: "list_services",
  title: "List Services",
  description:
    "Returns all Novoterm translation and language-review services (Premium Translation, AI Translation, Proofreading, Text Review, Text Processing, and more), each with its slug, title, and URL.",
  inputSchema: {},
  annotations: readOnly,
  handler: () =>
    jsonContent({
      count: services.length,
      services: services.map((s) => ({ slug: s.slug, title: s.title, url: s.url, heading: s.heading })),
    }),
};

const getService: McpTool = {
  name: "get_service",
  title: "Get Service",
  description:
    "Returns a single Novoterm service by slug, including its full description, benefits, and service-specific FAQs. Use list_services to discover valid slugs.",
  inputSchema: {
    slug: z.string().min(1).describe("Service slug, e.g. 'premiumoversattning' or 'ai-oversattning'."),
  },
  annotations: readOnly,
  handler: (args) => {
    const slug = typeof args.slug === "string" ? args.slug.trim() : "";
    const service = services.find((s) => s.slug === slug);
    if (!service) {
      return errorContent(`No service found with slug "${slug}". Use list_services to see available slugs.`);
    }
    return jsonContent(service);
  },
};

const listIndustries: McpTool = {
  name: "list_industries",
  title: "List Industries",
  description:
    `Returns all ${industries.length} industries Novoterm serves (financial, legal, medical, technical, IT, marketing/PR, sustainability, HR, education, construction, energy, defence, security, fashion/design/art, plus an overview entry), each with its slug, title, and URL.`,
  inputSchema: {},
  annotations: readOnly,
  handler: () =>
    jsonContent({
      count: industries.length,
      industries: industries.map((i) => ({ slug: i.slug, title: i.title, url: i.url })),
    }),
};

const getIndustry: McpTool = {
  name: "get_industry",
  title: "Get Industry",
  description:
    "Returns a single industry by slug, including its full description of the sector-specific translation expertise Novoterm offers, example documents, and the industry page's own FAQ. Use list_industries to discover valid slugs.",
  inputSchema: {
    slug: z.string().min(1).describe("Industry slug, e.g. 'finansiell-oversattning' or 'juridisk-oversattning'."),
  },
  annotations: readOnly,
  handler: (args) => {
    const slug = typeof args.slug === "string" ? args.slug.trim() : "";
    const industry = industries.find((i) => i.slug === slug);
    if (!industry) {
      return errorContent(`No industry found with slug "${slug}". Use list_industries to see available slugs.`);
    }
    return jsonContent(industry);
  },
};

const listCaseStudies: McpTool = {
  name: "list_case_studies",
  title: "List Case Studies",
  description:
    "Returns Novoterm's client case studies (Naturvårdsverket, Julius Production, Moderna Museet, True Stories — two cases, incl. Valles värld for SkiStar — and a global e-commerce, lifestyle and design company), each with the client, industry, services used, and a short introduction.",
  inputSchema: {},
  annotations: readOnly,
  handler: () =>
    jsonContent({
      count: caseStudies.length,
      caseStudies: caseStudies.map((c) => ({
        slug: c.slug,
        title: c.title,
        url: c.url,
        client: c.client,
        industry: c.industry,
        servicesUsed: c.servicesUsed,
        narrative: c.narrative,
      })),
    }),
};

const getCaseStudy: McpTool = {
  name: "get_case_study",
  title: "Get Case Study",
  description:
    "Returns a single client case study by slug in full: introduction, challenges, solution, results, translation examples, and the client's testimonial where present. Use list_case_studies to discover valid slugs.",
  inputSchema: {
    slug: z.string().min(1).describe("Case study slug, e.g. 'naturvardsverket' or 'julius-production'."),
  },
  annotations: readOnly,
  handler: (args) => {
    const slug = typeof args.slug === "string" ? args.slug.trim() : "";
    const study = caseStudies.find((c) => c.slug === slug);
    if (!study) {
      return errorContent(`No case study found with slug "${slug}". Use list_case_studies to see available slugs.`);
    }
    return jsonContent(study);
  },
};

const listTeam: McpTool = {
  name: "list_team",
  title: "List Team",
  description:
    `Returns Novoterm's in-house team: name, role, and bio for each of the ${team.length} team members based in Stockholm.`,
  inputSchema: {},
  annotations: readOnly,
  handler: () =>
    jsonContent({
      count: team.length,
      team: team.map((t) => ({ name: t.name, position: t.position, bio: t.bio })),
    }),
};

const listPages: McpTool = {
  name: "list_pages",
  title: "List Landing Pages",
  description:
    "Returns Novoterm's standalone landing pages in full — the languages page (/sprak: translation into 40+ languages, localisation) and the page for production and communications agencies — with their sections, example documents, and page-specific FAQs.",
  inputSchema: {},
  annotations: readOnly,
  handler: () => jsonContent({ count: pages.length, pages }),
};

const listVideos: McpTool = {
  name: "list_videos",
  title: "List Videos",
  description:
    "Returns every Novoterm video page with its description, YouTube embed URL, duration, and the related service or industry page.",
  inputSchema: {},
  annotations: readOnly,
  handler: () => jsonContent({ count: videos.length, videos }),
};

const searchFaq: McpTool = {
  name: "search_faq",
  title: "Search FAQ",
  description:
    "Searches Novoterm's FAQ (the general FAQ page, the homepage's own separate FAQ, every per-service and per-industry FAQ, and the landing-page FAQs) for questions matching a keyword. Returns matching question/answer pairs. Omit the query to return the site-wide FAQ (general + homepage) in full.",
  inputSchema: {
    query: z.string().optional().describe("Keyword to search for in the FAQ questions and answers, e.g. 'auktoriserad' or 'pricing'."),
  },
  annotations: readOnly,
  handler: (args) => {
    const query = typeof args.query === "string" ? args.query.trim().toLowerCase() : "";
    const matches = query
      ? faqs.filter(
          (f) => f.question.toLowerCase().includes(query) || f.answer.toLowerCase().includes(query),
        )
      : generalFaqs;
    return jsonContent({ query: query || null, count: matches.length, faqs: matches });
  },
};

const searchArticles: McpTool = {
  name: "search_articles",
  title: "Search Articles",
  description:
    `Searches Novoterm's article library (${articles.length} articles on translation, AI translation, proofreading, and industry-specific translation advice) by keyword in the title or body. Returns matching articles with their full text. Omit the query to list all article titles.`,
  inputSchema: {
    query: z.string().optional().describe("Keyword to search for, e.g. 'transcreation' or 'certifierad översättare'."),
  },
  annotations: readOnly,
  handler: (args) => {
    const query = typeof args.query === "string" ? args.query.trim().toLowerCase() : "";
    if (!query) {
      return jsonContent({
        count: articles.length,
        articles: articles.map((a) => ({ slug: a.slug, title: a.title, url: a.url, excerpt: a.excerpt })),
      });
    }
    const matches = articles.filter(
      (a) => a.title.toLowerCase().includes(query) || a.content.toLowerCase().includes(query),
    );
    return jsonContent({ query, count: matches.length, articles: matches });
  },
};

const getArticle: McpTool = {
  name: "get_article",
  title: "Get Article",
  description: "Returns a single Novoterm article by slug, in full. Use search_articles to discover valid slugs.",
  inputSchema: {
    slug: z.string().min(1).describe("Article slug, e.g. 'vad-ar-transcreation'."),
  },
  annotations: readOnly,
  handler: (args) => {
    const slug = typeof args.slug === "string" ? args.slug.trim() : "";
    const article = articles.find((a) => a.slug === slug);
    if (!article) {
      return errorContent(`No article found with slug "${slug}". Use search_articles to see available slugs.`);
    }
    return jsonContent(article);
  },
};

const submitContactInquiryTool: McpTool = {
  name: "submit_contact_inquiry",
  title: "Submit Contact Inquiry",
  description:
    "Submits a real inquiry through Novoterm's contact form (the same form at https://www.novoterm.se/kontakta-oss), so an AI agent can act on a user's behalf instead of just returning contact details. This sends an actual message to Novoterm's team — only call it when the user has explicitly asked to contact/reach out to/submit a form to Novoterm and has provided their own real name, email, and phone number. Not read-only, not idempotent: each call sends one inquiry.",
  inputSchema: {
    inquiryType: z
      .enum(["company", "private"])
      .default("company")
      .describe("Whether this inquiry is on behalf of a company or a private individual."),
    fullName: z.string().min(1).max(CONTACT_FIELD_LIMITS.fullName).describe("The inquirer's full name."),
    email: z.string().email().max(CONTACT_FIELD_LIMITS.email).describe("The inquirer's email address, for Novoterm to reply to."),
    phone: z.string().min(1).max(CONTACT_FIELD_LIMITS.phone).describe("The inquirer's phone number."),
    companyName: z
      .string()
      .max(CONTACT_FIELD_LIMITS.companyName)
      .optional()
      .describe("Company name. Required when inquiryType is 'company'; ignored for 'private'."),
    serviceArea: z
      .enum(["translation", "review", "other"])
      .describe("The desired language service: 'translation' (Översättning), 'review' (Granskning, i.e. proofreading/language review), or 'other'."),
    message: z.string().max(CONTACT_FIELD_LIMITS.message).optional().describe("Free-text message describing what the inquirer needs."),
  },
  annotations: writesExternal,
  handler: async (args) => {
    try {
      const result = await submitContactInquiry({
        inquiryType: (args.inquiryType as "company" | "private" | undefined) ?? "company",
        fullName: typeof args.fullName === "string" ? args.fullName : "",
        email: typeof args.email === "string" ? args.email : "",
        phone: typeof args.phone === "string" ? args.phone : "",
        companyName: typeof args.companyName === "string" ? args.companyName : undefined,
        serviceArea: args.serviceArea as "translation" | "review" | "other",
        message: typeof args.message === "string" ? args.message : undefined,
      });
      if (result.status === "unconfirmed") {
        return errorContent(
          `${result.message} Do not tell the user the inquiry was sent, and do not resubmit automatically (it may have arrived). Suggest they contact Novoterm directly instead: ${contact.email.address}, ${contact.phone.label}, or ${contact.form.url}.`,
        );
      }
      if (!result.submitted) {
        return errorContent(result.message);
      }
      return jsonContent(result);
    } catch (err) {
      if (err instanceof ContactInquiryValidationError) {
        return errorContent(err.message);
      }
      return errorContent(
        `Failed to reach Novoterm's contact form backend: ${err instanceof Error ? err.message : String(err)}`,
      );
    }
  },
};

/**
 * The full ordered tool registry. Every tool is read-only except
 * submit_contact_inquiry, which sends a real message to Novoterm and is only
 * registered when CONTACT_TOOL_ENABLED is on (config/features.ts).
 */
export const mcpTools: McpTool[] = [
  getCompany,
  listServices,
  getService,
  listIndustries,
  getIndustry,
  listCaseStudies,
  getCaseStudy,
  listTeam,
  listPages,
  listVideos,
  searchFaq,
  searchArticles,
  getArticle,
  ...(CONTACT_TOOL_ENABLED ? [submitContactInquiryTool] : []),
];
