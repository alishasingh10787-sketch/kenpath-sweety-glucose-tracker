# Sweety – Blood Glucose Tracker

Sweety is a blood glucose tracker for diabetes patients. A patient can record up to 4 readings a day and view daily, month-to-date, and monthly reports. A doctor account can view reports for assigned patients.

**Stack:** React (Vite) + Redux Toolkit + Redux-Saga + Axios + Tailwind CSS + date-fns + Recharts · Node.js + Express · PostgreSQL (`pg`) · Redis (optional report cache) · BullMQ (daily reminder notifications) · Docker Compose

## Features

- Sign up as a patient or doctor, then log in with bcrypt-hashed passwords
- Access + refresh tokens (refresh tokens stored hashed, rotated on use, revoked on logout). The browser keeps both tokens in `localStorage` only.
- Frontend API calls go through Redux actions and Redux-Saga workers
- Add, view, edit, and delete glucose readings
- Reading validation with clear error messages
- Paginated readings list (`GET /readings?page=&limit=&date=`)
- Reports: highest, lowest, average (1 decimal), and reading count
- Line chart of readings over the selected report period (Recharts)
- In-app reminders and optional browser notifications for missing daily slots
- Doctor portal: sign up as doctor, assign patients by email, view read-only reports
- PostgreSQL enums: `user_role` (`patient` | `doctor`) and `reading_slot`
- Time fields stored as Unix epoch milliseconds (`BIGINT`)

### Reading slots

| Enum value | Label |
|------------|--------|
| `morning_fasting` | Morning (fasting) |
| `after_breakfast` | After breakfast |
| `after_lunch` | After lunch |
| `after_dinner` | After dinner |

### Validation rules

| Rule | Error message |
|------|----------------|
| Value is required | `Please enter a glucose value.` |
| Value must be a whole number between 40 and 600 | `Value must be between 40 and 600 mg/dl.` |
| Only one reading per slot per day | `You already have an After lunch reading for this date.` (slot label varies) |
| Maximum 4 readings per day | `You can add only 4 readings per day.` |
| Date cannot be in the future | `Date cannot be in the future.` |

### Reports

Each report shows highest, lowest, average (1 decimal), and reading count. Empty ranges return a friendly empty state.

| Report | Date range | Example (selected date 15 Oct 2026) |
|--------|------------|--------------------------------------|
| Daily | The selected date | 15 Oct 2026 |
| Month-to-date | 1st of the month to the selected date | 1 Oct – 15 Oct 2026 |
| Monthly | The whole previous month | 1 Sep – 30 Sep 2026 |

The daily report also lists each reading with its slot.

## Prerequisites

- Node.js 20+
- Docker Desktop with WSL2 on Windows (recommended)
- Or a local PostgreSQL 16 if Docker is unavailable
- Redis is optional for local API use; report cache and the reminder worker skip cleanly when Redis is down

## Install

From the project root:

```bash
cd server
npm install

cd ../client
npm install
```

Copy environment files:

```bash
# from repo root
cp server/.env.example server/.env
```

On Windows PowerShell:

```powershell
Copy-Item server\.env.example server\.env
```

Edit `server/.env` if your database URL or secrets differ. Do not commit `server/.env`.

## Database setup

### Option A — Docker Postgres + Redis (recommended)

Start Docker Desktop, then from the project root:

```bash
docker compose up -d postgres redis
docker compose ps
```

On first start, Postgres creates database `sweety` and runs `server/db/schema.sql` automatically.

If the database volume already existed before the notifications table was added:

```powershell
Get-Content server\db\migrate-notifications.sql | docker compose exec -T postgres psql -U sweety -d sweety
```

Check tables:

```bash
docker compose exec postgres psql -U sweety -d sweety -c "\dt"
```

Re-apply schema later if needed.

Bash / macOS / Linux / Git Bash:

```bash
docker compose exec -T postgres psql -U sweety -d sweety < server/db/schema.sql
```

Windows PowerShell:

```powershell
Get-Content server\db\schema.sql | docker compose exec -T postgres psql -U sweety -d sweety
```

If the schema changed after a volume already exists, reset then re-apply (this deletes local data):

```powershell
Get-Content server\db\reset.sql | docker compose exec -T postgres psql -U sweety -d sweety
Get-Content server\db\schema.sql | docker compose exec -T postgres psql -U sweety -d sweety
```

Default connection:

```text
postgresql://sweety:sweety@localhost:5432/sweety
```

### Option B — Local PostgreSQL

Create database `sweety` and user `sweety`, then apply `server/db/schema.sql`. Point `DATABASE_URL` in `server/.env` at that instance.

## Seed demo data

After Postgres is running and the schema is applied:

```bash
cd server
npm run seed
```

This creates demo users, assigns both patients to the demo doctor, and inserts sample readings for the patient account.

| Role | Email | Password |
|------|--------|----------|
| Patient | `patient@sweety.test` | `password123` |
| Patient | `arjun@sweety.test` | `password123` |
| Doctor | `doctor@sweety.test` | `password123` |

## Run the server

```bash
cd server
npm run dev
```

API: [http://localhost:5000](http://localhost:5000)

Health checks:

```bash
# PowerShell
Invoke-RestMethod http://localhost:5000/health
Invoke-RestMethod http://localhost:5000/health/db
Invoke-RestMethod http://localhost:5000/health/redis
```

Production-style start:

```bash
cd server
npm start
```

## Run the client

In a second terminal:

```bash
cd client
npm run dev
```

App: [http://localhost:5173](http://localhost:5173)

The Vite dev server proxies `/api` to `http://localhost:5000`.

Useful client scripts:

```bash
cd client
npm run lint
npm run build
npm run preview
```

## Full stack with Docker Compose (optional)

```bash
docker compose up -d --build
```

This starts Postgres, Redis, and the API container on port `5000`. Run the React client with `npm run dev` on the host. Seed from the host after the API/database are up:

```bash
cd server
npm run seed
```

The Compose API service uses `DATABASE_URL=postgresql://sweety:sweety@postgres:5432/sweety` inside the Docker network. Host-side `npm run seed` still uses `localhost:5432` from `server/.env`.

## Environment variables

Listed in `server/.env.example` (and mirrored in the root `.env.example`):

| Variable | Purpose |
|----------|---------|
| `PORT` | API port (default `5000`) |
| `DATABASE_URL` | PostgreSQL connection string |
| `REDIS_URL` | Redis URL for report cache and BullMQ |
| `CORS_ORIGIN` | Allowed frontend origin (default `http://localhost:5173`) |
| `JWT_ACCESS_SECRET` | Secret used to sign access tokens |
| `JWT_REFRESH_SECRET` | Present for env completeness; refresh tokens are opaque random strings stored as SHA-256 hashes |
| `JWT_ACCESS_TTL` | Access token lifetime (default `15m`) |
| `JWT_REFRESH_TTL_DAYS` | Refresh token lifetime in days (default `7`) |
| `BCRYPT_ROUNDS` | bcrypt cost factor (default `10`) |
| `APP_TIMEZONE` | Calendar “today” for future-date checks (default `Asia/Kolkata`) |
| `REPORT_CACHE_TTL` | Redis report cache TTL in seconds (default `300`) |
| `ENABLE_REMINDER_WORKER` | Set `false` to skip the BullMQ reminder worker |
| `REMINDER_CRON` | Cron for the daily incomplete-readings log (default `0 20 * * *`) |
| `REMINDER_RUN_ON_BOOT` | Set `true` to create reminder notifications once at startup |

The client uses the Vite proxy by default. Optional: `VITE_API_URL` if you want the browser to call the API directly.

## API overview

| Method | Path | Auth | Notes |
|--------|------|------|--------|
| GET | `/health` | No | API liveness |
| GET | `/health/db` | No | PostgreSQL connectivity |
| GET | `/health/redis` | No | Redis connectivity |
| POST | `/auth/register` | No | `{ name, email, password, role? }` — `role` is `patient` (default) or `doctor` |
| POST | `/auth/login` | No | `{ email, password }` |
| POST | `/auth/refresh` | No | `{ refreshToken }` |
| POST | `/auth/logout` | No | `{ refreshToken }` |
| GET | `/auth/me` | Bearer | Current user |
| GET | `/readings` | Patient | `?page=1&limit=20&date=YYYY-MM-DD` |
| POST | `/readings` | Patient | `{ reading_date, slot, value }` |
| GET | `/readings/:id` | Patient | Own reading only |
| PUT | `/readings/:id` | Patient | Own reading only |
| DELETE | `/readings/:id` | Patient | Own reading only |
| GET | `/reports` | Patient | `?type=daily\|mtd\|monthly&date=YYYY-MM-DD` |
| GET | `/doctor/patients` | Doctor | Assigned patients |
| POST | `/doctor/patients` | Doctor | `{ email }` assigns an existing patient |
| GET | `/doctor/patients/:patientId/reports` | Doctor | Same report query params |
| GET | `/notifications` | Bearer | Patient reminders; syncs today's missing slots |
| PATCH | `/notifications/:id/read` | Bearer | Mark one reminder read |
| POST | `/notifications/read-all` | Bearer | Mark all reminders read |

Send `Authorization: Bearer <accessToken>` on protected routes.

Timestamps in JSON (`created_at`, `updated_at`) are epoch milliseconds. `reading_date` is stored as UTC-midnight epoch ms for that calendar day and is also returned as `reading_date_iso` (`YYYY-MM-DD`). Create/update may send either an ISO date or an epoch value.

## Tests

```bash
cd server
npm test
```

Unit tests always run. Integration tests hit PostgreSQL when `DATABASE_URL` is reachable and the schema exists.

The client currently has lint (`npm run lint`) and a production build (`npm run build`). React Testing Library coverage for the reading form is not included yet.

## Project layout

```text
/
  README.md
  .env.example
  docker-compose.yml
  server/          Express API, schema, seed, tests
  client/          Vite React app
```

## Notes / assumptions

- Public signup can create a **patient** or a **doctor**. Seed still creates the demo doctor and assignments.
- A newly signed-up doctor starts with no patients. They assign an existing patient by email from the doctor home page.
- A patient can only read and change their own readings. A doctor can only view reports for patients linked in `doctor_patients`.
- “Today” and future-date checks on the server use `APP_TIMEZONE` (default `Asia/Kolkata`).
- Redis is optional. Without it, reports still compute from PostgreSQL, and the reminder worker does not start. When Redis is available, report results are cached and cleared when that patient’s readings change.
- The BullMQ job creates in-app reminder notifications for patients with fewer than 4 readings today, including one reminder per missing slot. Opening the notification bell also refreshes today’s reminders. Browser notifications appear only after the user grants permission. Email/SMS is not sent.
- Access tokens are short-lived JWTs. Refresh tokens are random strings, stored hashed, rotated on refresh, and revoked on logout.
- With more time: React Testing Library tests for the reading form, screenshot/recording of the working app, production Docker secrets, and a migration path if an older `DATE` / `TIMESTAMPTZ` schema is already deployed.

## License

ISC
