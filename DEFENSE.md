# Defence notes — simple study draft

These notes explain what the repository currently does. Read them, make sure each part makes sense, and change the wording so it sounds like me before the defence.

## What it does

Campus Club Events helps students find university club events. A student can make an account, sign in, register for an event, and cancel a registration. An organizer can add or edit events. The suggestions page asks Gemini to choose from real upcoming events; if Gemini is unavailable, the app shows the next events by date.

For a demo, open the public page, show the event list, create or sign into a test account, register and cancel. The live list is currently empty, so events must be added before that part can be shown. Google sign-in also needs its Render settings fixed before I can demonstrate it online.

## The three files I will open

1. `src/services/events.js`, because it contains the rules for registration, event capacity, and organizer permissions.
2. `src/routes/events.js`, because it shows how an HTTP request calls the service instead of putting the rules in the route.
3. `src/data/store.js`, because it reads and writes the database and supports local SQLite or PostgreSQL through `DATABASE_URL`.

## Decisions I can explain

- **Stack:** The app uses Node.js and Express on the server, with plain HTML, CSS, and JavaScript in the browser. This keeps the project small. SQLite is used locally; PostgreSQL is selected when `DATABASE_URL` is set.
- **Where rules live:** The route receives the request. The service checks the rule. The data layer runs the database query. The website and MCP tools reuse the same service rules.
- **Accounts and permissions:** Passwords are salted and hashed. The app stores a hash of each random session token. Students can register for events; only organizers can create events, and an organizer can edit only their own event.
- **The model:** Gemini Flash-Lite receives the student's interests and public upcoming event details. It returns event IDs. The app checks those IDs against the current event list. If the provider fails, the app shows upcoming events in date order.
- **MCP tools:** `list_events` and `get_event` read public event information. `register_event` needs a valid signed-in session token. The MCP tools call the same service as the website and do not write their own SQL.
- **Database:** Events, users, sessions, registrations, and OAuth states are stored in tables. A registration connects one user to one event. The database prevents the same user from registering twice for the same event.

## How I know it works

The tests cover the acceptance criteria AC-1 through AC-10. GitHub Actions [run 7](https://github.com/Salemshawesh/webdev-273222012/actions/runs/47946099337) passed for commit `7e05136`. The live health route says the database is PostgreSQL, but the live event list is empty and Google sign-in reports that it is not configured. Passing tests does not prove every live flow works. The browser check script covers local account and event flows, but it was not rerun in this environment.

## What is still wrong

The live database is Neon/PostgreSQL but currently has no events. Google sign-in is not configured on Render. I have not verified a real Gemini request online. The UI checklist still has two items to verify. Exercise 5 requires a real classmate review; I must not invent one. I need to ask the lecturer who my peer is if nobody has been assigned.

## The thing in this repository I did not write and cannot explain

This needs my honest final answer. A useful part to study is the transaction in `src/data/store.js`: it checks event capacity and inserts the registration as one database operation so two students cannot take the last place at once. I should read it and explain the begin, commit, and rollback steps. If I can explain it, I should name another part I truly find difficult instead.
