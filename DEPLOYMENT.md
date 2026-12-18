# Deployment — Novoterm Agentic Web (v1.6.0, December 2026)

This package is a standalone Next.js app (Next.js 16, Node.js ≥ 20.9) deployed on Vercel. The package is at the **repository root** (moved there from `Versions/agentic-web-2026-12` on 2026-12-18), so the Vercel project's **Root Directory** is the repository root — leave the setting empty. Each earlier release is kept as a git tag (`v2026.09`, `v2026.10`, `v2026.11`) for rollback. Visitors and agents reach it through rewrites on the main site, www.novoterm.se, which is a separate headless-WordPress + Next.js app. Nothing here changes the main site's own pages.

## 1. Build and run

```
npm ci
npm test                 # 52 offline checks (verify-mcp.mjs: 85 checks), no network calls to Novoterm, never sends a contact inquiry
npm run build
npm start                # local: next start -p 3131
```

`npm audit --omit=dev` must report 0 vulnerabilities (it did on 2026-12-16).

## 2. Environment variables (set on this deployment, not on the main site)

| Variable | Default | When to set it |
|---|---|---|
| `CONTACT_TOOL_ENABLED` | **off** | Set to `true` only after checks D1–D3 (section 5). Off: the `submit_contact_inquiry` MCP action is not registered and nothing advertises it. Read at build time — redeploy after changing it. |
| `CONTACT_BACKEND_KEY` | none | D1: shared secret sent as `X-Novoterm-Agent-Key`, only to the WordPress contact-form submit route, so WordPress can skip reCAPTCHA for this server alone. Must match the value configured in WordPress. |
| `RATE_LIMIT_IP_HEADER` | Vercel: `x-vercel-forwarded-for` | D2: the one request header trusted for the client IP. |
| `MCP_ALLOWED_ORIGINS` | none | Extra browser origins allowed to call `/mcp`, comma-separated (novoterm.se and www.novoterm.se are always allowed). |
| `HEALTH_DIAGNOSTICS_TOKEN` | none | Temporary, D2 only: lets `/mcp/health` return rate-limit diagnostics to callers that send it in `x-diagnostics-token`. Remove afterwards. |

## 3. Rewrites on the main site (www.novoterm.se → this deployment)

Already in place (checked 2026-11-20 — unknown paths under these return this app's own 404):

| Path on www.novoterm.se | Notes |
|---|---|
| `/agent` and `/agent/:path*` | Agent page, `/agent/v1/*` REST API, and the new **`/agent/md/*` markdown pages** — no change needed for these. |
| `/llms.txt`, `/llms-full.txt`, `/ai.txt`, `/api-catalog.json`, `/openapi.json` | |
| `/mcp`, `/mcp/:path*` | This app rewrites `/mcp` to its internal `/mcp/mcp`. |

**Added for v1.6.0 — in the main site's branch `claude/agentic-10of10`, deploy with this release:** `/.well-known/mcp.json` → `https://novoterm-agent.vercel.app/.well-known/mcp.json` (mapped on its own like the three below), and `Vary: Accept-Encoding` on every forwarded path. Deploy this app first, then the main site, then purge the main site's CDN cache.

**Added for v1.3.0/1.4.0 — live (all three checked on www.novoterm.se on 2026-12-16: HTTP 200 with the right content types)** — in the main site repo (`novoterm_website`, `next.config.mjs`, `beforeFiles`, branch `feature/agentic-well-known-rewrites`), each to `https://novoterm-agent.vercel.app` + the same path:

| Path | What it is |
|---|---|
| `/.well-known/ard.json` | ARD manifest |
| `/.well-known/api-catalog` | RFC 9727 API catalog (also answers `HEAD`) |
| `/.well-known/mcp/server-card.json` | MCP server card |

They are mapped one by one, not as `/.well-known/:path*`, so the main site can keep its own well-known files (it now serves `/.well-known/security.txt` from `public/`). New pages under `/agent/...` (such as `/agent/mcp` and `/agent/md/*`) need no main-site change.

Also on the main site, released together with v1.4.0:
- a site-wide `Link` header (API catalog, OpenAPI, ARD) in `headers()` — this app sets the same header on the agent paths, because proxied responses keep this app's headers;
- `Content-Signal` lines in `public/robots.txt` (search, ai-input and ai-train allowed, matching ai.txt), next to the existing `LLM-Readable`, `LLM-Text`, `LLM-Full` and `Sitemap` lines; the package's own `public/robots.txt` is not what www.novoterm.se serves;
- Organization + ProfessionalService JSON-LD on the homepage and Service JSON-LD on service pages (`components/SEO/StructuredData.jsx`);
- `public/.well-known/security.txt`.

**Deploy order:** this app first (so the new paths exist on `novoterm-agent.vercel.app`), then the main site.

## 4. Release steps

1. Deploy to **staging** with `CONTACT_TOOL_ENABLED` unset (off).
2. Run against the staging URL — local runs cannot test proxy headers, environment configuration, the main-site rewrites or WordPress delivery:
   ```
   node scripts/verify-mcp.mjs https://<staging-url>
   ```
   It checks the MCP handshake, all tools and their read-only flags, real tool calls, error handling, origin policy and CORS, the 64 KB body limit, the schema document, the ARD manifest, the RFC 9727 catalog, the MCP server card and every markdown page. It never sends a contact inquiry.
3. Check through the main domain that the three new `/.well-known/` rewrites are live (each should return JSON, not the main site's 404).
4. Promote to **production**, **purge the main site's Vercel cache** (www.novoterm.se project → Settings → Caches → Purge CDN cache) so no copy cached before this release remains, and run `node scripts/verify-mcp.mjs https://www.novoterm.se`. If the check "no response is compressed when the client asks for none" still fails after the purge, the main site's cache is ignoring this app's `Vary: Accept-Encoding`: add `Vary: Accept-Encoding` for the proxied paths in the main site's `headers()`, or stop caching them there.
5. Open https://www.novoterm.se/agent and confirm the four dates (published 2026-07-28, crawled/updated/verified 2026-12-17).

## 5. Before enabling the contact action (D1–D3)

| # | Check | Who |
|---|---|---|
| D1 | Contact delivery and response format. Confirm whether reCAPTCHA is enforced on `custom-cf7/v1/submit/321`. If it is, WordPress lets requests carrying a valid `X-Novoterm-Agent-Key` skip only the reCAPTCHA check, and the same secret is set as `CONTACT_BACKEND_KEY`. Then one authorised, genuine submission through the MCP tool: it must arrive in Novoterm's inbox and the tool must report `status: "sent"`. If it reports `unconfirmed`, record the backend's response body so the success check can be matched to the real contract. | Novoterm's developer + Novoterm |
| D2 | Real client IP. With `HEALTH_DIAGNOSTICS_TOKEN` set temporarily, `curl -H "x-diagnostics-token: <token>" https://www.novoterm.se/mcp/health` must show your own public IP in `rateLimit.clientKey`, unchanged when you add spoofed `x-vercel-forwarded-for`, `x-forwarded-for` and `x-real-ip` headers. Otherwise set `RATE_LIMIT_IP_HEADER`, redeploy and repeat. Then remove the token. | Developer |
| D3 | Shared abuse protection. The built-in limits (100 MCP requests/min and 5 contact submissions/hour per IP, 64 KB bodies) are per server instance and do not protect a serverless fleet. Add a cross-instance limit — a Vercel Firewall rate-limit rule or a shared store (Upstash / Vercel KV) — covering `/mcp` on www.novoterm.se, the internal `/mcp/mcp` path, and this project's own deployment URL if it is publicly reachable. | Developer / hosting owner |

Then set `CONTACT_TOOL_ENABLED=true`, redeploy, and run `verify-mcp.mjs` again: it detects the mode from `/mcp/health` and also checks the contact tool's field limits.

Emergency off: remove the variable (or set anything other than `true`) and redeploy.

## 6. Monthly content refresh

Normal (WordPress REST API reachable):

```
node scripts/refresh-content.mjs
```

On a build machine that reaches the internet through an HTTPS proxy, Node's built-in `fetch` ignores `HTTPS_PROXY` unless told otherwise: run `NODE_USE_ENV_PROXY=1 node scripts/refresh-content.mjs` (tested with Node 22.23). December 2026 used this command — the backend answered normally again.

Fallback when `backend.novoterm.se` cannot be reached (November 2026: SiteGround bot challenge) — needs a Firecrawl batch-scrape of every Swedish page (rendered text plus raw HTML):

```
node scripts/build-public-snapshot.mjs --out <snapshot.json> --firecrawl <batch.json> [<batch.json> ...]
PUBLIC_SNAPSHOT=<snapshot.json> node --import ./scripts/public-pages-source.mjs scripts/refresh-content.mjs
```

Either way the generator validates the result and refuses to write data that lost content; then build, test and verify as above, and release from the repository root: first tag the code being replaced (`git tag -a vYYYY.MM <commit>` on the last commit of that month's release), then commit the new release with its CHANGELOG.

## 7. Rollback

Redeploy the previous version: the November 2026 package (v1.4.0) is tag `v2026.11` (commit `fb3a5eb`). In Vercel, open the last production deployment built from that code and choose **Redeploy**, or deploy the tag (`git checkout v2026.11`, then `vercel --prod`). It serves the same paths; only content, address and version differ.
