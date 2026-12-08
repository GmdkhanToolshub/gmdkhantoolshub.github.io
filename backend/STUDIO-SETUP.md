# GM AI App Studio: setup and status

## Works now (no server, no cost)
`/ai-app-studio/`: six demonstration apps, code editor, sandboxed preview (desktop, tablet, mobile, new tab), resizable panels,
version history, My Projects (kept in the visitor's browser), ZIP, single-file and single-HTML downloads.

## Built but NOT running
Server routes in `src/studio.js` and `src/ai-providers.js`: AI generation and AI editing, monthly quota (Free 3, Premium 100),
site-wide daily cap, rate limit, owner usage report and per-member limit. Tested with a stand-in for the AI service only.
No real AI request has ever been made, and the Anthropic SDK call has not been run against the real SDK.

## Not built
Admin screen for the studio (the two owner endpoints exist; there is no page), GitHub export, cloud project storage and its
2-project free limit, price management, provider settings screen, priority processing, frameworks other than HTML/CSS/JavaScript,
database hosting or sign-in for generated apps.

## What you need
| Need | Cost note |
|---|---|
| Cloudflare account, Workers and D1 (the accounts server already planned here) | Password hashing probably needs the paid Workers plan (about $5/month) |
| Email sending (Resend) for member sign-up | Check their current plan |
| One AI provider key | Paid per use. This is the main cost |

Supabase is not used: the site already has its own member accounts, and a second sign-in system was avoided.

## Cost warning, read before switching on
The default model is `claude-opus-5-5` ($4 per million input tokens, $20 per million output tokens at the time of writing).
One generation can use up to 32,000 output tokens, so up to about $0.65; an edit also sends the existing files.
50 generations a day (the default cap) could therefore cost about $30 or more a day in the worst case, and one Premium
member using 100 a month could cost about $65. Premium has no price yet. Start with a small `STUDIO_DAILY_CAP` and set a
spending limit in the provider's console. A cheaper model can be chosen with `STUDIO_MODEL`.

## Steps (run in `backend/`)
1. Follow `README.md` to create the D1 database and deploy the accounts server.
2. `npm install @anthropic-ai/sdk` (only for the Anthropic provider).
3. `npx wrangler d1 migrations apply gm-payments --remote` (applies `0004_studio.sql`).
4. Set the key: `npx wrangler secret put ANTHROPIC_API_KEY` (type it yourself; never put it in a file).
5. In `wrangler.toml` under `[vars]`: `STUDIO_PROVIDER = "anthropic"`, `STUDIO_FREE_LIMIT = "3"`,
   `STUDIO_PREMIUM_LIMIT = "100"`, `STUDIO_DAILY_CAP = "10"`. Optional: `STUDIO_MODEL`, `STUDIO_EFFORT`.
6. `npx wrangler deploy`.
7. Set `apiBase` in `assets/js/account-config.js`, then in the site folder run `node build/make-studio.mjs`,
   `node build/add-studio-nav.mjs` and `python build/bump.py <site folder>`. Setting `apiBase` also switches on member
   accounts elsewhere on the site, so test the whole sign-up and approval journey first.
8. Before opening it to the public, update the privacy policy and terms: prompts and project files are sent to the AI provider.
9. Make one real generation and one edit yourself and check the result, the count and the provider's bill.

Other providers: `STUDIO_PROVIDER = "gemini"` (`GEMINI_API_KEY`, `STUDIO_MODEL`) or `"openai"`
(`OPENAI_API_KEY`, `OPENAI_BASE_URL` starting with https, `STUDIO_MODEL`).

## Owner endpoints (signed-in owner, with CSRF token)
- `GET /api/admin/studio/usage`: this month's generations, failures and tokens, per member.
- `PUT /api/admin/studio/limits/{userId}` with `{"monthly_limit": 20}` or `null` to return to the plan limit.
- Approve, reject, suspend and expiry use the existing member administration.

## Security notes
- Keys are Worker secrets. Prompts and generated files are not stored on the server.
- Generated code runs in an iframe without `allow-same-origin`, with its own policy that blocks network requests.
  A separate preview domain would add another layer if the studio becomes busy.
- Projects are in browser storage: anyone using the same browser profile can see them.

## Tests
`node build/test-studio.js` (site rules and demos) and `npm test` in `backend/` (includes `test/studio.mjs`).
