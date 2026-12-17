# Readiness report: Campus Club Events

Updated on December 17, 2026 after the live sign-in and registration checks. The browser test below used a local test database. It did not use live credentials or call Gemini.

## 1. Live URL and how to verify it

Public app: https://webdev-273222012.onrender.com

- The site is live and `GET /health` returned HTTP 200. It reported that PostgreSQL (Neon) was connected.
- `GET /api/events` returned three clearly labeled demo events. The live page showed them under Upcoming Events.
- Google sign-in returned the student to the signed-in page. Joining an event added it to My registrations. The student confirmed cancellation after Render deployed `e173e65`.

How I checked: checked the public endpoints, the Render deploy status and the student’s live sign-in and registration results.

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
- Google sign-in is configured on the live site. If its settings are missing, the app shows a message and password sign-in remains available.

How I checked: read the routes and service error handling, and opened the live health, events, and Google start routes. Automated tests for the service and HTTP behavior are in `test/`.

## 4. Four states of one screen

The event list has loading, empty, error and success states. I ran `node scripts/browser-check.js` in Codespaces on December 17 and all four passed with local test data. That run also checked keyboard controls and the suggestions fallback. It did not change production data.

How I checked: delayed or changed the response in a local Chromium test. Existing screenshots are in `docs/screenshots/`.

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

1. **A real Gemini call has not been verified online.** The fallback passed in the local browser test. The live suggestions response still needs checking.
2. **The layout fix was verified locally.** After a delayed response for three events, the Account section stayed in place at 380, 768 and 1280 pixels. Verify the live page once the layout change is deployed.
3. **Exercise 5 still needs the classmate review.** The lecturer pairs students. There is no `REVIEW.md` or test-first review fix yet; the local check reported 3/6.
4. **The defence notes are a study draft.** Read them and practise explaining the project in your own words.

How I checked: ran the local browser and course checks and separated the results from what we observed on the live site.

## 8. Model feature

The provider client is `src/providers/model.js`. It sends the student's interests and public upcoming event details to Google's Gemini API when `GEMINI_API_KEY` is configured. The model returns event IDs only; the service checks those IDs against the current event list before displaying them. The request has an 8-second timeout, and the service falls back to the next three events by date. Do not enter private or sensitive information in the interests field.

The default model ID is `gemini-3.5-flash-lite`. Google currently lists a free tier and, for standard paid use, $0.30 per million input tokens and $2.50 per million output tokens. A sample estimate using 500 input and 200 output tokens is about $0.00065; actual use depends on the event list and token count. Pricing checked 2026-12-08: https://ai.google.dev/gemini-api/docs/pricing

How I checked: read the adapter and service, and checked Google's model pricing page. The production key and a successful live generation were not verified.

## 9. MCP server in production

The local stdio server keeps the two lecture tools and adds `list_events`, `get_event`, and `register_event`. Listing and reading events are public. Registration uses `MCP_TOKEN`, which must be a valid session token, and goes through the same event service as the HTTP API. The project MCP server is not deployed as a public service.

How I checked: read `mcp-server/server.js`, `mcp-server/project.js`, and `test/api.test.js`. The MCP tool tests use the shared service; no live MCP host was tested.
