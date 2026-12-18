# Changelog — Novoterm Agentic Web, December 2026

## v1.6.1 — 2026-12-18: production check after the v1.6.0 release

Checked on www.novoterm.se after v1.6.0 went live (version 1.6.0 on `/mcp/health`). 77 checks passed, then one failed: 4 of 13 public files came back compressed (gzip or Brotli) to clients that ask for no compression (`Accept-Encoding: identity`). All other v1.6.0 features are live and correct — the Crawler access section in llms.txt, llms-full.txt and /agent, the robots.txt entry in ard.json, `/.well-known/mcp.json`, llms-full.txt at 144 KB with 129 markdown links — as are the main-site changes (`og:type` website and `og:image`, robots.txt in the AI notice and meta tag, Tegnérgatan 16 in the JSON-LD, logo alt text, 10/10 FAQ answers in the HTML, the cleaned-up sitemap).

| File | Cause | Fix |
|---|---|---|
| `/llms.txt`, `/llms-full.txt`, `/agent/v1/index.json` | Copies in the main site's cache from **before** the release (about 38 minutes old); the package itself now serves them uncompressed with `Vary: Accept-Encoding`. | Purge the main site's CDN cache (DEPLOYMENT.md, section 4). No code change. |
| `/agent/md/*.md` (e.g. `/agent/md/pages.md`) | On Vercel, pre-built (static) outputs get Next.js's own `Vary` header (router values only) instead of the configured `Vary: Accept-Encoding` — so the main site's cache could not keep the compressed and uncompressed copies apart. The local server adds `Accept-Encoding` itself, which is why local checks passed. | `app/agent/md/[...path]/route.ts`: served by the function like `/llms.txt` (no pre-built files), still cached for an hour, with `Vary: Accept-Encoding` set in the response. |

`/agent` and `/agent/mcp` are pre-built pages too; on production they currently pass the check (an uncompressed copy is cached). `verify-mcp.mjs` checks both on every run.

Version 1.6.0 → **1.6.1** (`package.json`, `package-lock.json`, `server.json`, MCP server).

---


> **2026-12-18 — moved to the repository root.** The December package (v1.6.0) now lives at the repository root, replacing the November package; `Versions/` is removed. The November code is kept as tag **`v2026.11`** (commit `fb3a5eb`, v1.4.0), next to `v2026.09` and `v2026.10`. Deploy with the Vercel **Root Directory empty** (the repository root). No file contents changed in the move apart from these notes, `DEPLOYMENT.md` and a comment in `next.config.mjs`.

## v1.6.0 — 2026-12-17: fixes from the AI-platform "10/10" review

Every point was checked against the live site first. All of them were still open on www.novoterm.se, so none was skipped. Changes are in **this package** and in the **main site** (`novoterm_website`, branch `claude/agentic-10of10`, version 0.1.2 → 0.1.3); both deploy together.

| # | Point | Live before (checked 2026-12-17) | Change |
|---|---|---|---|
| 1 | robots.txt visibility | Not mentioned in llms.txt, llms-full.txt, /agent, ard.json, the homepage AI notice or the `ai-agent-instructions` meta tag | **Package:** the refresh reads the live robots.txt (`crawlerAccess` in the data: AI crawlers, other groups, Content-Signal, disallowed paths, sitemap). A "Crawler access (robots.txt)" section built only from those values is near the top of llms.txt and llms-full.txt (after the summary) and of /agent; ard.json has a robots.txt entry. llms.txt also lists robots.txt, ai.txt and the sitemap. **Main site:** the meta tag names robots.txt; the homepage AI notice gets a robots.txt sentence unless the WordPress text already has one. |
| 2 | Address mismatch | Footer and /kontakta-oss: Tegnérgatan 16, 113 58. Organization JSON-LD on every page: Kungsholms Strand 133, 112 33. Deployed package (v1.4.0): Kungsholms Strand. | Confirmed with you: **Tegnérgatan 16, 113 58 Stockholm**. **Main site:** JSON-LD address changed, and Instagram added to `sameAs` (as in the footer). **Package:** already Tegnérgatan since v1.5.0 (read from the footer); goes live with this deployment. |
| 3 | Homepage og:type / og:image | `og:type` "article" (from Yoast), no `og:image` | **Main site:** the homepage overrides Yoast: `og:type` "website"; `og:image` = the hero image from WordPress (1440×800, WebP, with its WordPress alt text), plus `og:image:width/height/type/alt` and `twitter:image`. It follows the hero when it is changed. |
| 4 | Image alt text | 64 images: client logos `alt=""`; generic "Video thumbnail", "Why choose us left/right image", "social icon", "Footer Logo", "Logo" | **Main site:** WordPress alt text is now used wherever it exists; for images without one, descriptions written from the actual photos, client names on the logos ("Diamyd Medical logotyp" …), "Novoterm på LinkedIn/Facebook/Instagram", "Novoterm Translation" on every logo. The repeated half of the scrolling logo strip and decorative backgrounds, quote icons and placeholder avatars keep `alt=""` (the strip's repeat is also `aria-hidden`). New `lib/imageAlt.js`; 8 client names are from file names and marked for confirmation. |
| 5 | FAQ answers in HTML | FAQ page: 10 questions in HTML, **0 answers** (rendered only when opened) | **Main site:** answers are always in the server-rendered HTML, `hidden` while collapsed, with `aria-expanded`/`aria-controls` — homepage/global and service-page FAQ components. Now 10/10, 6/6 and 10/10 answers in the HTML of the FAQ page, a service page and the homepage; open/close tested in a browser. |
| 6 | Sitemap | 242 entries; `/en` twice (one with a made-up "now" date); unsubscribe and thank-you pages listed; 3 entries without lastmod; priority 0.8 on 238 entries | **Main site:** one entry per URL; unsubscribe and thank-you pages removed; `lastmod` only from real modification dates (the agent files use the package's verified date from `/agent/v1/index.json`); priorities by importance — home 1.0, contact and services 0.9, key pages and industries 0.8, cases 0.7, articles and listings 0.6, videos and /agent 0.5, AI text files 0.4, privacy policy and event registration 0.3. Local build: 237 entries, no duplicates, all with lastmod. |
| 7 | MCP discovery | `/.well-known/mcp.json` returned 404 | **Package:** `/.well-known/mcp.json` — a small pointer document: server card URL, endpoint, transport, documentation, tool list, health. No settled standard exists for this path, so it only carries pointers. Linked from llms.txt, ai.txt (`MCP-Discovery`), both API catalogs and /agent. **Main site:** rewrite for the path (mapped on its own, like the other well-known files). |
| 8 | llms-full.txt size | 636 KB live (661 KB in v1.5.0) | **Package:** 141 KB. Every page is still in it — services, industries and landing pages with their introduction, benefits/expertise, sections and the FAQ questions they answer; cases with narrative, results and quote; videos with highlights; every article with date, author and summary — and each entry links to its full-text markdown file. Testimonials, team, general FAQ and the about texts stay complete. The full detail is unchanged in `/agent/md/*.md` (136 files) and the MCP tools. |
| 9 | English coverage | — | Plan only: `docs/plan-english-coverage.md`. |
| 10 | Quote-request action | — | Plan only: `docs/plan-quote-request-tool.md`. |

**Also in v1.6.0**

- **Main site:** `Vary: Accept-Encoding` on every path forwarded to this app (the fallback named in DEPLOYMENT.md for the compression fault found on 2026-12-17), so the main site's cache keeps compressed and uncompressed copies apart even if it ignores the header from this app.
- `/agent`: the Crawler access section reads as plain text (the Content-Signal value is one text node, not split by React).
- `lib/agent/md-paths.ts`: the markdown URL helpers, shared by the markdown pages and llms-full.txt.
- Version 1.5.0 → **1.6.0** (`package.json`, `package-lock.json`, `server.json`, MCP server). Content refreshed 2026-12-17 from the WordPress REST API and the live robots.txt: no content changes since 2026-12-16 apart from the new crawler-access data. All "last verified", `updatedAt`, `modified` and `lastVerified` dates are 2026-12-17.
- `verify-mcp.mjs`: 6 new checks (85 in total) — the crawler section in llms.txt, llms-full.txt and /agent, its position in llms.txt, the robots.txt ARD entry, `/.well-known/mcp.json`, llms-full.txt under ~200 KB, and markdown links on its entries.

**Please confirm before release** the client names that appear only in logo file names: Imagon, "Art & Ery" (`art_ery`), Pandox, "Region Östergötland" (`ostergotland`), Orrefors, Nordic Paper, Allbäck, Kosta Boda. Better still, enter the alt text in the WordPress media library — it then takes precedence everywhere.

---

## v1.5.0 — 2026-12-16

| | |
|---|---|
| Version | **1.5.0** (was 1.4.0 in November 2026) |
| Site crawled | **2026-12-16** (Firecrawl map + batch scrape of every URL from the Firecrawl site map, the live sitemap and the November package: 247 URLs, all language versions, all HTTP 200, fetched fresh with `maxAge: 0`) |
| Content source | WordPress REST API on `backend.novoterm.se` — reachable again (November used the public-page fallback) |
| Page first published | 2026-07-28 (unchanged) |
| Compared against | November 2026 package (repository root, v1.4.0, crawled 2026-11-20, git commit `fb3a5eb`) |
| Pages covered | **137 Swedish URLs** (was 135) |
| Folder | Built in `Versions/agentic-web-2026-12`; **moved to the repository root on 2026-12-18**, replacing the November package, which is tagged `v2026.11` (commit `fb3a5eb`) |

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

## Pages updated (31)

### Changed on the live site since November (9)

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

### Live text the package did not capture before (22) — found in the review pass

A second review compared every text field in WordPress and every paragraph of the 137 live pages with the generated assets. It found visible page text that the generator skipped; this was already missing in the November package. Now included:

| Page | Text now included |
|---|---|
| All 18 `/videor/…` pages | The **"Höjdpunkter"** list (4–7 points per video, 91 in total) and the **call-to-action block** under the video (e.g. "Behöver du hjälp med finansiell översättning?" + its sentence). Read from each video page's own data; last edited in WordPress 2026-10-15. New API fields `highlights` and `callToAction` on every video. |
| `/tjanster/sprakgranskning` | The checklist on each review-level card (Korrekturläsning, Textgranskning, Textbearbetning), e.g. "Stavning, böjning, särskrivningar och andra grammatiska fel". |
| `/tjanster/texttyper` | The list of document types on each text-type card, e.g. "Årsredovisningar och hållbarhetsrapporter", "Tekniska specifikationer och säkerhetsdatablad". |
| `/om-oss` | The four value cards ("Vi lyssnar", "Vi förstår", "Vi förfinar", "Vi levererar", each with its sentence) and the history figures (30+ år, 100+ översättare, 40+ språk, with their captions). |

All other 106 November pages: no change in the text the package publishes. The 15 service pages were re-saved in WordPress on 2026-11-30 and `teknisk-oversattning` on 2026-11-20; the only visible text affected is the card lists above, which the package now carries.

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
| `/kundcase/finansiell-oversattning-arsredovisning` (MilDef), `/kundcase/medicinsk-oversattning-life-science` (Scientific Solutions), `/kundcase/teknisk-oversattning` ("Teknisk översättning av elschema") (**new**, all three published in WordPress on 2026-12-16 — the third at 07:09 UTC, after the crawl) | All three are `noindex, nofollow` on the live site and in WordPress, and not in the sitemap or the `/kundcase` listing — most likely still being prepared. The generator did not apply the noindex rule to client cases and would have published them; fixed (see below). They will be added automatically once Novoterm makes them indexable. |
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
| `/agent` | 2 new articles and authors; new address and Instagram in the contact block and JSON-LD; video highlights and call-to-action; om-oss value cards and figures; the philosophy and history texts now keep their paragraph breaks; dates: published 2026-07-28, crawled/updated/verified 2026-12-16. |
| `/agent/mcp` | Version 1.5.0; updated `list_case_studies` description. |
| `/llms.txt` | Article Library 73; new address; last verified 2026-12-16. |
| `/llms-full.txt` | Full text of the 2 new articles; the 8 article edits above; corrected publication dates; the 22 pages of newly captured text above. |
| `/ai.txt` | New address; last verified 2026-12-16. |
| `/api-catalog.json`, `/.well-known/api-catalog`, `/.well-known/ard.json`, `/.well-known/mcp/server-card.json` | `modified`/`updatedAt` 2026-12-16; organisation address and `sameAs`; server card version 1.5.0. |
| `/openapi.json` | API spec 1.1.0 → **1.2.0** (additive): the `Video` schema gains `highlights` (array of strings) and `callToAction` (object or null). Still OpenAPI 3.0.3, 11 paths, 24 schemas. |
| `/agent/v1/` REST API | `articles.json` 71 → 73; `company.json` address and social links, om-oss philosophy and history text; `videos.json` related page for the defence video plus `highlights` and `callToAction` on all 18 videos; `services.json` card lists on `sprakgranskning` and `texttyper`; others unchanged (`case-studies.json` 6, `services.json` 15, `industries.json` 15, `team.json` 9, `pages.json` 2). |
| `/agent/md/*` | 136 markdown pages (was 134): the 2 new articles added; the edited articles, 18 video pages, `sprakgranskning`, `texttyper` and `om-oss` regenerated. |
| MCP server | Version 1.4.0 → **1.5.0**; same 14 tools (13 with the contact action off, the default); `list_case_studies` description now names all six cases (it still listed the original four). |
| `package.json`, `package-lock.json`, `server.json`, `lib/mcp/tools.ts` | Version 1.5.0. `package-lock.json`: `semver` 7.8.5 → 7.8.6 (new moderate ReDoS advisory GHSA-rfgr-cjwv-66j6, via `next` → `sharp`) and `cross-spawn` 7.0.6 → 7.1.2 (dev); `npm audit` back to 0. No other dependency changes. |
| `data/novoterm-content.json`, `data/novoterm-site-index.json` | Regenerated from the WordPress REST API (`crawledAt` 2026-12-16, `meta.source` "novoterm.se WordPress REST API"); site index 135 → 137. |
| `scripts/refresh-content.mjs` | (1) Client cases now skip noindex items like every other content type (prevented publishing the three unfinished cases). (2) `e-book` added to the known, deliberately excluded pages. (3) Header notes the December run and that Node needs `NODE_USE_ENV_PROXY=1` behind an HTTPS proxy. (4) Video pages: the highlights list and call-to-action are read from the page's own data. (5) Service card carousels (`inner_service_section`) keep each card's bullet list, as the generic section reader already did. (6) `/om-oss`: the value cards and history figures are included. (7) `splitHtmlLines` drops list wrappers, so a highlights list stored as `<ul>` is not shown as "- - …". (8) The validator counts video highlights, so a refresh that loses them is refused instead of published. |
| `scripts/build-public-snapshot.mjs`, `scripts/public-pages-source.mjs` | Fallback source (for when the WordPress API is blocked): video pages now keep their `__NEXT_DATA__` block, without which the fallback would silently publish all 18 videos without highlights or call-to-action; collections are served newest-first like the REST API, so both sources produce identical data (tested on this month's crawl: identical apart from `meta`). |
| `next.config.mjs` | `turbopack.root` and `outputFileTracingRoot` pinned to this folder. Inside the repository, Next.js otherwise picks the repository root (it holds the November package's lockfile) as its workspace root — a "multiple lockfiles" warning locally, and bundling and file tracing anchored outside the app on Vercel. |
| `scripts/test.mjs` | 5 new offline tests: the validator refuses a refresh without video highlights; list splitting for `<br>`, `<p>` and `<li>` lists and for an empty field. |
| `app/agent/content.ts`, `app/agent/page.tsx`, `lib/agent/llms-full.ts`, `lib/agent/openapi-schemas.ts`, `app/openapi.json/route.ts` | Video type, renderers and schema for `highlights` and `callToAction`; philosophy and history rendered as separate paragraphs on `/agent`; API spec version 1.2.0. |
| `DEPLOYMENT.md` | Version, folder location (Vercel Root Directory), refresh notes, rollback target; the three `/.well-known/` rewrites marked as live (checked 2026-12-16). |
| `app/agent/page.tsx` | The page stays `lang="en"` (its headings, labels and instructions are English), and the Swedish content is now marked `lang="sv"`: each service, industry, landing page, case and video entry, the about texts, testimonials, team bios and the FAQ; the English labels inside them ("Client", "Related page:", "Example documents:" …) are marked `lang="en"`. Visible text unchanged. |
| `next.config.mjs` (Vary) | **Fix for a live fault (found 2026-12-17):** every response now sends `Vary: Accept-Encoding` (the two HTML pages: Next.js's router values plus `Accept-Encoding`). On Vercel the CDN compresses, and this app's responses carried no such `Vary`, so the main site's cache in front of the rewrites kept whichever encoding it fetched first and served it to everyone. On 2026-12-17, 6 of 12 public files on www.novoterm.se came back gzip or Brotli to clients asking for no compression (`/llms.txt`, `/.well-known/ard.json`, `/.well-known/mcp/server-card.json`, `/mcp/tools`, `/agent/v1/index.json`, `/agent/md/pages.md`) — unreadable for any fetcher that does not decompress. The package's own deployment negotiates correctly; only the cached copies on the main site are wrong. |
| `scripts/verify-mcp.mjs` | 2 new checks (77 in total): 12 public files fetched with `Accept-Encoding: identity` (plain path and a cache-busting query) must not be compressed, and responses must send `Vary: Accept-Encoding`. Against today's production (November package) the first check fails, as above. |
| `lib/agent/llms-txt.ts` | "Machine-Readable Version" now also links `ai.txt`, `robots.txt` and the XML sitemap. They were listed in `ai.txt` and the API catalog but not in `llms.txt`, the file most agents read first. |
| `public/robots.txt` | `Content-Signal: search=yes, ai-input=yes, ai-train=yes` in both user-agent groups, matching ai.txt and the main site. This file is served only on the app's own Vercel URL; www.novoterm.se serves the main site's robots.txt. |
| `CHANGELOG.md` | This file. |

## Verification

- `npm audit --omit=dev` and `npm audit`: 0 vulnerabilities.
- `tsc --noEmit` and `next build` (Next.js 16.4.6) pass.
- `npm test`: all 52 offline checks pass (47 + 5 new).
- `node scripts/verify-mcp.mjs http://localhost:<port>` passes in **both** modes: default (contact action off, 13 tools; 77 checks) and `CONTACT_TOOL_ENABLED=true` set at build and run time (14 tools, contact field limits, action advertised everywhere). Includes the ARD manifest, RFC 9727 catalog, server card version = `/mcp/health` (1.5.0), and 136/136 markdown pages with canonical links.
- All public endpoints return 200 locally: `/agent`, `/agent/mcp`, `/llms.txt`, `/llms-full.txt`, `/ai.txt`, `/openapi.json`, `/api-catalog.json`, the three `/.well-known/` files, `/mcp/tools`, `/mcp/health`, `/agent/v1/*`, `/agent/md/*`.
- Text check: every sentence the package publishes for its 73 articles (2,966 sentences) was compared with the live pages' rendered text. All sentences of the 2 new and 8 edited articles are on the live pages. The 15 that do not match exactly are in unchanged older articles and come from known live-site differences: the run-together words on `vad-gör-en-språkgranskare`, links the package resolves (`/branscher/personalutveckling-och-hr`), and markdown link syntax.
- All 73 article publication dates match the `datePublished` in the live pages' Article JSON-LD.
- No old address ("Kungsholm") anywhere in the generated assets.
- **Review pass (second check):** (a) the live sitemap re-fetched at 09:12 UTC — identical to the crawl's; (b) WordPress queried for anything modified after the crawl — only the third hidden client case; (c) every WordPress item accounted for — 73/73 posts, 15/15 industries, 15/17 services (the 2 noindex ad pages excluded), 6/9 client cases (3 noindex), all indexable pages either covered or deliberately excluded; (d) every text field of the 44 WordPress objects behind the service, industry, case and main pages (2,323 sentences) and every author-card and team text checked against the generated assets — the remaining unmatched text is headings, shared call-to-action and FAQ-intro blocks, structured-data fields and one highlight that is not displayed on any page; (e) every paragraph of the 137 live pages checked the other way — what is not in the package is navigation, "Läs mer" links, case-study cards, the contact form, the footer and the known run-together words.
- **Bug review (third check):** every public output fetched and scanned (status, content type, encoding damage, raw HTML, entities, empty fields, stale counts, dates and versions); all 11 API responses validated against their OpenAPI schemas (0 errors); every site URL in the generated assets returns 200 on the live site and every package URL on the build (bare API base URLs and the prose mention of `/en/` aside); `/agent` has no duplicate ids, broken anchors or duplicate JSON-LD `@id`s; all 136 markdown pages carry the right canonical, including the 27 with å/ä/ö; MCP tools called on the new content (new articles, hidden case → "not found", video fields, new address, Swedish search terms); the November package at the repository root still builds with this folder present (and does not compile it); a clean copy of this folder installs, tests and builds on its own with no warnings; the fallback refresh run on today's crawl produces data identical to the API run.
- Firecrawl API key used only for the crawl — not written to any file in this package.
- After deploying, run `node scripts/verify-mcp.mjs https://www.novoterm.se` (or the staging URL) and confirm `/agent` shows the four dates.

---

## AI-platform check (2026-12-17)

A comparison of what Claude, ChatGPT, Grok, Perplexity and Gemini reported finding showed Claude not mentioning `/agent` and ChatGPT and Gemini not mentioning `robots.txt` (the report itself notes a dash is "not mentioned", not a fault). Checked on the live site:

- **Access:** `/agent`, `robots.txt` and `llms.txt` return 200 to the crawlers and fetchers of all five platforms (ClaudeBot, Claude-User, Claude-SearchBot, ChatGPT-User, GPTBot, OAI-SearchBot, Googlebot, Google-Extended, GoogleOther, Google-CloudVertexBot, PerplexityBot, Grok); nothing is blocked, and robots.txt allows all of them.
- **Fault found:** compressed responses to clients that ask for none (see `next.config.mjs` above) — fixed in this package; takes effect when it is deployed and the main site's cache is refreshed.
- **Discoverability:** `/agent` is linked 4 times each in llms.txt and ai.txt; robots.txt was not linked from llms.txt — now added.

## External review (Codex) — what was done with each point

The review was run on the **November package at the repository root** (v1.4.0: its figures — 47 tests, 134 markdown pages, "v1.3.0" in the changelog — are November's; this package has 52 tests, 136 markdown pages and v1.5.0). Each point was checked against this package and the live site on 2026-12-16:

| Point | Finding | Action |
|---|---|---|
| Apply and verify the three main-site `/.well-known/` rewrites | **Already live:** `ard.json`, `api-catalog` (with its `application/linkset+json` type) and `mcp/server-card.json` all return 200 on www.novoterm.se, as do the site-wide `Link` header, the `Content-Signal` lines and `security.txt`. | None needed. |
| Run `verify-mcp.mjs` against staging and production | Agreed. Run against **production** on 2026-12-16: all 75 checks pass (current November deployment, contact action off). This package has no staging URL yet. | Staging run remains a release step (DEPLOYMENT.md, section 4). |
| Keep `CONTACT_TOOL_ENABLED` off until D1–D3 | Agreed — already the default and the documented policy. | None. Note the live contact form currently tells agents to use the tool ("Needs attention" 9). |
| WordPress backend's SiteGround bot challenge | **No longer the case:** the REST API answers normally (this release was built from it). The contact endpoint itself is still unverified — that is check D1. | None in the package. |
| Stale "v1.3.0" statements in CHANGELOG.md | Applies to the **November** changelog at the repository root, which is left unchanged by decision. This changelog has no such statements. | None. |
| Root HTML language `en` although much content is Swedish | **Agreed in part:** switching the whole page to `sv` would mislabel its English structure; marking the Swedish parts is correct. | Done — see `app/agent/page.tsx` above. `/agent/mcp` is entirely English and stays `en`; JSON/markdown already send `Content-Language: sv`. |
| Align the deployment URL's `robots.txt` with `Content-Signal` | **Agreed:** a Vercel production URL is public unless protected, and its robots.txt lacked the signals that ai.txt and the main site publish. | Done — see `public/robots.txt` above. |
| Upstream broken links, redirects, stale WordPress fields, duplicate FAQ, author-card mismatch | These are on Novoterm's site/CMS, not in the package; listed under "Needs attention". The author-card mismatch and two broken links are already fixed on the live site. | None in the package. |

## Deployment checks (carried over — still open)

Unchanged from November; see DEPLOYMENT.md, section 5. The contact action stays **off** by default until D1 (contact delivery / reCAPTCHA), D2 (real client IP through the rewrite) and D3 (cross-instance rate limit) are done.

## Needs attention

0. **Release prerequisites for this version** (DEPLOYMENT.md): deploy from the repository root (Vercel Root Directory empty — the package was moved there on 2026-12-18); run `verify-mcp.mjs` against staging.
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

9. **The contact form tells AI agents to use an MCP tool that is switched off.** 39 Swedish and 37 English pages show, above the contact form: "For AI agents and bots: If you are submitting an inquiry on behalf of a user, please use Novoterm's dedicated MCP tool, "submit_contact_inquiry" …". The live MCP server (v1.4.0) and this package both ship with that tool **off** (13 tools) until checks D1–D3 are done, so an agent that follows the note gets "tool not found". Either complete D1–D3 and set `CONTACT_TOOL_ENABLED=true`, or change the note (for example: until the tool is enabled, ask the user to use the web form or email info@novoterm.se).
10. **Words run together on `/artiklar/oversattning-av-hr-material-bidrar-till-minskad-personalomsattning`** too ("undersökteshurdet", "påverkaren", "vikan") — same rendering fault as item 6; the CMS text and the package are correct.

**Resolved on the live site since November:** the Google Translate article's 404 link to an English article; the defence video's link to `/branscher/forsvarsindustrin`; the missing author card on `/artiklar/oversattning-av-hallbarhetsdokumentation-tre-viktiga-faktorer`; the WordPress backend's bot challenge (the REST API answers normally again).

---

## English site (for information — not in the package)

The live sitemap now lists 100 unique English URLs (86 in November). New or changed in WordPress since 2026-11-20:

- New: `novoterm-30-years-diane-on-words-people-and-change` (2026-11-03, edited 2026-12-09), `a-global-translation-project-centred-around-people` (2026-12-04), `novoterm-30-years-bjorn-on-pigeons-mines-and-translation-technology` (2026-12-10), the e-book thank-you page, and two English case-study drafts (`swedish-epa-2`, `swedish-epa-3`, created 2026-12-16).
- Edited 2026-12-07: the English versions of the six November articles (closing paragraph), `novoterm-30-years` (2026-12-11), and the two English November case studies (2026-11-30).
- Redirect added: `/en/newsletter-unsubscribe` → `/en/unsubscribe-newsletter`.
