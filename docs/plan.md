# Weather Dashboard Full-stack — Project Plan

This plan was written before implementation. The original sections stay as they were; later decisions are appended in "Changes during development".

## 1. Scope and user journey

### Goal
Turn the existing Weather Dashboard frontend into a local, single-user full-stack application. React keeps the routes, the main journey and the Material UI interface. Express becomes the only place that talks to Open-Meteo, and PostgreSQL stores everything the user owns: favourite locations, location groups and preferences.

### Main end-to-end task
1. The user searches for a place by name.
2. If several places share the name, the user picks the right one by region and country.
3. The user sees the current conditions and a 7-day forecast in the preferred temperature unit.
4. The user saves the place as a favourite, gives it a label, puts it in a group and can mark it as the home location.
5. On the next visit, the home location and the favourites are one click away, even after a server restart.

### Must-haves
- Location search with duplicate place names resolved by region and country.
- Current temperature, feels-like temperature, wind, precipitation and humidity, plus a 7-day forecast.
- Favourite locations stored in PostgreSQL, with search, group filter, sorting and pagination.
- Location groups (for example Home and Trips) with create, rename and delete (moving their locations).
- A preferred temperature unit and a home location stored in PostgreSQL.
- Skeleton, empty, success, validation, conflict, not-found, server-error and retry states.
- Forecasts cached for a short time; cached data shown after expiry only with a visible stale label.
- Backend tests on an isolated test database.

### Optional work (only after the main journey works)
- Visual polish of the cards and icons.
- A production build served by Express on one origin.

### Exclusions
Authentication and roles, payments, real-time features, cloud deployment, microservices, more than one database and any public API other than Open-Meteo.

### Routes
| Route | Page |
|---|---|
| `/` | Search, home location shortcut and favourite shortcuts |
| `/weather/:latitude/:longitude` | Current conditions, 7-day forecast and favourite button |
| `/favourites` | Saved locations with search, group filter, sorting, pagination, edit, home and delete |
| `/groups` | Location groups with create, rename and delete |
| `/settings` | Temperature unit (stored on the server) and theme (stored in the browser) |
| `*` | Not found |

## 2. Architecture

- **Repository:** `client/` (Vite + React, JavaScript) and `server/` (Express 5 + Prisma 7, JavaScript), joined by npm workspaces. One `npm install` and one `package-lock.json` cover the root, client and server manifests. `npm run dev` starts both with `concurrently`.
- **Server layers:** routes (thin) → validation → services (logic and Prisma queries). `services/openMeteo.js` is the only adapter for the external API. One Prisma client is created in `lib/prisma.js` and closed on shutdown.
- **App and server:** `app.js` builds the Express app; `server.js` only starts it. Tests use the app without starting the real server.
- **Client layers:** route pages, reusable components, custom Hooks and API-client functions in `src/api/`. Components never call `fetch` directly.
- **Development:** the Vite dev server proxies `/api` to Express on port 3000.
- **Production:** `npm run build` creates `client/dist`; `npm start` runs Express, which serves the API and the built client from one origin.
- **Database:** PostgreSQL 19 in Docker Compose with a healthcheck and a named volume.
- **Language:** JavaScript everywhere. The Prisma client generated in `server/generated/prisma` is TypeScript, is not committed and is run by `tsx`.

## 3. Relational model

| Table | Columns and types | Keys and constraints | Deletion behaviour | Indexes |
|---|---|---|---|---|
| `location_groups` | `id` serial, `name` varchar(40), `createdAt`, `updatedAt` timestamps | PK `id`, `name` unique | Deleting a group sets `groupId` to NULL on its locations, or moves them to another group in a transaction | unique `name` |
| `saved_locations` | `id` serial, `name` varchar(120), `region` varchar(120), `country` varchar(120), `countryCode` varchar(2), `latitude` double, `longitude` double, `label` varchar(60) nullable, `groupId` int nullable, `createdAt`, `updatedAt` | PK `id`, unique (`latitude`, `longitude`), FK `groupId` → `location_groups.id` | Deleting a location sets the default location in preferences to NULL | unique (`latitude`, `longitude`), (`groupId`, `name`), `createdAt` |
| `weather_preferences` | `id` serial, `unit` enum `TemperatureUnit` (`celsius`, `fahrenheit`), `defaultLocationId` int nullable, `createdAt`, `updatedAt` | PK `id`, FK `defaultLocationId` → `saved_locations.id` | — | `defaultLocationId` |
| `forecast_cache` | `id` serial, `latitude`, `longitude` double, `unit` enum, `payload` jsonb, `fetchedAt`, `expiresAt`, `createdAt`, `updatedAt` | PK `id`, unique (`latitude`, `longitude`, `unit`) | — | unique key, `expiresAt` |

- Relationships: one group has many saved locations; the preferences row points to one saved location as the home location.
- Coordinates are rounded to 4 decimals (about 11 m) on the server before they are saved or compared, so the latitude/longitude unique constraint also catches the same place returned with slightly different decimals.
- The app has one user, so `weather_preferences` holds a single row, created on first read.
- Names stay the same from the tables to the API payloads and the React models: `name`, `region`, `country`, `countryCode`, `latitude`, `longitude`, `label`, `groupId`, `unit`, `defaultLocationId`.

## 4. API contract

Success responses use `{ data }`, or `{ data, page, pageSize, total }` for paginated lists. Errors use `{ message }`.

| Method | Path | Input | Success | Errors |
|---|---|---|---|---|
| GET | `/api/health` | — | 200 `{ data: { status } }` | — |
| GET | `/api/groups` | — | 200, groups by name with `locationCount` | 500 |
| POST | `/api/groups` | body `name` (1–40 characters) | 201 + `Location` header | 400, 409 |
| GET | `/api/groups/:id` | `id` positive integer | 200 | 400, 404 |
| PATCH | `/api/groups/:id` | body `name` | 200 | 400, 404, 409 |
| DELETE | `/api/groups/:id` | optional query `moveTo` (another group id) | 204 | 400, 404 |
| GET | `/api/locations` | query `search` (≤100), `groupId` (id or `none`), `latitude` + `longitude`, `sort` (`name`, `country`, `createdAt`), `order` (`asc`, `desc`), `page` (≥1), `pageSize` (1–100, default 20) | 200 `{ data, page, pageSize, total }` | 400 |
| POST | `/api/locations` | body `name`, `latitude`, `longitude`, optional `region`, `country`, `countryCode`, `label`, `groupId` | 201 + `Location` header | 400, 409 |
| GET | `/api/locations/:id` | `id` | 200 | 400, 404 |
| PATCH | `/api/locations/:id` | body `label` and/or `groupId` (`null` clears) | 200 | 400, 404 |
| DELETE | `/api/locations/:id` | `id` | 204 | 400, 404 |
| GET | `/api/preferences` | — | 200 `{ unit, defaultLocationId, defaultLocation }` | 500 |
| PATCH | `/api/preferences` | body `unit` and/or `defaultLocationId` | 200 | 400 |
| GET | `/api/weather/search` | query `name` (2–100) | 200, normalized locations without duplicates | 400, 502, 503, 504 |
| GET | `/api/weather/forecast` | query `latitude`, `longitude`, `unit` | 200, forecast with `fetchedAt`, `expiresAt`, `source`, `isStale` | 400, 502, 503, 504 |

- 409 is returned for a duplicate group name and for a location that is already saved.
- Unexpected errors return 500 with the generic message "Internal server error".
- Requests from origins other than `CLIENT_ORIGIN` are rejected with 403.

## 5. External data flow

1. React requests `/api/weather/forecast` with coordinates and the unit.
2. Express validates the query and rounds the coordinates.
3. The service looks for a `forecast_cache` row with the same latitude, longitude and unit.
4. A row that has not expired is returned with `source: 'cache'`.
5. Otherwise the adapter calls the Open-Meteo Forecast API with an 8-second timeout, checks the shape of the response and normalizes it into `current`, `daily` and `units`.
6. Only valid normalized data is written to the cache (upsert, `expiresAt` 15 minutes later) and returned with `source: 'live'`.
7. If the provider fails and an expired row exists, that row is returned with `isStale: true`, and the interface shows when the data was fetched.
8. If the provider fails and nothing is cached, the API returns 502, 503 or 504 with a clear message.

- Search requests follow steps 1, 2, 5 and 8 without a cache; duplicate results with the same rounded coordinates are removed.
- **Cache decision:** forecasts are cached because the same places are opened repeatedly and Open-Meteo asks for fair use. A short lifetime keeps the data fresh, and the stale fallback improves reliability. Search results are not cached.
- **Database writes:** only the cache table is written during this flow. Favourites never depend on the provider, so a provider failure cannot corrupt local records.

## 6. Validation

| Layer | Checks |
|---|---|
| Client | Search 2–100 characters, group name 1–40, label up to 60, disabled buttons while saving, messages under the fields |
| Server (authoritative) | Path ids are positive integers; query values use allowlists (`sort`, `order`, `unit`, `groupId`); text is trimmed and length-checked; coordinates are numbers within ±90 and ±180; referenced groups and locations must exist; bodies must be JSON objects; nothing from `req.query` or `req.body` is passed to Prisma unchecked |
| Database | Primary and foreign keys, unique group names, unique coordinates, unique cache key, column lengths, enum for the unit |

## 7. Failure cases

| Case | Behaviour |
|---|---|
| Invalid input | 400 with a message; the form shows it |
| Unknown id | 404 "Group not found" or "Location not found" |
| Duplicate group name or saved place | 409; the interface explains the conflict |
| Unknown API route | 404 "Route not found" |
| Malformed JSON body | 400 "The request body must be valid JSON" |
| Database stopped | 500 "Internal server error"; the interface shows an error with Retry |
| API server stopped | The client shows "The server is not reachable" with Retry |
| Open-Meteo timeout | 504; stale cache if available |
| Open-Meteo rate limit (429) | 503; stale cache if available |
| Open-Meteo error or malformed data | 502; nothing is written to the cache |
| Deleted home location | The foreign key sets `defaultLocationId` to NULL |
| Deleted group | Locations become ungrouped or move to the chosen group in one transaction |

## 8. Interface and accessibility

- Material UI with the existing theme (light and dark), cards and responsive layout from 375 px wide.
- One `h1` per page, `h2` for sections, visible labels for every field and select, `aria-label` on icon buttons, dialogs labelled by their titles.
- Loading skeletons use `role="status"`; results and counts are announced with `role="status"`; snackbars confirm every change.
- The stale label is a warning alert with text, not only colour.
- Everything works with the keyboard: skip link, focusable list actions, dialogs that keep focus, Escape to clear the search.
- The theme is the only value kept in browser storage.

## 9. Task and test plan

### Tasks
| Stage | Work |
|---|---|
| 00 | Repository setup |
| 01 | This plan |
| 02 | Import the frontend into `client/` |
| 03 | Express skeleton with health route and central errors |
| 04 | Docker Compose, Prisma schema, first migration, seed |
| 05 | Validation helpers and `/api/groups`, Vitest with an isolated test database |
| 06 | `/api/locations` with search, filter, sorting and pagination |
| 07 | `/api/preferences` |
| 08 | `/api/weather` proxy with cache and stale labelling |
| 09 | Client request layer and Vite proxy |
| 10 | Favourites and preferences through the API |
| 11 | Favourites management and groups page |
| 12 | Reliability and accessibility review, production build |
| 13 | README, screenshots and final evidence |

### Tests (Vitest, `server/tests/`)
- A full create, read, update and delete journey for groups and for locations against `weather_dashboard_test`.
- 400 for invalid input, 404 for missing records and routes, 409 for duplicate names and coordinates.
- Search, group filter, sorting and pagination of saved locations.
- The transaction that moves locations and deletes a group.
- The Open-Meteo adapter with mocked responses: success, server error, rate limit, timeout and malformed data.
- The forecast cache: live then cached, stale fallback, and no cache write for malformed data.
- The test database is created if missing, migrations are applied before the run and every table is emptied before each test, so runs do not depend on earlier records.

## 10. Completion evidence

### Delivered against the plan
| Plan item | Status |
|---|---|
| Search with duplicate names resolved by region and country | Done |
| Current conditions and 7-day forecast in the saved unit | Done |
| Favourites with labels, groups, search, filter, sorting and pagination | Done |
| Location groups with create, rename and delete with move (transaction) | Done |
| Unit and home location stored in PostgreSQL | Done |
| Forecast cache (15 minutes) with stale labelling | Done |
| Loading, empty, success, validation, conflict, not-found and server-error states | Done |
| Production build served by Express | Done |
| Hourly forecast for each day (added during development, section 11) | Done |

### Tests
- `npm test`: 21 tests passed in 5 files (groups, locations, preferences, middleware, Open-Meteo adapter and forecast cache).
- Runs are repeatable: the test database is created and migrated automatically and every table is emptied before each test.

### Checks on the production build (2026-12-30, Chrome)
- Database unavailable, server stopped, provider unavailable without cache: the interface shows a clear message with Retry. Provider unavailable with an expired cache row: the saved forecast is shown with a stale warning.
- Keyboard only: every link, filter, list action and page button on Favourites is reachable with Tab, Escape closes the dialogs and focus returns to the button that opened them, and Enter on a day card changes the hourly forecast.
- Lighthouse 13.9 accessibility: Home 100, Forecast 100, Favourites 100, Groups 100, Settings 100.
- No horizontal page scrolling at 375 px and one `h1` on every route.
- No console errors or warnings while opening every page.

### Screenshots
See `docs/screenshots/` and the README.

### Known limitations
Single-user and local by design; forecasts depend on Open-Meteo, with cached data marked as stale when it is unavailable; coordinates are rounded to 4 decimals; the client has no automated tests; `npm audit` advisories in Prisma CLI dependencies are not fixed with `--force` because that would change the major version of Prisma.

## 11. Changes during development

Decisions that differ from this plan are appended below, oldest first.

### 2026-12-30 — After Stage 12: hourly forecast
- **Planned:** current conditions and a 7-day daily forecast (sections 1 and 5).
- **Changed to:** the forecast also asks Open-Meteo for hourly temperature, weather code, rain probability and day or night. Each day in `daily` carries its `hours`, and selecting a day card shows its hours below the 7-day forecast. Today is selected first and starts from the current hour.
- **Reason:** hourly temperatures were requested after the main journey was finished. The data comes from the same Open-Meteo request and is cached in the same `payload` column, so no migration or new dependency was needed.

### 2026-12-30 — Stage 13: placeholder database password
- **Planned:** PostgreSQL 19 in Docker Compose (section 2), first set up with a fixed local password in `compose.yaml`.
- **Changed to:** `compose.yaml` reads `POSTGRES_PASSWORD` from the environment and falls back to the placeholder used in the `.env.example` files.
- **Reason:** no chosen password stays in the repository, and a fresh clone still starts without editing any file.

### 2026-12-30 — Stage 13: wireframes
- **Planned:** section 8 described the interface in words, without wireframes.
- **Changed to:** the layouts of the main screens are recorded below. They were drawn after implementation and show the delivered interface.
- **Reason:** the wireframes were missing from the original proposal.

```
Search  /                               Forecast  /weather/:latitude/:longitude
+----------------------------------+    +----------------------------------+
| Weather Dashboard   [navigation] |    | Weather Dashboard   [navigation] |
+----------------------------------+    +----------------------------------+
| h1 Search the weather            |    | h1 Place name      [Favourite]   |
| [ City or place        ][Search] |    | [ Stale data warning, if any   ] |
|                                  |    | +------------------------------+ |
|  Results: list of places with    |    | | Now: icon, temp | 4 metrics  | |
|  region, country and code        |    | +------------------------------+ |
|  or, before a search:            |    | h2 7-day forecast                |
|  [Open home] (fav) (fav) (fav)   |    | [Today][Day 2][Day 3] ... [Day 7]|
|                                  |    | h2 Hourly forecast · chosen day  |
|                                  |    | [Now][14:00][15:00][16:00] ... > |
+----------------------------------+    +----------------------------------+

Favourites  /favourites                 Groups  /groups
+----------------------------------+    +----------------------------------+
| Weather Dashboard   [navigation] |    | Weather Dashboard   [navigation] |
+----------------------------------+    +----------------------------------+
| h1 Favourite locations           |    | h1 Location groups  [New group]  |
| n locations saved                |    | +------------------------------+ |
| [Search][Group v][Sort v][Search]|    | | Home    2 locations  [E][D]  | |
| +------------------------------+ |    | | Trips   2 locations  [E][D]  | |
| | Name · label (group)[H][E][D]| |    | +------------------------------+ |
| | Name         (group)[H][E][D]| |    |                                  |
| +------------------------------+ |    | Dialogs: create, rename, delete  |
|            < 1 2 >               |    | with "Move locations to"         |
+----------------------------------+    +----------------------------------+

[H] set as home   [E] edit or rename   [D] delete
```

- **Phone (375 px):** the navigation shows icons only, forms and metric tiles stack, and the day and hour rows scroll sideways inside their own area.
