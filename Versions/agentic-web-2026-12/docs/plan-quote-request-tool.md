# Plan: quote-request MCP tool

Status: **plan only — not built.** Written 2026-12-17 from the live site, its Contact Form 7 definitions and the existing contact action (`lib/agent/contact.ts`).

## The form it would use

The site already has a quote form: Contact Form 7 form **21174, "Ads form sv"**, used on the "begär offert" landing pages (for example `/tjanster/oversattning-ads-page`). Its live definition:

| Field | Type | Required | Values |
|---|---|---|---|
| `company_name` | text | yes | |
| `full_name` | text | yes | |
| `phone` | tel | yes | |
| `email` | email | yes | |
| `area` | select | yes | Premiumöversättning, AI-översättning, Korrekturläsning, Textgranskning, Textbearbetning, Lokalisering, Annat |
| `message` | textarea | no | |
| `page-title`, `page-url` | hidden | | Set to the agent page, as the contact action does |
| reCAPTCHA v2 | | yes (in the form) | |

The tool submits this form through the same route the site's own form uses (`custom-cf7/v1/submit/21174`), so Novoterm receives a quote request exactly as if a person had sent it from the landing page — same inbox, same email template, same CF7 validation.

## Tool

`request_quote` — an action (not read-only), **registered only when `QUOTE_TOOL_ENABLED=true`** (off by default, like `submit_contact_inquiry`).

Arguments (Zod, mirroring the form):
- `companyName`, `fullName`, `phone`, `email` — required, with the same length limits as the contact action (200 / 200 / 40 / 254).
- `service` — required, one of the seven `area` values above (exact strings).
- `sourceLanguage`, `targetLanguages[]`, `wordCountOrPages`, `deadline`, `documentType`, `notes` — optional; the form has no fields for these, so they are written as a labelled block at the top of `message` (max 5,000 characters in total).
- `userConfirmed: true` — required literal. The description tells the agent to call the tool only after the user has seen the exact details and asked for a quote. A missing or false value is refused before any request is made.

## Spam protection — the same as the form

The form is protected by reCAPTCHA v2, which a server cannot solve, and the tool must not try to get around it. So it reuses the controls already designed for the contact action (DEPLOYMENT.md, checks D1–D3), extended to this form:

1. **reCAPTCHA exemption only for this server:** WordPress accepts submissions to form 21174 without a reCAPTCHA token only when they carry the shared secret `X-Novoterm-Agent-Key` (`CONTACT_BACKEND_KEY`). All other CF7 validation and spam checks (Akismet, if enabled) still run. This is a small change in Novoterm's WordPress plugin and is the main dependency.
2. **Rate limits:** per client IP, 5 quote requests per hour, in a **shared** store (Upstash/Vercel KV or a Vercel Firewall rule), not per server instance (D3); the real client IP verified through the rewrite (D2).
3. **Request limits:** 64 KB body, field lengths as above, origin policy and CORS as for `/mcp` today.
4. **Duplicate guard:** the same email + service + message within 10 minutes is refused as a duplicate, so an agent retry does not create a second lead.
5. **Validation:** the Zod schema rejects bad input before sending; CF7's own server-side validation then runs as for a person, and its field messages are returned to the agent.

## Success only when the site confirms

Reuse `interpretResponse` from the contact action unchanged:
- **`sent`** only when the response is 2xx **and** CF7 says `mail_sent` (or `success: true`) with no contradicting signal.
- **`rejected`** for an explicit refusal (`validation_failed`, `spam`, `mail_failed`, `success: false`), with CF7's messages.
- **`unconfirmed`** for anything else (timeout, non-2xx, unknown body) — the tool tells the agent it is not known whether the request arrived, and not to say it was sent.
- No automatic retry.

The tool result always states which of the three happened; the description tells agents to report "sent" to the user only for `sent`.

## Discovery (only when enabled)

The tool list, `/agent/mcp`, the server card, the ARD manifest's capabilities, ai.txt ("Actions") and the agent page all show the tool only when the flag is on — as for the contact action, and checked by `verify-mcp.mjs` in both modes.

## Before it can be switched on

1. Novoterm's developer: the reCAPTCHA exemption for form 21174 behind `X-Novoterm-Agent-Key` (step 1 above).
2. D2 and D3 done (they are shared with the contact action).
3. Novoterm confirms form 21174 is still monitored by the people who answer quote requests, and names a test inbox.
4. One authorised end-to-end test on staging: the request arrives and the tool reports `sent`; a deliberately invalid request reports `rejected` with the field message.

## Effort

About 1–1.5 days of development and tests once step 1 is agreed; the WordPress change is separate (Novoterm's developer). Swedish form only — an English quote form would need its own CF7 form in WordPress.
