# Plan: English coverage in llms.txt, the API and the MCP tools

Status: **plan only — not built.** Written 2026-12-17 from the live site and the WordPress REST API.

## What exists under /en/ today

The English site is a partial mirror of the Swedish one. Counts are indexable items (not `noindex`) in WordPress, with the Swedish count for comparison; the live sitemap (after this release's sitemap fix) lists 94 English URLs.

| Content type | English | Swedish | English path | Notes |
|---|---|---|---|---|
| Services | 15 | 15 | `/en/services/<slug>` | All have a translation |
| Industries | 14 | 15 | `/en/industry/<slug>` | WordPress links all 15 Swedish industries to an English version, but only 14 English industries are published — one link points to an unpublished item |
| Client cases | 6 | 6 | `/en/client-case/<slug>` | Same 6 as Swedish (3 more are unpublished drafts in both languages) |
| Articles | 31 | 73 | `/en/articles/<slug>` | 45 indexable Swedish articles have no English version |
| Videos | 18 | 18 | `/en/videos/<slug>` | All translated |
| Pages | 13 | — | `/en`, `/en/about-us`, `/en/contact-us`, `/en/faqs`, `/en/languages`, `/en/articles`, `/en/videos`, `/en/cookies`, `/en/event-registration` … | No English version of `/produktions-byraer-kommunikations-byraer` or `/e-book` |

**Data issue to fix first (in WordPress):** at least 3 English articles exist but are not linked to their Swedish original in WPML — for example `/en/articles/novoterm-30-years-diane-on-words-people-and-change` vs `/artiklar/diane-om-ord-manniskor-och-en-bransch-i-forandring` (the Swedish post's `translations` field lists only `sv`). The package would use these links to pair pages and to state "English version: …"; unlinked pairs would show as unrelated pages.

## What it would take

### 1. Content refresh (scripts/refresh-content.mjs)
- Run the existing WordPress reads a second time with `lang=en` (WPML), into `content.en` with the same shape as today's Swedish data. Most extraction code is language-neutral; the language-specific parts are the page slugs (`about-us`, `faqs`, `contact-us`, `languages`, home sections), the English URL prefixes above, the video pages (`/en/videos/…` VideoObject) and the link resolver (English paths).
- Store `translations` for every item (sv ↔ en URL), from WPML.
- Validator: separate thresholds per language (English is expected to be smaller), so a refresh never fails because English has fewer articles.
- Text check against the live English pages, as is done for Swedish.

### 2. llms.txt, llms-full.txt, markdown pages, /agent
- **Recommended:** keep one `llms.txt` (Swedish first, as now) and add an `## English pages` section linking every English page, plus a short note per Swedish entry that has an English version. Alternative: a separate `/en/llms.txt` — clearer for English-only agents, but needs a new main-site rewrite and two files to keep in step. **Decision needed.**
- `llms-full.txt`: an English summary section (estimated +45 KB, still under 200 KB).
- Markdown pages under `/agent/md/en/…` (about 94 files).
- `/agent`: an English section marked `lang="en"`; the Swedish blocks keep `lang="sv"`.
- Replace the "English is not covered" notes in llms.txt, ai.txt, the API `languageNote` and the MCP tool descriptions.

### 3. REST API (/agent/v1)
- Additive: an optional `?lang=en` on every endpoint (default `sv`, so current clients see no change), `language` set per response, and a `translations` field on each item. OpenAPI 1.2.0 → 1.3.0.

### 4. MCP tools
- Additive: an optional `lang` argument (`"sv"` default, `"en"`) on every list/get/search tool; search with no `lang` searches Swedish only, as now. Results carry `language` and `translations`. Server version minor bump.

### 5. Verification
- `verify-mcp.mjs`: English endpoints, `lang` argument on every tool, every English markdown page with a canonical link, and `Content-Language: en` on English responses.
- Offline tests for the per-language validator and the translation pairing.

## Effort and order

1. WordPress: link the unpaired English articles in WPML (Novoterm's editor) — before building.
2. Decide: one llms.txt with an English section, or a separate `/en/llms.txt`.
3. Build and test: about 2–3 days, mostly in the refresh script and its checks; the assets follow from the data.

Risk: English items whose CMS fields were never translated (Swedish text on an English page) would be published as English. The text check against the live English pages catches these before release.
