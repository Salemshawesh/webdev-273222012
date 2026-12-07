# Instructions for the agent

Read this file at the start of every session. Keep it short and correct; update it when the project changes.

## Project
<!-- One or two sentences: what the app does and for whom. Link SPEC.md. -->
Campus Club Events lets students browse club events, create accounts, register, and request event suggestions. Organizers can manage events. See `SPEC.md` for the acceptance criteria and `READINESS.md` for what is and is not verified online.

## Commands

- Install: `npm install`
- Run web app: `npm start` (port 3000, or `PORT`)
- Seed demo events explicitly: `npm run seed` (preserves existing events)
- Run MCP: `npm run mcp`
- Test app: `npm test`
- Test MCP: `node mcp-server/check.mjs -- npm run --silent mcp`
- Coverage: `npm run coverage` (100% service lines/functions/branches, 80% overall lines)
- MCP server: `node mcp-server/server.js`


## Conventions

- The project uses JavaScript and Node.js.
- Use camelCase for variables and functions.
- Keep backend code in `src/`.
- Keep HTTP routes in `src/routes/`.
- Keep business rules in `src/services/`.
- Keep database queries separate from business logic.
- Keep frontend HTML, CSS and JavaScript in `public/`.
- Keep automated tests in `test/`.
- HTTP routes return JSON responses with correct status codes.
- MCP tools must use the same service functions as HTTP routes.
- Never commit passwords or API keys.

## Layers
<!-- Fill in the file or folder for each layer. -->
The active app handles website requests and MCP requests through the same business rules:

- Website: `src/server.js` → `src/app.js` → `src/routes/` → `src/services/` → `src/data/store.js` → SQLite locally or PostgreSQL when `DATABASE_URL` is set.
- Project MCP tool: `mcp-server/server.js` → `mcp-server/project.js` → **the same service functions** → `src/data/store.js`.

`src/data/events.js` is an earlier SQLite-only adapter and is not used by the active server. Use `src/data/store.js` for current features. The three project MCP tools (`list_events`, `get_event`, `register_event`) and the two lecture tools are implemented. The first two project tools are public; event registration needs a valid session token from `MCP_TOKEN`. Numbered migrations are in `src/migrations/`; do not edit one after it has run. The course expects Neon PostgreSQL in production, so set `DATABASE_URL` on Render and confirm `/health` says `storage: "postgres"`.

A route handler reads the request and turns a result into a status code. A service holds the
rules and knows nothing about HTTP or about MCP. Only the data layer writes SQL. An MCP tool
that talks to the database directly is a second, unguarded way into your data: never add one.

## The model feature
<!-- Provider, env var, and the call site. -->
- Provider client: `src/providers/model.js`; it calls Google Gemini (`MODEL_NAME`, default `gemini-3.5-flash-lite`).
- The key comes from `GEMINI_API_KEY`; do not commit or log it.
- The provider call has a timeout. `src/services/suggestions.js` returns the next events by date when the key is missing, the call fails, or the result is invalid.
- The selected event IDs are checked against the current database list before display.
- Tests inject fake clients and do not call the paid provider.

## The MCP server
<!-- Where it lives and how it authenticates. -->
- The server lives in `mcp-server/` and still includes the two Exercise 1 lecture tools.
- `list_events`, `get_event`, and `register_event` use the same event service as the website; MCP code does not issue SQL.
- `MCP_TOKEN` identifies a normal signed-in session. Listing and reading are public; registering requires that session and the same capacity/duplicate rules as HTTP.
- Adding a tool means adding a row to the table in `SPEC.md` too.

## Tests and coverage
- Every acceptance criterion in `SPEC.md` has an id like `AC-3`, and a test whose title contains that id.
- The coverage gate runs in CI: 100% of the service layer, 80% overall.
- A test is evidence. Changing a test so the code passes destroys the evidence.

## Always ask before
- deleting files or folders
- editing a migration that has already run
- installing or removing dependencies
- pushing, tagging or changing CI
- anything that touches secrets or `.env`
- changing an authentication or authorization rule
- adding, renaming or removing an MCP tool
- changing a coverage threshold
- sending user data to a third-party model

## Never
- commit secrets, passwords, API keys or an OAuth client secret
- weaken or delete a test to make it pass
- lower a coverage threshold or switch off a CI job to make the build green
- add an MCP tool that reaches past the service layer
- log a prompt that contains somebody's personal data
