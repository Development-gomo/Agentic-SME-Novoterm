import {
  LAST_MODIFIED,
  about,
  articles,
  caseStudies,
  generalFaqs,
  industries,
  organization,
  pages,
  services,
  team,
  testimonials,
  videos,
  type Article,
  type CaseStudy,
  type ContentSection,
  type Industry,
  type LandingPage,
  type Service,
  type Testimonial,
  type Video,
} from "@/app/agent/content";
import { SITE_ORIGIN } from "@/config/site-origin";
import { MD_INDEX_PATH, markdownUrlForPage, mdUrl } from "@/lib/agent/md-paths";
import { renderCrawlerAccessMarkdown } from "@/lib/agent/crawler-access";

const abs = (path: string) => `${SITE_ORIGIN}${path}`;

export function renderSection(sec: ContentSection): string {
  return [
    sec.heading ? `**${sec.heading}**` : "",
    sec.text,
    sec.items
      .map((i) => `- ${i.title && i.content ? `**${i.title}:** ${i.content}` : i.title ? `**${i.title}**` : i.content}`)
      .join("\n"),
  ]
    .filter(Boolean)
    .join("\n");
}

/*
 * Per-page body renderers (everything except the page's own title line).
 * Shared by this file — where each page appears as "### <title>" + body — and
 * by lib/agent/markdown-pages.ts, which serves each page as its own .md file.
 */
const join = (parts: string[]) => parts.filter(Boolean).join("\n\n");

export function renderServiceBody(s: Service): string {
  const faqLines = s.faqs.map((f) => `**${f.question}**\n${f.answer}`).join("\n\n");
  const processLines = s.process.length
    ? s.process.map((p) => `${p.step}. **${p.tag} — ${p.title}:** ${p.description}`).join("\n")
    : "";
  return join([
    s.heading ? `> ${s.heading}` : "",
    s.heroText,
    s.description,
    s.benefitsIntro,
    s.benefits.length ? s.benefits.map((b) => `- **${b.title}:** ${b.content}`).join("\n") : "",
    processLines ? `**Process**\n${processLines}` : "",
    ...s.extraSections.map(renderSection),
    faqLines,
    `Source: ${s.url}`,
  ]);
}

export function renderIndustryBody(i: Industry): string {
  const why = i.whyNovoterm ? `**${i.whyNovoterm.heading}**\n${i.whyNovoterm.text}` : "";
  const whatWeTranslate = i.whatWeTranslate ? `**${i.whatWeTranslate.heading}**\n${i.whatWeTranslate.text}` : "";
  const expertise = i.expertise.map((e) => `- **${e.title}:** ${e.content}`).join("\n");
  const docs = i.documentExamples.length ? `**Example documents:** ${i.documentExamples.join(", ")}` : "";
  const faqLines = i.faqs.map((f) => `**${f.question}**\n${f.answer}`).join("\n\n");
  return join([
    i.heroText && i.heroText !== i.description ? i.heroText : "",
    i.description,
    ...i.extraSections.map(renderSection),
    whatWeTranslate,
    i.expertiseIntro,
    expertise,
    why,
    docs,
    faqLines,
    `Source: ${i.url}`,
  ]);
}

export function renderLandingPageBody(p: LandingPage): string {
  const docs = p.documentExamples.length ? `**Example documents:** ${p.documentExamples.join(", ")}` : "";
  const faqLines = p.faqs.map((f) => `**${f.question}**\n${f.answer}`).join("\n\n");
  return join([p.description, p.sections.map(renderSection).join("\n\n"), docs, faqLines, `Source: ${p.url}`]);
}

export function renderCaseStudyBody(c: CaseStudy): string {
  const challenges = c.challenges.map((ch) => `- **${ch.title}:** ${ch.content}`).join("\n");
  const solutionCards = c.solution.cards.map((sc) => `- **${sc.title}:** ${sc.content}`).join("\n");
  const resultPoints = c.results.points.map((r) => `- **${r.title}:** ${r.content}`).join("\n");
  return join([
    `Client: ${c.client} | Industry: ${c.industry} | Service: ${c.servicesUsed}`,
    c.heroSubheading ? `> ${c.heroSubheading}` : "",
    c.narrative,
    c.aboutClient ? `**About ${c.client}**\n${c.aboutClient}` : "",
    challenges ? [`**${c.challengeHeading || "Challenge"}**`, c.challengeText, challenges].filter(Boolean).join("\n") : "",
    c.solution.text ? `**${c.solution.heading || "Solution"}**\n${c.solution.text}\n${solutionCards}` : "",
    c.results.text ? `**${c.results.heading || "Results"}**\n${c.results.text}\n${resultPoints}` : "",
    ...c.extraSections.map(renderSection),
    c.testimonial ? `**From the client**\n> ${c.testimonial.quote}\n> — ${c.testimonial.author}, ${c.testimonial.role}` : "",
    `Source: ${c.url}`,
  ]);
}

export function renderVideoBody(v: Video): string {
  return join([
    v.description,
    v.highlights.length ? `**Höjdpunkter**\n${v.highlights.map((h) => `- ${h}`).join("\n")}` : "",
    v.callToAction ? join([`**${v.callToAction.title}**`, v.callToAction.text]) : "",
    v.relatedPage ? `Related page: ${v.relatedPage}` : "",
    `Source: ${v.url}`,
  ]);
}

export function renderArticleBody(a: Article): string {
  return join([
    `Published: ${a.publishedAt.slice(0, 10)}${a.author ? ` | Author: ${a.author.name}` : ""}`,
    a.summary ? `> ${a.summary}` : "",
    a.content,
    a.author?.bio ? `**About the author:** ${a.author.bio}` : "",
    `Source: ${a.url}`,
  ]);
}

const withTitle = (title: string, body: string) => join([`### ${title}`, body]);

/*
 * llms-full.txt summaries (Dec 2026). The file used to inline every page in
 * full (660 KB, three quarters of it the article library). It now gives a
 * complete summary of every page and links each one to its full-text
 * markdown file, keeping the file under ~200 KB; the full detail stays in
 * /agent/md/*.md (the render*Body functions above) and the MCP tools.
 */

/** Shorten to at most `max` characters, ending at a sentence where possible. */
function clip(text: string, max: number): string {
  const t = (text || "").replace(/\s+/g, " ").trim();
  if (t.length <= max) return t;
  const cut = t.slice(0, max);
  const end = Math.max(cut.lastIndexOf(". "), cut.lastIndexOf("! "), cut.lastIndexOf("? "));
  return end > max * 0.5 ? cut.slice(0, end + 1) : `${cut.replace(/\s+\S*$/, "")} …`;
}

const fullText = (url: string) => `Full text: [markdown](${markdownUrlForPage(url)}) · Page: ${url}`;
const questions = (list: { question: string }[]) =>
  list.length ? `**Questions answered (${list.length}):** ${list.map((f) => f.question).join(" · ")}` : "";

function summarizeService(s: Service): string {
  return join([
    s.heading ? `> ${s.heading}` : "",
    clip(s.description || s.heroText, 900),
    s.benefits.length ? `**Benefits:** ${s.benefits.map((b) => b.title).join(" · ")}` : "",
    s.process.length ? `**Process:** ${s.process.map((p) => p.tag).join(" → ")}` : "",
    s.extraSections.length ? `**Also on the page:** ${s.extraSections.map((x) => x.heading).filter(Boolean).join(" · ")}` : "",
    questions(s.faqs),
    fullText(s.url),
  ]);
}

function summarizeIndustry(i: Industry): string {
  return join([
    clip(i.description || i.heroText, 900),
    i.expertise.length ? `**Expertise:** ${i.expertise.map((e) => e.title).join(" · ")}` : "",
    i.documentExamples.length ? `**Example documents:** ${i.documentExamples.join(", ")}` : "",
    questions(i.faqs),
    fullText(i.url),
  ]);
}

function summarizeLandingPage(p: LandingPage): string {
  return join([
    clip(p.description, 900),
    p.sections.length ? `**Sections:** ${p.sections.map((x) => x.heading).filter(Boolean).join(" · ")}` : "",
    p.documentExamples.length ? `**Example documents:** ${p.documentExamples.join(", ")}` : "",
    questions(p.faqs),
    fullText(p.url),
  ]);
}

function summarizeCaseStudy(c: CaseStudy): string {
  return join([
    `Client: ${c.client} | Industry: ${c.industry} | Service: ${c.servicesUsed}`,
    c.heroSubheading ? `> ${c.heroSubheading}` : "",
    clip(c.narrative, 700),
    c.results.text ? `**${c.results.heading || "Results"}:** ${clip(c.results.text, 500)}` : "",
    c.testimonial ? `**From the client:** "${clip(c.testimonial.quote, 300)}" — ${c.testimonial.author}, ${c.testimonial.role}` : "",
    fullText(c.url),
  ]);
}

function summarizeVideo(v: Video): string {
  return join([
    clip(v.description, 500),
    v.highlights.length ? `**Höjdpunkter:** ${v.highlights.join(" · ")}` : "",
    v.relatedPage ? `Related page: ${v.relatedPage}` : "",
    fullText(v.url),
  ]);
}

function summarizeArticle(a: Article): string {
  return join([
    `Published: ${a.publishedAt.slice(0, 10)}${a.author ? ` | Author: ${a.author.name}` : ""}`,
    clip(a.summary || a.excerpt || a.content, 400),
    fullText(a.url),
  ]);
}

function buildServicesSection(): string {
  return ["## Services", ...services.map((s) => withTitle(s.title, summarizeService(s)))].join("\n\n");
}

function buildIndustriesSection(): string {
  return ["## Industries", ...industries.map((i) => withTitle(i.title, summarizeIndustry(i)))].join("\n\n");
}

function buildPagesSection(): string {
  return ["## Landing pages", ...pages.map((p) => withTitle(p.title, summarizeLandingPage(p)))].join("\n\n");
}

function buildCaseStudiesSection(): string {
  return ["## Client case studies", ...caseStudies.map((c) => withTitle(c.title, summarizeCaseStudy(c)))].join("\n\n");
}

function buildVideosSection(): string {
  return ["## Videos", ...videos.map((v) => withTitle(v.title, summarizeVideo(v)))].join("\n\n");
}

export function renderQuote(q: Testimonial): string {
  return `> ${q.quote.replace(/\n+/g, " ")}\n> — ${[q.name, q.role].filter(Boolean).join(", ")}`;
}

function buildTestimonialsSection(): string {
  return [
    "## Testimonials",
    "### From clients",
    ...testimonials.clients.map(renderQuote),
    "### From freelance translators",
    ...testimonials.translators.map(renderQuote),
  ].join("\n\n");
}

function buildTeamSection(): string {
  const entries = team.map((t) => `- **${t.name}** — ${t.position}. ${t.bio}${t.quote ? ` "${t.quote}"` : ""}`);
  return ["## Team", ...entries].join("\n\n");
}

function buildFaqSection(): string {
  const entries = generalFaqs.map((f) => `**${f.question}**\n${f.answer}`);
  return ["## Frequently asked questions", ...entries].join("\n\n");
}

function buildAboutSection(): string {
  const parts = [
    about.heroTagline ? `**${about.heroTagline}**\n${about.heroLead}` : "",
    ...about.homeSections.map(renderSection),
    ...about.faqPageSections.map(renderSection),
    about.ceo ? `**${about.ceo.role} — ${about.ceo.name}**\n${about.ceo.message}` : "",
    about.philosophy ? `**${about.philosophy.heading}**\n${about.philosophy.text}` : "",
    about.history ? `**${about.history.heading}**\n${about.history.text}` : "",
  ].filter(Boolean);
  return ["## About Novoterm", ...parts].join("\n\n");
}

/** Every article: date, author, summary and a link to its full text. */
function buildArticlesSection(): string {
  return ["## Article library", ...articles.map((a) => withTitle(a.title, summarizeArticle(a)))].join("\n\n");
}

export function buildLlmsFullText(): string {
  const sections = [
    "# Novoterm — Full Content for AI",
    `> ${organization.tagline}. ${organization.lead}`,
    `This file summarises every Novoterm page — services, industries, landing pages, case studies, videos and articles — in one request, with the complete testimonials, team bios and general FAQ. Each entry links to the full text of its page as markdown (all pages: ${mdUrl(MD_INDEX_PATH)}); the same content is available as structured data from the MCP server (${abs("/mcp")}, tools: ${abs("/mcp/tools")}) and the JSON API (${abs("/agent/v1/index.json")}). It is the companion to ${abs("/llms.txt")}. Last verified: ${LAST_MODIFIED}.`,
    renderCrawlerAccessMarkdown(),
    buildAboutSection(),
    buildServicesSection(),
    buildIndustriesSection(),
    buildPagesSection(),
    buildCaseStudiesSection(),
    buildVideosSection(),
    buildTestimonialsSection(),
    buildTeamSection(),
    buildFaqSection(),
    buildArticlesSection(),
  ];
  return `${sections.join("\n\n")}\n`;
}
