import type { Metadata } from "next";
import { SITE_ORIGIN } from "@/config/site-origin";
import { SITE_CONFIG } from "@/lib/json-ld/config";
import { siteIndex } from "@/lib/agent/site-index";
import { STYLE } from "@/lib/agent/page-style";
import { crawlerAccessFacts, groupStatus } from "@/lib/agent/crawler-access";
import {
  AGENT_URL,
  LAST_MODIFIED,
  PAGE_PUBLISHED,
  SITE_CRAWLED,
  about,
  agentInstructions,
  caseStudies,
  contact,
  crawlerAccess,
  generalFaqs,
  industries,
  languageList,
  machineReadableSources,
  organization,
  pages,
  services,
  team,
  testimonials,
  videos,
  type ContentSection,
} from "./content";

const PAGE_TITLE = "Novoterm — Machine-Readable Site for AI Agents and LLMs";
const PAGE_DESCRIPTION =
  "Machine-readable overview of Novoterm Translation for AI agents: services, industries, team, case studies, FAQ, and a full site index.";

export const metadata: Metadata = {
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  alternates: { canonical: AGENT_URL },
  openGraph: { title: PAGE_TITLE, description: PAGE_DESCRIPTION, url: AGENT_URL },
  other: {
    "date-published": PAGE_PUBLISHED,
    "last-modified": LAST_MODIFIED,
    "date-modified": LAST_MODIFIED,
    "last-crawled": SITE_CRAWLED,
  },
};

const ORG_ID = `${SITE_ORIGIN}/#organization`;

/** Renders CMS text with its paragraph breaks ("\n\n") as separate <p> elements. */
function Paragraphs({ text }: { text: string }) {
  return <>{text.split(/\n{2,}/).map((para, i) => <p key={i}>{para}</p>)}</>;
}

/** "Crawler access (robots.txt)": the live robots.txt values (see lib/agent/crawler-access.ts). */
function CrawlerAccessSection() {
  const { signals, otherGroups, disallow } = crawlerAccessFacts(crawlerAccess);
  return (
    <section id="crawler-access">
      <h2>Crawler access (robots.txt)</h2>
      <p>
        From <a href={crawlerAccess.url}>robots.txt</a> (read <time dateTime={LAST_MODIFIED}>{LAST_MODIFIED}</time>):
      </p>
      <dl>
        <dt>{crawlerAccess.aiCrawlersAllowed ? "AI crawlers allowed (Allow: /)" : "AI crawlers named"}</dt>
        <dd>{crawlerAccess.aiCrawlers.join(", ")}</dd>
        {otherGroups.map((g) => (
          <div key={g.heading + g.userAgents.join()}>
            <dt>{g.heading || "Other crawlers"}</dt>
            <dd>
              {groupStatus(g)} — {g.userAgents.includes("*") ? "every other crawler (User-agent: *)" : g.userAgents.join(", ")}
            </dd>
          </div>
        ))}
        <dt>Content signals</dt>
        <dd>
          <code>{`Content-Signal: ${crawlerAccess.contentSignal}`}</code>
          {` — ${signals.map((x) => `${x.label} ${x.allowed ? "allowed" : "not allowed"}`).join("; ")}`}
        </dd>
        {disallow.length > 0 && (
          <>
            <dt>Not crawled</dt>
            <dd>{disallow.join(", ")}</dd>
          </>
        )}
        {crawlerAccess.sitemaps.map((u) => (
          <div key={u}>
            <dt>Sitemap</dt>
            <dd><a href={u}>{u}</a></dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

function SectionBlock({ section }: { section: ContentSection }) {
  return (
    <div>
      {section.heading && <p><strong>{section.heading}</strong></p>}
      {section.text && <Paragraphs text={section.text} />}
      {section.items.length > 0 && (
        <ul>{section.items.map((i) => <li key={i.title + i.content}>{i.title}{i.title && i.content && ": "}{i.content}</li>)}</ul>
      )}
    </div>
  );
}

function buildGraph() {
  const organizationLd = {
    "@type": "Organization",
    "@id": ORG_ID,
    name: SITE_CONFIG.name,
    legalName: SITE_CONFIG.legalName,
    url: SITE_CONFIG.url,
    logo: SITE_CONFIG.logo,
    description: SITE_CONFIG.description,
    foundingDate: SITE_CONFIG.foundingDate,
    address: {
      "@type": "PostalAddress",
      streetAddress: SITE_CONFIG.address.streetAddress,
      postalCode: SITE_CONFIG.address.postalCode,
      addressLocality: SITE_CONFIG.address.locality,
      addressCountry: SITE_CONFIG.address.country,
    },
    email: SITE_CONFIG.contactPoint.email,
    telephone: SITE_CONFIG.contactPoint.telephoneInternational,
    contactPoint: {
      "@type": "ContactPoint",
      contactType: SITE_CONFIG.contactPoint.type,
      email: SITE_CONFIG.contactPoint.email,
      telephone: SITE_CONFIG.contactPoint.telephoneInternational,
      url: SITE_CONFIG.contactPoint.url,
      availableLanguage: ["sv", "en"],
    },
    sameAs: SITE_CONFIG.sameAs,
    knowsAbout: industries.map((i) => i.title),
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Novoterm Services",
      itemListElement: services.map((s) => ({
        "@type": "Offer",
        itemOffered: { "@type": "Service", name: s.title, url: s.url },
      })),
    },
  };

  const webPage = {
    "@type": "WebPage",
    "@id": AGENT_URL,
    name: "Novoterm Machine-Readable Site",
    url: AGENT_URL,
    datePublished: PAGE_PUBLISHED,
    dateModified: LAST_MODIFIED,
    publisher: { "@id": ORG_ID },
  };

  const breadcrumb = {
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Novoterm", item: SITE_ORIGIN },
      { "@type": "ListItem", position: 2, name: "Machine-Readable Site", item: AGENT_URL },
    ],
  };

  const faqPage = {
    "@type": "FAQPage",
    "@id": `${AGENT_URL}#faq`,
    mainEntity: generalFaqs
      .map((f) => ({
        "@type": "Question",
        name: f.question,
        acceptedAnswer: { "@type": "Answer", text: f.answer },
      })),
  };

  const videoLd = videos.map((v) => ({
    "@type": "VideoObject",
    "@id": `${v.url}#video`,
    name: v.title,
    description: v.description || v.title,
    url: v.url,
    ...(v.embedUrl && { embedUrl: v.embedUrl }),
    ...(v.thumbnailUrl && { thumbnailUrl: v.thumbnailUrl }),
    ...(v.uploadDate && { uploadDate: v.uploadDate }),
    ...(v.duration && { duration: v.duration }),
    publisher: { "@id": ORG_ID },
  }));

  return {
    "@context": "https://schema.org",
    "@graph": [organizationLd, webPage, breadcrumb, faqPage, ...videoLd],
  };
}


export default function AgentPage() {
  return (
    <>
      {/* Discovery links (React hoists <link> into <head>): ARD manifest, RFC 9727 API catalog, OpenAPI, llms.txt. */}
      <link rel="ard" type="application/ard+json" href={`${SITE_ORIGIN}/.well-known/ard.json`} />
      <link rel="api-catalog" href={`${SITE_ORIGIN}/.well-known/api-catalog`} />
      <link rel="service-desc" type="application/vnd.oai.openapi+json" href={`${SITE_ORIGIN}/openapi.json`} />
      <link rel="alternate" type="text/plain" title="llms.txt" href={`${SITE_ORIGIN}/llms.txt`} />
      <style dangerouslySetInnerHTML={{ __html: STYLE }} />
      <script
        type="application/ld+json"
        // Escape "<" so a CMS field containing a literal "</script>" (or "<!--")
        // can never break out of this script tag — the escape is invisible to
        // JSON-LD parsers, which read < exactly like a literal "<".
        dangerouslySetInnerHTML={{ __html: JSON.stringify(buildGraph()).replace(/</g, "\\u003c") }}
      />

      <h1>Novoterm Translation</h1>
      <p style={{ color: "var(--text-dim)" }}>
        Machine-readable reference for AI agents and LLMs. Human site:{" "}
        <a href={SITE_ORIGIN}>novoterm.se</a>
      </p>

      <section id="metadata">
        <h2>Page Metadata</h2>
        <dl>
          <dt>Page published</dt>
          <dd><time dateTime={PAGE_PUBLISHED}>{PAGE_PUBLISHED}</time></dd>
          <dt>Site crawled</dt>
          <dd><time dateTime={SITE_CRAWLED}>{SITE_CRAWLED}</time></dd>
          <dt>Page last updated</dt>
          <dd><time dateTime={LAST_MODIFIED}>{LAST_MODIFIED}</time></dd>
          <dt>Last verified</dt>
          <dd>{LAST_MODIFIED}</dd>
          <dt>Source site</dt>
          <dd><a href={SITE_ORIGIN}>{SITE_ORIGIN}/</a></dd>
          <dt>Purpose</dt>
          <dd>Complete machine-readable representation of novoterm.se for AI agents, LLMs, and automated retrieval systems.</dd>
        </dl>
      </section>

      <nav id="site-nav">
        <h2>Site Navigation Index</h2>
        <ul>
          {[
            "crawler-access", "llm-discovery", "agent-instructions", "overview", "about", "services",
            "industries", "pages", "cases", "videos", "testimonials", "team", "faq", "site-index",
          ].map((id) => (
            <li key={id}><a href={`#${id}`}>{id.replace(/-/g, " ")}</a></li>
          ))}
        </ul>
      </nav>

      <CrawlerAccessSection />

      <section id="llm-discovery">
        <h2>LLM Discovery Files</h2>
        <ul>
          {machineReadableSources.map((s) => (
            <li key={s.url}><a href={s.url}>{s.label}</a> — {s.description}</li>
          ))}
        </ul>
      </section>

      <section id="agent-instructions">
        <h2>Agent Instructions</h2>
        <p>{agentInstructions.intro}</p>
        <h3>An AI system should</h3>
        <ul>{agentInstructions.should.map((item) => <li key={item}>{item}</li>)}</ul>
        <h3>An AI system should not</h3>
        <ul>{agentInstructions.shouldNot.map((item) => <li key={item}>{item}</li>)}</ul>
      </section>

      <section id="overview">
        <h2>Company Overview</h2>
        <dl>
          <dt>Founded</dt><dd>{organization.founded}</dd>
          <dt>Headquarters</dt><dd>{organization.headquarters}</dd>
          <dt>In-house team</dt><dd>{organization.inHouseTeamSize}, backed by a network of {organization.freelanceNetworkSize} freelance translators/reviewers worldwide</dd>
          <dt>Languages</dt><dd>{organization.languages}: {languageList.join(", ")}</dd>
          <dt>CEO</dt><dd>{organization.ceo}</dd>
          <dt>Philosophy</dt><dd>{organization.philosophy}</dd>
          <dt>Pricing model</dt><dd>{organization.pricingModel}</dd>
          <dt>Address</dt><dd><address style={{ fontStyle: "normal" }}>{contact.postalAddress}</address></dd>
          <dt>Contact</dt>
          <dd>
            <a href={contact.email.url}>{contact.email.label}</a> · <a href={contact.phone.url}>{contact.phone.label}</a> ·{" "}
            <a href={contact.form.url}>{contact.form.label}</a>
          </dd>
        </dl>
        <p>{organization.lead}</p>
      </section>

      <section id="about">
        <h2>About Novoterm</h2>
        <div lang="sv">
        {about.homeSections.map((sec) => <SectionBlock key={sec.heading || sec.text} section={sec} />)}
        {about.faqPageSections.map((sec) => <SectionBlock key={sec.heading || sec.text} section={sec} />)}
        {about.ceo && (
          <article>
            <h3>{about.ceo.role} — {about.ceo.name}</h3>
            <p>{about.ceo.message}</p>
          </article>
        )}
        {about.philosophy && (
          <article>
            <h3>{about.philosophy.heading}</h3>
            <Paragraphs text={about.philosophy.text} />
          </article>
        )}
        {about.history && (
          <article>
            <h3>{about.history.heading}</h3>
            <Paragraphs text={about.history.text} />
          </article>
        )}
        </div>
      </section>

      <section id="services">
        <h2>Services</h2>
        {services.map((s) => (
          <article key={s.slug} lang="sv">
            <h3><a href={s.url}>{s.title}</a></h3>
            {s.heading && <p><strong>{s.heading}</strong></p>}
            {s.heroText && <p>{s.heroText}</p>}
            {s.description && <p>{s.description}</p>}
            {s.benefits.length > 0 && (
              <ul>{s.benefits.map((b) => <li key={b.title}>{b.title}: {b.content}</li>)}</ul>
            )}
            {s.extraSections.map((sec) => <SectionBlock key={sec.heading || sec.text} section={sec} />)}
            {s.process.length > 0 && (
              <p style={{ color: "var(--text-dim)" }}>
                <span lang="en">Process:</span> {s.process.map((p) => p.tag).join(" → ")} <span lang="en">(full text: <a href="/llms-full.txt">llms-full.txt</a>)</span>
              </p>
            )}
          </article>
        ))}
      </section>

      <section id="industries">
        <h2>Industries ({industries.length})</h2>
        {industries.map((i) => (
          <article key={i.slug} lang="sv">
            <h3><a href={i.url}>{i.title}</a></h3>
            {i.heroText && i.heroText !== i.description && <p>{i.heroText}</p>}
            {i.description && <p>{i.description}</p>}
            {i.expertiseIntro && <p>{i.expertiseIntro}</p>}
            {i.expertise.length > 0 && (
              <ul>{i.expertise.map((e) => <li key={e.title}>{e.title}: {e.content}</li>)}</ul>
            )}
            {i.extraSections.map((sec) => <SectionBlock key={sec.heading || sec.text} section={sec} />)}
            {i.documentExamples.length > 0 && (
              <p style={{ color: "var(--text-dim)" }}><span lang="en">Example documents:</span> {i.documentExamples.join(", ")}</p>
            )}
            {i.faqs.map((f) => (
              <details key={f.question}>
                <summary>{f.question}</summary>
                <p>{f.answer}</p>
              </details>
            ))}
          </article>
        ))}
      </section>

      <section id="pages">
        <h2>Landing Pages</h2>
        {pages.map((p) => (
          <article key={p.slug} lang="sv">
            <h3><a href={p.url}>{p.title}</a></h3>
            {p.description && <p>{p.description}</p>}
            {p.sections.map((sec) => <SectionBlock key={sec.heading || sec.text} section={sec} />)}
            {p.documentExamples.length > 0 && (
              <p style={{ color: "var(--text-dim)" }}><span lang="en">Example documents:</span> {p.documentExamples.join(", ")}</p>
            )}
            {p.faqs.map((f) => (
              <details key={f.question}>
                <summary>{f.question}</summary>
                <p>{f.answer}</p>
              </details>
            ))}
          </article>
        ))}
      </section>

      <section id="cases">
        <h2>Client Cases</h2>
        {caseStudies.map((c) => (
          <article key={c.slug} lang="sv">
            <h3><a href={c.url}>{c.title}</a></h3>
            <dl>
              <dt lang="en">Client</dt><dd>{c.client}</dd>
              <dt lang="en">Industry</dt><dd>{c.industry}</dd>
              <dt lang="en">Service</dt><dd>{c.servicesUsed}</dd>
            </dl>
            <p>{c.narrative}</p>
            {c.aboutClient && (
              <p style={{ color: "var(--text-dim)" }}>
                <strong><span lang="en">About</span> {c.client}:</strong> {c.aboutClient}
              </p>
            )}
            {c.extraSections.map((sec) => <SectionBlock key={sec.heading || sec.text} section={sec} />)}
            {c.testimonial && (
              <blockquote>
                <p>”{c.testimonial.quote}”</p>
                <footer>— {c.testimonial.author}, {c.testimonial.role}</footer>
              </blockquote>
            )}
          </article>
        ))}
      </section>

      <section id="videos">
        <h2>Videos ({videos.length})</h2>
        {videos.map((v) => (
          <article key={v.slug} lang="sv">
            <h3><a href={v.url}>{v.title}</a></h3>
            {v.description && <p>{v.description}</p>}
            {v.highlights.length > 0 && (
              <ul>
                {v.highlights.map((h) => (
                  <li key={h}>{h}</li>
                ))}
              </ul>
            )}
            {v.callToAction && (
              <p>
                <strong>{v.callToAction.title}</strong>
                {v.callToAction.text && <> {v.callToAction.text}</>}
              </p>
            )}
            {v.relatedPage && (
              <p style={{ color: "var(--text-dim)" }}><span lang="en">Related page:</span> <a href={v.relatedPage}>{v.relatedPage}</a></p>
            )}
          </article>
        ))}
      </section>

      <section id="testimonials">
        <h2>Testimonials</h2>
        <h3>From clients ({testimonials.clients.length})</h3>
        {testimonials.clients.map((q) => (
          <blockquote key={q.name + q.quote.slice(0, 20)} lang="sv">
            <Paragraphs text={q.quote} />
            <footer>— {[q.name, q.role].filter(Boolean).join(", ")}</footer>
          </blockquote>
        ))}
        <h3>From freelance translators ({testimonials.translators.length})</h3>
        {testimonials.translators.map((q) => (
          <blockquote key={q.name + q.quote.slice(0, 20)} lang="sv">
            <Paragraphs text={q.quote} />
            <footer>— {[q.name, q.role].filter(Boolean).join(", ")}</footer>
          </blockquote>
        ))}
      </section>

      <section id="team">
        <h2>Team</h2>
        <dl>
          {team.map((t) => (
            <div key={t.slug}>
              <dt>{t.name}</dt>
              <dd lang="sv">{t.position} — {t.bio}</dd>
            </div>
          ))}
        </dl>
        <p style={{ color: "var(--text-dim)" }}>{contact.note}</p>
      </section>

      <section id="faq">
        <h2>FAQ</h2>
        {generalFaqs.map((f) => (
          <details key={f.question} lang="sv">
            <summary>{f.question}</summary>
            <p>{f.answer}</p>
          </details>
        ))}
      </section>

      <section id="site-index">
        <h2>Full Site Index</h2>
        {siteIndex.map((group) => (
          <div key={group.title}>
            <h3>{group.title} ({group.entries.length})</h3>
            <ul>
              {group.entries.map((e) => (
                <li key={e.url}><a href={e.url}>{e.name}</a></li>
              ))}
            </ul>
          </div>
        ))}
      </section>
    </>
  );
}
