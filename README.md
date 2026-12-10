# Sweety – Blood Glucose Tracker

Patient-facing blood glucose tracker (up to 4 readings/day) with daily / month-to-date / monthly reports, plus a doctor role for assigned patients.

Stack: **React (Vite) + Redux Toolkit + Tailwind**, **Node/Express**, **PostgreSQL (`pg`)**, optional **Redis** (report cache) + **BullMQ** (daily reminder log).

## Features

- Sign up / log in with bcrypt passwords and access + refresh tokens
- Add / view / edit / delete glucose readings with assignment validation messages
- Paginated readings list (`?page=&limit=&date=`)
- Reports: daily, month-to-date, previous full month
- Doctor portal: list assigned patients and view their reports (read-only)
- Postgres enums for `user_role` and `reading_slot`
- All time fields stored as **Unix epoch milliseconds** (`BIGINT`)

## Prerequisites

- Node.js 20+
- Docker Desktop (recommended) **or** a local PostgreSQL 16
- Redis optional (API works without it; cache/worker skip gracefully)

> **Windows note:** Docker needs WSL2. If Docker is unavailable, install PostgreSQL locally and point `DATABASE_URL` at it.

## Quick start (Docker Postgres + Redis)

```bash
docker compose up -d postgres redis
```

Apply schema (first run of the postgres container auto-loads `server/db/schema.sql`; re-apply manually if needed):

```bash
docker compose exec -T postgres psql -U sweety -d sweety < server/db/schema.sql
```

### API

```bash
cd server
cp .env.example .env   # if needed
npm install
npm run seed
npm run dev
# http://localhost:5000/health
```

### Client

```bash
cd client
npm install
npm run dev
# http://localhost:5173  (proxies /api → :5000)
```

### Full stack via Compose (optional)

```bash
docker compose up -d --build
```

## Demo accounts (after seed)

| Role    | Email                 | Password      |
|---------|-----------------------|---------------|
| Patient | `patient@sweety.test` | `password123` |
| Doctor  | `doctor@sweety.test`  | `password123` |

## Environment

See `server/.env.example`:

| Variable | Purpose |
|----------|---------|
| `DATABASE_URL` | Postgres connection string |
| `REDIS_URL` | Optional Redis for report cache + BullMQ |
| `JWT_ACCESS_SECRET` / `JWT_REFRESH_SECRET` | Token signing secrets |
| `JWT_ACCESS_TTL` | Access token lifetime (default `15m`) |
| `JWT_REFRESH_TTL_DAYS` | Refresh token lifetime in days |
| `CORS_ORIGIN` | Allowed frontend origin |

## API overview

| Method | Path | Notes |
|--------|------|-------|
| POST | `/auth/register` | `{ name, email, password }` |
| POST | `/auth/login` | `{ email, password }` |
| POST | `/auth/refresh` | `{ refreshToken }` |
| POST | `/auth/logout` | `{ refreshToken }` |
| GET | `/auth/me` | Bearer access token |
| GET/POST | `/readings` | Patient CRUD + pagination |
| GET/PUT/DELETE | `/readings/:id` | Own readings only |
| GET | `/reports?type=&date=` | `daily` \| `mtd` \| `monthly` |
| GET | `/doctor/patients` | Doctor only |
| GET | `/doctor/patients/:id/reports` | Doctor only |

Timestamps in JSON (`created_at`, `updated_at`, refresh `expires_at` in DB) are **epoch ms**. Calendar `reading_date` stays `YYYY-MM-DD` (domain date, not a clock time).

## Tests

```bash
cd server
npm test
```

Unit tests always run. Integration tests against Postgres run when `DATABASE_URL` is reachable.

## Notes / assumptions

- Signup creates **patient** accounts by default; seed creates the demo doctor + assignments.
- Redis is optional: without it, reports still compute; reminder worker does not start.
- Access tokens are short-lived JWTs; refresh tokens are opaque, stored hashed, rotated on use.
- With more time: migrate existing TIMESTAMPTZ DBs, add FE form RTL tests, harden Docker prod secrets.

## License

ISC
