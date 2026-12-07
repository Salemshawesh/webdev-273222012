# Readiness report: Campus Club Events

This report is based on the repository and live-browser checks on 2026-12-08, after commit `7e05136` was deployed. GitHub Actions run 7 passed. A green automated check does not prove every live sign-in, registration, or provider flow works.

## 1. Live URL and how to verify it

Public app: https://webdev-273222012.onrender.com

- The homepage loaded in the browser and showed the account, events, registration, and suggestion sections.
- `GET /health` returned HTTP 200 with `{"status":"ok","db":"ok","storage":"postgres"}`. This confirms the live app selected PostgreSQL (Neon).
- `GET /api/events` returned HTTP 200 with `[]`; the live page showed “No upcoming events.”
- `GET /auth/google` returned `{"error":"Google sign-in is not configured yet. Please use password sign-in."}`. This is the safe configuration message added in commit `7e05136`.

How I checked: opened the public page and the `/health`, `/api/events`, and `/auth/google` routes in the browser. [GitHub Actions run 7](https://github.com/Salemshawesh/webdev-273222012/actions/runs/47946099337) passed on commit `7e05136`; its test, coverage, MCP, spec, and Docker jobs were green. I did not complete a live account-to-registration browser flow.

## 2. Environment variables

| Name | Purpose | Where it belongs | Secret? |
|---|---|---|---|
| `PORT` | Web server port; Render sets this | Render or local shell | No |
| `DATABASE_URL` | PostgreSQL connection; use the Neon URL in production | Render environment settings | Yes |
| `DATABASE_PATH` | Local SQLite file when `DATABASE_URL` is unset | Local shell | No |
| `PUBLIC_BASE_URL` | Public app URL used to form the Google callback | Render environment settings | No |
| `GOOGLE_CLIENT_ID` | Google sign-in client ID | Render environment settings | Usually public, but keep with app config |
| `GOOGLE_CLIENT_SECRET` | Google sign-in client secret | Render environment settings | Yes |
| `GEMINI_API_KEY` | Enables live event suggestions | Render environment settings | Yes |
| `MODEL_NAME` | Optional model override; default is `gemini-3.5-flash-lite` | Render or local shell | No |
| `MCP_TOKEN` | Optional signed-in session token for MCP registration | MCP host environment | Yes |
| `NODE_ENV` | Runtime mode | Render or local shell | No |

How I checked: compared `.env.example`, `src/app.js`, `src/data/store.js`, and both provider adapters. No real secret values were read. The live health check confirms `storage: "postgres"`.

## 3. What happens when things fail

- A database error returns a generic JSON error instead of exposing a stack trace.
- An empty events table returns HTTP 200 with `[]`; the page shows a separate empty message.
- A failed browser request shows a readable retry message.
- Missing or invalid sessions cannot register for events. The API checks duplicate registrations, event capacity, event ownership, and private registration ownership.
- Gemini failures, timeouts, missing keys, or invalid event IDs produce a date-ordered fallback.
- Google sign-in is not configured online. The live route now reports that configuration is missing; set `PUBLIC_BASE_URL`, `GOOGLE_CLIENT_ID`, and `GOOGLE_CLIENT_SECRET` in Render and use the exact callback URI shown below.

How I checked: read the routes and service error handling, and opened the live health, events, and Google start routes. Automated tests for the service and HTTP behavior are in `test/`.

## 4. Four states of one screen

The events screen has loading, empty, error, and success states. Committed screenshots for these states are in `docs/screenshots/`. `scripts/browser-check.js` documents a local browser flow with test data, including account creation, sign-in, registering and cancelling, and a model-offline fallback. That browser script is not part of CI, and it was not rerun in this environment because `npm` and `node_modules` are unavailable.

How I checked: reviewed the event renderer, the browser-check script, and the screenshots. The live deployment currently exercises only the empty state because its event API returns `[]`.

## 5. Request waterfall

The page loads `styles.css`, `events.js`, and `account.js`. The event script then requests `GET /api/events`; the account script requests `/api/me`. The event cards are built in the browser with `textContent`. The live request timing was not measured during this check. The local browser-check script can print resource timing when run with its Playwright browser installed.

How I checked: read `public/index.html`, `public/events.js`, and `public/account.js`. No live waterfall timings are claimed.

## 6. Security basics checked

- Local passwords are salted and hashed with `scrypt`; the database stores a hash, not the password.
- Sessions use random tokens; the database stores their SHA-256 digests. Session cookies are HttpOnly and SameSite=Lax, and are Secure when `PUBLIC_BASE_URL` uses HTTPS.
- Google sign-in checks the verified email, OAuth state, nonce, and PKCE verifier before issuing a normal session.
- Event queries use parameters. Browser text is inserted with `textContent`.
- Mutating requests require JSON and reject cross-origin requests when the browser supplies an Origin or cross-site fetch marker.
- No live secret values were inspected. No complete Git-history secret scan or independent penetration test has been done.

How I checked: read the auth, provider, route, and data-layer source plus the committed-secret check. These checks do not prove the Render secrets are configured or that the whole app has no security issues.

## 7. Known gaps, ranked by risk

1. **The live site has no events.** `GET /api/events` returns `[]`, so registration cannot be demonstrated online until the Neon database has events. The seed command is explicit and never runs at server startup. Its sample dates now move forward.
2. **Google sign-in is not configured on Render.** The live route says so. Set `PUBLIC_BASE_URL`, `GOOGLE_CLIENT_ID`, and `GOOGLE_CLIENT_SECRET`. The Google Console callback must exactly be `https://webdev-273222012.onrender.com/auth/google/callback`.
3. **A real Gemini call has not been verified online.** Missing keys and provider failures have a tested fallback. Do not claim a live model response until one is observed.
4. **Two UI checklist items remain unverified:** keyboard-only completion of the main flow and whether the page shifts when event cards load. They remain unticked in `docs/UI.md` until checked.
5. **Exercise 5 is incomplete without the classmate review.** The course page says the lecturer pairs students to review each other. There is no `REVIEW.md` or test-first review-fix pair yet. The local self-check currently reports 3/6; do not invent review results. Ask the lecturer for your peer if nobody has been assigned.
6. **The defence notes are a study draft.** Read them, make sure you understand them, and personalize the answers in your own words.

How I checked: compared source, docs, test names, Git history, and live routes. GitHub Actions run 7 passed on the current deployed commit. `node checks/ex5.mjs` reports 3/6 because the real peer review and test-first commits are missing. I did not rerun the full suite locally because npm is not installed in this environment.

## 8. Model feature

The provider client is `src/providers/model.js`. It sends the student's interests and public upcoming event details to Google's Gemini API when `GEMINI_API_KEY` is configured. The model returns event IDs only; the service checks those IDs against the current event list before displaying them. The request has an 8-second timeout, and the service falls back to the next three events by date. Do not enter private or sensitive information in the interests field.

The default model ID is `gemini-3.5-flash-lite`. Google currently lists a free tier and, for standard paid use, $0.30 per million input tokens and $2.50 per million output tokens. A sample estimate using 500 input and 200 output tokens is about $0.00065; actual use depends on the event list and token count. Pricing checked 2026-12-08: https://ai.google.dev/gemini-api/docs/pricing

How I checked: read the adapter and service, and checked Google's model pricing page. The production key and a successful live generation were not verified.

## 9. MCP server in production

The local stdio server keeps the two lecture tools and adds `list_events`, `get_event`, and `register_event`. Listing and reading events are public. Registration uses `MCP_TOKEN`, which must be a valid session token, and goes through the same event service as the HTTP API. The project MCP server is not deployed as a public service.

How I checked: read `mcp-server/server.js`, `mcp-server/project.js`, and `test/api.test.js`. The MCP tool tests use the shared service; no live MCP host was tested.
