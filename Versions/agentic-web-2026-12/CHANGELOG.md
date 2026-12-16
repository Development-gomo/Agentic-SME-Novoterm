# Changelog — Novoterm Agentic Web, December 2026

| | |
|---|---|
| Version | **1.5.0** (was 1.4.0 in November 2026) |
| Site crawled | **2026-12-16** (Firecrawl map + batch scrape of every URL from the Firecrawl site map, the live sitemap and the November package: 247 URLs, all language versions, all HTTP 200, fetched fresh with `maxAge: 0`) |
| Content source | WordPress REST API on `backend.novoterm.se` — reachable again (November used the public-page fallback) |
| Page first published | 2026-07-28 (unchanged) |
| Compared against | November 2026 package (repository root, v1.4.0, crawled 2026-11-20, git commit `fb3a5eb`) |
| Pages covered | **137 Swedish URLs** (was 135) |
| Folder | `Versions/agentic-web-2026-12` — a complete, standalone copy of the package; the November package at the repository root is unchanged |

English pages remain out of scope for the package, by decision (unchanged from October and November). English changes found by the crawl are listed for information at the end.

All page paths below are on `https://www.novoterm.se`.

---

## Pages added (2)

### Articles — 71 → 73

| Page | Title | Published | Author |
|---|---|---|---|
| `/artiklar/ett-globalt-oversattningsprojekt-med-manniskan-i-centrum` | Ett globalt översättningsprojekt med människan i centrum | 2026-12-04 | Kasia och Silvia (new author card) |
| `/artiklar/diane-om-ord-manniskor-och-en-bransch-i-forandring` | Novoterm 30 år – Diane om ord, människor och en bransch i förändring | 2026-12-10 | Diane (new author card) |

Both are in the live sitemap, indexable, with self-referencing canonicals. Neither has an article summary in the CMS, so none is published. Articles with an author card: 21 → 23.

## Pages updated (9)

| Page | Change |
|---|---|
| `/artiklar/oversattning-strategisk-fraga-forsvarsbranschen` | Closing paragraph added ("Novoterm är ett välrenommerat översättningsföretag verksamt sedan 1996 …"). Publication date 2026-11-11 → **2026-11-12** (matches the live page). |
| `/artiklar/en-bra-oversattning-borjar-med-en-bra-originaltext` | Same closing paragraph added. Publication date 2026-11-11 → **2026-10-29**. |
| `/artiklar/arsredovisning-olika-typer-av-text` | Same closing paragraph added. Publication date 2026-11-11 → **2026-11-05**. |
| `/artiklar/hallbarhetsbudskap-pa-alla-sprak` | Same closing paragraph added. Publication date 2026-11-11 → **2026-11-09**. |
| `/artiklar/test-fem-ai-verktyg-oversattning` | Same closing paragraph added. Publication date 2026-11-11 → **2026-11-16**. |
| `/artiklar/vad-ar-shadow-translation` | Same closing paragraph added. Publication date 2026-11-11 → **2026-11-03**. |
| `/artiklar/novoterm-30-ar-bjorn-om-duvor-gruvor-och-oversattningsteknik` | Edited 2026-12-08: Björn's quotes changed from ”…” to dialogue dashes (–), some dashes replaced by commas, "det vi kan bäst – översätta!" → "det vi kan bäst, nämligen att översätta!". |
| `/artiklar/novoterm-30-ar` | Edited 2026-12-03: "Det har hänt en hel del sedan dess." → "Det har hänt en hel del på 30 år". |
| `/videor/oversattningar-forsvarsbranschen` | Related page now `/branscher/forsvarsbranschen` (was empty: the live page linked to the 404 `/branscher/forsvarsindustrin`, which the package dropped). Fixed on the live site 2026-12-15. |

All other 128 November pages: no change in the text the package publishes. The 15 service pages were re-saved in WordPress on 2026-11-30 and `teknisk-oversattning` on 2026-11-20, with no change to their published text.

## Pages removed

None. All 135 November pages return 200 with a self-referencing canonical and an indexable robots tag.

## Redirects

| URL | Status |
|---|---|
| `/videos` → `/videor` | 308, unchanged (still listed in the sitemap) |
| `/Integritetspolicy` → `/integritetspolicy` | 301, unchanged |
| `/en/newsletter-unsubscribe` → `/en/unsubscribe-newsletter` | **New** (English, outside the package) |

## Live but deliberately not added

| Page | Why |
|---|---|
| `/e-book` (**new**, 2026-11-20, edited 2026-12-11) | Gated download page for the guide "När årsredovisningen ska översättas" — a hero, a download form and the site's shared industry/team/language blocks; almost no text of its own. Left out like the other form pages. Added to the generator's known pages so it is no longer reported as uncovered. |
| `/kundcase/finansiell-oversattning-arsredovisning` (MilDef), `/kundcase/medicinsk-oversattning-life-science` (Scientific Solutions) (**new**, published in WordPress on the morning of 2026-12-16) | Both are `noindex, nofollow` on the live site and in WordPress, and not in the sitemap or the `/kundcase` listing — most likely still being prepared. The generator did not apply the noindex rule to client cases and would have published them; fixed (see below). They will be added automatically once Novoterm makes them indexable. |
| `/tjanster/oversattning-ads-page`, `/tjanster/korrekturlasning-ads` | Still `noindex, nofollow` duplicate ad landing pages. |
| `/event-registration`, `/newsletter-unsubscribe` | Form pages. |
| ~100 English pages under `/en/` | Out of scope, by decision. |

## Navigation, services, contact details, structured data

- **Contact details — address changed:** Kungsholms Strand 133, 112 33 Stockholm → **Tegnérgatan 16, 113 58 Stockholm** (site footer and `/kontakta-oss`). Email (info@novoterm.se) and phone (08-21 17 19) unchanged. Updated everywhere in the package: agent page and its JSON-LD, `/agent/v1/company.json`, `llms.txt`, `ai.txt`, `/api-catalog.json`, MCP `get_company`.
- **Social links:** **Instagram added** (`https://www.instagram.com/novotermtranslation/`) next to Facebook and LinkedIn — now in the Organization `sameAs` and `company.json`.
- **Navigation:** the header gained an **"Agentisk webb"** link to `/agent` (main menu: Om oss, Språktjänster, Texttyper, Branscher, Kundcase, Utforska, English, Agentisk webb, Kontakta oss). The footer still links "För AI-agenter" to `/agent`.
- **Services:** unchanged (15). Industries unchanged (15). Team unchanged (9). FAQ unchanged (20 general/homepage). Languages unchanged (44). Testimonials unchanged.
- **Structured data on the live site:** all JSON-LD parses. Types: WebPage, WebSite, Organization + ProfessionalService, Article, BreadcrumbList, VideoObject, FAQPage, ImageObject, Service. **The main site's Organization JSON-LD still has the old address (Kungsholms Strand 133) on 142 pages** — see "Needs attention".

---

## Asset changes

All assets are generated from `data/`, so each reflects the new content and the date 2026-12-16.

| Asset | Change |
|---|---|
| `/agent` | 2 new articles and authors; new address and Instagram in the contact block and JSON-LD; dates: published 2026-07-28, crawled/updated/verified 2026-12-16. |
| `/agent/mcp` | Version 1.5.0; updated `list_case_studies` description. |
| `/llms.txt` | Article Library 73; new address; last verified 2026-12-16. |
| `/llms-full.txt` | Full text of the 2 new articles; the 8 article edits above; corrected publication dates. |
| `/ai.txt` | New address; last verified 2026-12-16. |
| `/api-catalog.json`, `/.well-known/api-catalog`, `/.well-known/ard.json`, `/.well-known/mcp/server-card.json` | `modified`/`updatedAt` 2026-12-16; organisation address and `sameAs`; server card version 1.5.0. |
| `/openapi.json` | Unchanged structure (OpenAPI 3.0.3, API spec 1.1.0, 11 paths, 24 schemas). |
| `/agent/v1/` REST API | `articles.json` 71 → 73; `company.json` address and social links; `videos.json` related page for the defence video; others unchanged (`case-studies.json` 6, `services.json` 15, `industries.json` 15, `team.json` 9, `pages.json` 2). |
| `/agent/md/*` | 136 markdown pages (was 134): the 2 new articles added, the edited ones regenerated. |
| MCP server | Version 1.4.0 → **1.5.0**; same 14 tools (13 with the contact action off, the default); `list_case_studies` description now names all six cases (it still listed the original four). |
| `package.json`, `package-lock.json`, `server.json`, `lib/mcp/tools.ts` | Version 1.5.0. `package-lock.json`: `semver` 7.8.5 → 7.8.6 (new moderate ReDoS advisory GHSA-rfgr-cjwv-66j6, via `next` → `sharp`) and `cross-spawn` 7.0.6 → 7.1.2 (dev); `npm audit` back to 0. No other dependency changes. |
| `data/novoterm-content.json`, `data/novoterm-site-index.json` | Regenerated from the WordPress REST API (`crawledAt` 2026-12-16, `meta.source` "novoterm.se WordPress REST API"); site index 135 → 137. |
| `scripts/refresh-content.mjs` | (1) Client cases now skip noindex items like every other content type (prevented publishing the two unfinished cases). (2) `e-book` added to the known, deliberately excluded pages. (3) Header notes the December run and that Node needs `NODE_USE_ENV_PROXY=1` behind an HTTPS proxy. |
| `DEPLOYMENT.md` | Version, folder location (Vercel Root Directory), refresh notes, rollback target. |
| `CHANGELOG.md` | This file. |

## Verification

- `npm audit --omit=dev` and `npm audit`: 0 vulnerabilities.
- `tsc --noEmit` and `next build` (Next.js 16.4.6) pass.
- `npm test`: all 47 offline checks pass.
- `node scripts/verify-mcp.mjs http://localhost:<port>` passes in **both** modes: default (contact action off, 13 tools; 75 checks) and `CONTACT_TOOL_ENABLED=true` set at build and run time (14 tools, contact field limits, action advertised everywhere). Includes the ARD manifest, RFC 9727 catalog, server card version = `/mcp/health` (1.5.0), and 136/136 markdown pages with canonical links.
- All public endpoints return 200 locally: `/agent`, `/agent/mcp`, `/llms.txt`, `/llms-full.txt`, `/ai.txt`, `/openapi.json`, `/api-catalog.json`, the three `/.well-known/` files, `/mcp/tools`, `/mcp/health`, `/agent/v1/*`, `/agent/md/*`.
- Text check: every sentence the package publishes for its 73 articles (2,966 sentences) was compared with the live pages' rendered text. All sentences of the 2 new and 8 edited articles are on the live pages. The 15 that do not match exactly are in unchanged older articles and come from known live-site differences: the run-together words on `vad-gör-en-språkgranskare`, links the package resolves (`/branscher/personalutveckling-och-hr`), and markdown link syntax.
- All 73 article publication dates match the `datePublished` in the live pages' Article JSON-LD.
- No old address ("Kungsholm") anywhere in the generated assets.
- Firecrawl API key used only for the crawl — not written to any file in this package.
- After deploying, run `node scripts/verify-mcp.mjs https://www.novoterm.se` (or the staging URL) and confirm `/agent` shows the four dates.

---

## Deployment checks (carried over — still open)

Unchanged from November; see DEPLOYMENT.md, section 5. The contact action stays **off** by default until D1 (contact delivery / reCAPTCHA), D2 (real client IP through the rewrite) and D3 (cross-instance rate limit) are done.

## Needs attention

0. **Release prerequisites for this version** (DEPLOYMENT.md): deploy from `Versions/agentic-web-2026-12` (set the Vercel project's Root Directory to that folder, or copy the folder's contents to the deployment root); run `verify-mcp.mjs` against staging. No new main-site rewrites are needed.
1. **Main site JSON-LD still has the old address** (Kungsholms Strand 133, 112 33) in the Organization / ProfessionalService node on 142 pages, while the footer and `/kontakta-oss` show Tegnérgatan 16, 113 58. Update the main site's `components/SEO/StructuredData.jsx` (or wherever the address is set) and its Google Business Profile / other listings if not already done.
2. **Two client cases published as noindex** (`/kundcase/finansiell-oversattning-arsredovisning`, `/kundcase/medicinsk-oversattning-life-science`): confirm with Novoterm whether they are ready. They are reachable by URL. Once indexable they will be picked up by the next refresh.
3. **Broken link on `/branscher/juridisk-oversattning`** (from November, still open): "översättning" links to `backend.novoterm.se/en/sprakoversattning/` (404). The package drops the link.
4. **Broken links on the live site** (from October/November, still open):
   - `/tjanster/oversattning-ads-page` links to `/tjanster/info@novoterm.se` and `/tjanster/08-211719` (missing `mailto:` / `tel:`).
   - `/artiklar/oversattning-av-hr-material-har-manga-fordelar` links to `backend.novoterm.se/personalutveckling-och-hr/` (resolved in the package).
5. **Footer link `/Integritetspolicy`** (capital I) still redirects (301) to `/integritetspolicy`.
6. **Words run together on `/artiklar/vad-gör-en-språkgranskare`** ("ocksåden", "såär", "dåbland", "påderas") — still open.
7. **Sitemap anomalies:** `/en` listed twice; `/videos` (a redirect) still listed.
8. **FAQ question repeated in the agent page's FAQPage** (by decision, unchanged).

**Resolved on the live site since November:** the Google Translate article's 404 link to an English article; the defence video's link to `/branscher/forsvarsindustrin`; the missing author card on `/artiklar/oversattning-av-hallbarhetsdokumentation-tre-viktiga-faktorer`; the WordPress backend's bot challenge (the REST API answers normally again).

---

## English site (for information — not in the package)

The live sitemap now lists 100 unique English URLs (86 in November). New or changed in WordPress since 2026-11-20:

- New: `novoterm-30-years-diane-on-words-people-and-change` (2026-11-03, edited 2026-12-09), `a-global-translation-project-centred-around-people` (2026-12-04), `novoterm-30-years-bjorn-on-pigeons-mines-and-translation-technology` (2026-12-10), the e-book thank-you page, and two English case-study drafts (`swedish-epa-2`, `swedish-epa-3`, created 2026-12-16).
- Edited 2026-12-07: the English versions of the six November articles (closing paragraph), `novoterm-30-years` (2026-12-11), and the two English November case studies (2026-11-30).
- Redirect added: `/en/newsletter-unsubscribe` → `/en/unsubscribe-newsletter`.
