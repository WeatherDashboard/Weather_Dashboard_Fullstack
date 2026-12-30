# Weather Dashboard Full-stack

A local full-stack weather dashboard. Search for a place, see the current conditions, a 7-day forecast and the hours of each day, and keep favourite locations, groups and preferences in PostgreSQL.

- **Client:** React 19, Vite 8, React Router 8, Material UI 9 (JavaScript)
- **Server:** Node.js 26, Express 5, Prisma 7 (JavaScript)
- **Database:** PostgreSQL 19 with Docker Compose
- **Weather data:** [Open-Meteo](https://open-meteo.com/), called only from the server
- **Tests:** Vitest against an isolated test database

This project continues the [frontend version](https://github.com/WeatherDashboard/Weather_Dashboard_Frontend) of Weather Dashboard.

![Favourites page](docs/screenshots/favourites.png)

## Features

- Search for a place; duplicate names are resolved by region and country.
- Current temperature, feels-like temperature, wind, precipitation and humidity, plus a 7-day forecast.
- Hourly temperature, conditions and chance of rain for the selected day (today by default).
- Favourite locations with labels, groups, search, group filter, sorting and pagination.
- Location groups with create, rename and delete (moving their locations to another group).
- Temperature unit and home location stored on the server.
- Forecasts cached for 15 minutes; when Open-Meteo is unavailable, expired data is shown with a clear stale warning.
- Loading, empty, validation, conflict, not-found and server-error states.
- Light and dark theme (the only setting kept in the browser).

## Project structure

```
client/          Vite + React app (pages, components, hooks, API-client functions)
server/          Express API (routes, validation, services, middleware), Prisma schema, migrations, seed and tests
docs/plan.md     Project plan and decisions
compose.yaml     PostgreSQL 19 service
```

## Prerequisites

- Node.js 26.14.0 or newer (`node -v`)
- Docker Desktop with Docker Compose (`docker --version`, `docker compose version`)
- Git

## Setup

Run every command from the repository root.

1. **Start the database**

   ```bash
   docker compose up -d
   ```

   Wait until `docker compose ps` shows `postgres` as `healthy`.

2. **Install dependencies** (root, client and server, through npm workspaces)

   ```bash
   npm install
   ```

3. **Configure the environment**

   ```bash
   cp server/.env.example server/.env
   cp server/.env.test.example server/.env.test
   ```

   On Windows PowerShell, `cp` works too. The files run as they are: `change_me` is the placeholder password that `compose.yaml` uses for the local database.

   To use your own password, set the `POSTGRES_PASSWORD` environment variable **before the first** `docker compose up -d` and write the same value in `DATABASE_URL` in both files. PostgreSQL reads it only when the volume is created.

4. **Apply the committed migrations** (this also generates the Prisma client)

   ```bash
   npm run db:deploy
   ```

5. **Seed the demo data**

   ```bash
   npm run db:seed
   ```

   The output must be `Seed finished: { groups: 2, locations: 5, preferences: 1 }`. You can also check the records with `npm run db:studio`.

6. **Start client and server together**

   ```bash
   npm run dev
   ```

   Open http://localhost:5173. The API runs on http://localhost:3000/api.

## Daily commands

| Command | What it does |
|---|---|
| `npm run dev` | Starts the API (port 3000) and the Vite client (port 5173) |
| `npm run db:up` | Starts PostgreSQL |
| `npm run db:logs` | Follows the PostgreSQL logs |
| `npm run db:studio` | Opens Prisma Studio on http://localhost:5555 |
| `npm run lint` | Runs Oxlint on client and server |
| `npm test` | Runs the backend tests |

## Stopping the services

- Stop `npm run dev` with `Ctrl+C`; the server closes its database connection on shutdown.
- Stop PostgreSQL with `npm run db:stop` (or `docker compose down`). The data stays in the `weather_postgres_data` volume.
- Do **not** use `docker compose down -v` during normal work: it deletes the volume and all data.

## Resetting development data safely

| Goal | Command |
|---|---|
| Restore the demo records | `npm run db:seed` (replaces the saved favourites, groups and preferences) |
| Rebuild the tables from the migrations and seed again (asks for confirmation) | `npm run db:reset` |

Both commands only touch the development database configured in `server/.env`.

## Running the tests

```bash
npm run db:up
npm test
```

- The tests use the database named in `server/.env.test` (`weather_dashboard_test`). It is created automatically if it does not exist, and the committed migrations are applied before the run.
- The setup refuses any database whose name does not end with `_test`, and every table is emptied before each test, so the runs are repeatable.
- Open-Meteo is mocked in the tests; no internet connection is needed.
- The suite covers full create, read, update and delete journeys, 400, 404 and 409 responses, search, filtering, sorting and pagination, the group delete transaction, the Open-Meteo adapter (success, server error, rate limit, timeout, malformed data) and the forecast cache with stale fallback.

## Production build

```bash
npm run build
npm start
```

`npm run build` creates `client/dist`. `npm start` runs Express, which serves the built client and the API from one origin on http://localhost:3000. PostgreSQL must be running.

## API overview

All responses are JSON. Success: `{ data }` or `{ data, page, pageSize, total }`. Errors: `{ message }`.

| Method | Path | Description |
|---|---|---|
| GET | `/api/health` | Health check |
| GET, POST | `/api/groups` | List groups with location counts, create a group |
| GET, PATCH, DELETE | `/api/groups/:id` | Read, rename or delete a group (`?moveTo=` moves its locations) |
| GET, POST | `/api/locations` | List saved locations (`search`, `groupId`, `latitude`, `longitude`, `sort`, `order`, `page`, `pageSize`), save a location |
| GET, PATCH, DELETE | `/api/locations/:id` | Read, edit (label, group) or delete a saved location |
| GET, PATCH | `/api/preferences` | Read or update the unit and the home location |
| GET | `/api/weather/search?name=` | Place search through Open-Meteo Geocoding |
| GET | `/api/weather/forecast?latitude=&longitude=&unit=` | Forecast through Open-Meteo, cached for 15 minutes |

The full contract, with inputs and error codes, is in [docs/plan.md](docs/plan.md).

## Screenshots

| Search | Forecast |
|---|---|
| ![Search page](docs/screenshots/home.png) | ![Forecast page](docs/screenshots/weather.png) |
| **Groups** | **Stale forecast warning** |
| ![Groups page](docs/screenshots/groups.png) | ![Stale forecast warning](docs/screenshots/stale.png) |
| **Settings (dark theme)** | **Mobile** |
| ![Settings page in dark theme](docs/screenshots/settings-dark.png) | ![Forecast on a phone](docs/screenshots/mobile-weather.png) |

## Known limitations

- Single-user and local only: there is no authentication, by design.
- Weather data depends on Open-Meteo; without internet, only cached forecasts (marked as stale) are available.
- Coordinates are rounded to 4 decimals (about 11 m), so two saved places closer than that count as the same place.
- `npm audit` reports advisories in `effect` and `mysql2`, dependencies of the Prisma CLI used only during development. `npm audit fix --force` would change Prisma to another major version and break the project, so it is not applied.

## Project plan

The scope, relational model, API contract, external data flow, validation rules, failure cases and test plan are in [docs/plan.md](docs/plan.md).

## License

[MIT](LICENSE)
