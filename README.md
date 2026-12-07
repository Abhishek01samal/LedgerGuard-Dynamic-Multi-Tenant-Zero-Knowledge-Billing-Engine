# LedgerGuard

**Dynamic multi-tenant, zero-knowledge-inspired billing engine** with JWT RS256 authentication, tenant-isolated MongoDB ledgers, Redis idempotency locks, historical analytics, RSA receipt signatures, and a React operations dashboard.

LedgerGuard is a TypeScript monorepo that treats billing as an accounting problem first: every money movement is a *double-entry* (one debit + one credit) written atomically inside a MongoDB transaction, deduplicated by an idempotency key, locked per-event, and isolated per tenant in its own database. The frontend is a monochrome operations console for turning raw ledger data into dashboards, statements, and analytics.

---

## Table of contents

- [Overview](#overview)
- [Problem](#problem)
- [How it works](#how-it-works)
- [Key features](#key-features)
- [Architecture](#architecture)
- [Technology stack](#technology-stack)
- [Repository structure](#repository-structure)
- [Prerequisites](#prerequisites)
- [Quick start (demo mode)](#quick-start-demo-mode)
- [Full local setup (real API + infrastructure)](#full-local-setup-real-api--infrastructure)
- [Environment variables](#environment-variables)
- [Demo users](#demo-users)
- [API reference](#api-reference)
- [Money and currency handling](#money-and-currency-handling)
- [Multi-tenancy and security model](#multi-tenancy-and-security-model)
- [Idempotency and locking](#idempotency-and-locking)
- [Analytics](#analytics)
- [Usage limits](#usage-limits)
- [Audit logging and redaction](#audit-logging-and-redaction)
- [RSA signatures](#rsa-signatures)
- [Testing](#testing)
- [Build and scripts](#build-and-scripts)
- [Docker and deployment](#docker-and-deployment)
- [CI/CD](#cicd)
- [Documentation index](#documentation-index)
- [Troubleshooting](#troubleshooting)
- [Security best practices](#security-best-practices)
- [Contributing](#contributing)

---

## Overview

SaaS billing systems frequently suffer from three expensive failure modes:

1. **Tenant data bleed** — one customer's transactions leak into another's reports.
2. **Double charging** — a retried request creates two charges when only one was intended.
3. **Partial writes** — a debit is recorded but the matching credit is lost, corrupting the books.

LedgerGuard is designed around the opposite assumptions. Each company (tenant) gets a dedicated MongoDB database (`tenant_company_A`, `tenant_company_B`, …). The tenant identity is derived **only** from a verified JWT — never from the request body or query string. Money moves as paired debit/credit entries in a single transaction that either fully commits or fully rolls back. Retries are deduplicated by a unique event id, backed by both a Redis lock and MongoDB's uniqueness guarantee.

The result is a billing core that is auditable, replay-safe, and horizontally partitionable by tenant.

---

## Problem

> SaaS billing systems often mix tenant data, double-charge on retries, and lose money on partial ledger writes.

LedgerGuard addresses this directly:

- **Isolation** — a per-tenant database connection keeps rows physically separate.
- **Idempotency** — the `Idempotency-Key` header must match the transaction `eventId`; replays return the original result instead of creating a new charge.
- **Atomicity** — MongoDB multi-document transactions require a replica set; the write is all-or-nothing.
- **Correctness of reporting** — only `COMPLETED` transactions contribute to expenditure and analytics.

---

## How it works

A billing request travels through the following happy path:

1. The browser authenticates against `POST /api/v1/auth/login` and receives an `httpOnly` JWT cookie (and the user profile).
2. Every subsequent request carries that cookie (or `Authorization: Bearer <token>`).
3. The auth middleware verifies the RS256 signature, issuer, and audience, then exposes `req.auth` with the `tenantId` **sourced from the token claims only**.
4. The tenant connection manager lazily opens and caches a Mongoose connection to `tenant_<tenantId>`.
5. The ledger service acquires a distributed lock for the event id (Redis `SET NX PX`, with a safe in-process fallback when Redis is unavailable).
6. Inside one MongoDB transaction it writes the paired debit and credit ledger entries and the transaction record, then commits.
7. On duplicate `eventId` (or replay), MongoDB's unique index short-circuits the write and the stored result is returned with `Idempotent-Replayed: true`.
8. Analytics endpoints run read-only aggregation pipelines against the same tenant database, always filtered to the token's tenant.
9. Audit events are written to a tenant-scoped collection with secrets redacted.

---

## Key features

- **JWT RS256 authentication** — asymmetric signing; tenant identity is taken only from the verified token.
- **Per-tenant MongoDB databases** — `tenant_company_A`, `tenant_company_B`, etc., cached per process.
- **Idempotent billing** — `Idempotency-Key` must match `eventId`; duplicate submissions return the original transaction.
- **Atomic double-entry ledger** — debit + credit written together in one MongoDB transaction with rollback on failure.
- **Distributed locking** — Redis `SET NX PX` lock with compare-and-delete release and an in-process fallback so the API still starts without Redis.
- **Historical analytics** — MongoDB aggregation pipelines for summary, expenditure, usage, and transaction stats (UTC based, one currency at a time).
- **Monthly usage limits** — default ₹5,000 (500,000 paise) with remaining-limit and percentage math.
- **RSA-SHA256 receipts** — signed transaction receipts, plus optional request-signature verification.
- **Tenant-scoped audit events** — structured logging with secret redaction and trace ids.
- **Demo mode** — the React app runs fully offline with seeded, tenant-isolated mock data.
- **Monochrome operations UI** — dashboard, billing form, ledger explorer, and analytics charts.
- **Docker, Compose, and CI** — containerised API and frontend plus GitHub Actions workflows.

---

## Architecture

```
┌──────────────────────────────────────────────────────────────────┐
│ Browser (React + Vite + Tailwind + TanStack Query + Chart.js)     │
│   • httpOnly JWT cookie / Bearer token                            │
│   • Demo mode (seeded, tenant-isolated mock data in localStorage) │
└───────────────┬──────────────────────────────────────────────────┘
                │ HTTPS / JSON
┌───────────────▼──────────────────────────────────────────────────┐
│ API gateway (Express + TypeScript)                                │
│   • Helmet, CORS, rate limit, request id, request logging         │
│   • Auth middleware  → verifies RS256, exposes req.auth           │
│   • Tenant connection manager → tenant_<tenantId> (cached)        │
└───────────────┬──────────────────────────────────────────────────┘
                │
      ┌─────────┼───────────────────────────────┐
      │         │                               │
┌─────▼──────┐ ┌▼─────────────┐          ┌──────▼───────────┐
│ Ledger     │ │ Analytics    │          │ Security / Logs  │
│ service    │ │ aggregations │          │ RSA receipts,    │
│ + lock     │ │ (read-only)  │          │ audit events     │
└─────┬──────┘ └──────┬───────┘          └──────┬───────────┘
      │               │                         │
┌─────▼───────────────▼─────────────────────────▼──────────────────┐
│ MongoDB replica set (multi-document transactions)                 │
│   master DB + tenant_company_A + tenant_company_B + ...           │
└───────────────────────────────────────────────────────────────────┘
      │
┌─────▼──────────────────────┐
│ Redis (optional)           │
│   distributed locks +      │
│   idempotency guard        │
└────────────────────────────┘
```

Private keys stay on the API host. The frontend never receives a private key; the session lives in an `httpOnly` cookie the browser manages automatically.

---

## Technology stack

| Layer | Stack |
|---|---|
| Backend | Node.js, Express 4, TypeScript, Mongoose / MongoDB, Redis, Zod, Winston, Jest, Supertest |
| Frontend | React 18, Vite, TypeScript, Tailwind CSS, TanStack Query, Chart.js (`react-chartjs-2`), Axios, React Router, `date-fns`, `lucide-react` |
| Ops | Docker, Docker Compose, Nginx (frontend image), GitHub Actions |
| Shared | TypeScript contracts in `shared/contracts` used by both apps |

Node 20+ is recommended for the backend (native fetch, MongoDB driver expectations).

---

## Repository structure

```
.
├── backend/                     # Express + TypeScript API
│   ├── src/
│   │   ├── app.ts               # Express app assembly and route mounting
│   │   ├── server.ts            # HTTP server bootstrap and graceful shutdown
│   │   ├── config/              # env validation, security config, redis client
│   │   ├── database/            # per-tenant connection manager
│   │   ├── middleware/          # auth, error, request id, logging, signatures
│   │   ├── modules/
│   │   │   ├── auth/            # login, logout, current user
│   │   │   ├── ledger/          # double-entry writes, queries, summary
│   │   │   ├── transactions/    # transaction wrapper and duplicate handling
│   │   │   ├── analytics/       # aggregation pipelines and endpoints
│   │   │   ├── usage/           # monthly usage limits
│   │   │   ├── security/        # RSA receipts and request signatures
│   │   │   └── logging/         # audit event write/read
│   │   ├── services/            # redis, lock, idempotency, audit, usage math
│   │   └── tests/               # aggregation, analytics, security, e2e suites
│   ├── scripts/                 # demo walkthroughs
│   ├── keys/                    # generated RSA keys (git-ignored, .gitkeep only)
│   ├── jest.config.js
│   ├── tsconfig.json
│   └── Dockerfile
├── frontend/                    # React + Vite dashboard
│   ├── src/
│   │   ├── main.tsx             # React root and providers
│   │   ├── App.tsx              # application shell
│   │   ├── index.css            # monochrome theme and utility classes
│   │   ├── routes/              # protected routes, auth context
│   │   ├── pages/               # Login, Dashboard, Billing, Ledger, Analytics
│   │   ├── components/          # analytics, billing, and common UI
│   │   ├── hooks/               # analytics, usage, auth-expiry
│   │   ├── lib/                 # money formatting, chart defaults
│   │   ├── services/            # API clients + seeded mock data
│   │   └── types/               # browser-side DTOs
│   ├── nginx.conf
│   ├── vite.config.ts
│   └── Dockerfile
├── shared/contracts/            # frozen DTO contracts shared by both apps
├── docs/                        # architecture, API, security, testing, deployment
├── scripts/dev.mjs              # one-command dev runner
├── docker-compose.yml           # MongoDB replica set + Redis
├── package.json                 # root orchestration scripts
├── commithistory.txt            # 10-day commit plan and safety record
├── CONTRIBUTING.md
└── README.md
```

---

## Prerequisites

| Tool | Version | Notes |
|---|---|---|
| Node.js | 20+ | Required for both apps |
| npm | 9+ | Workspaces are driven by `--prefix`, no workspace protocol required |
| Docker | 24+ | Optional; needed for Mongo replica set and Redis |
| OpenSSL | any recent | Used by `npm run keys:generate` to create RSA keys |

Nothing else is required for demo mode.

---

## Quick start (demo mode)

Demo mode needs **no Docker, MongoDB, or Redis**. The frontend ships with seeded, tenant-isolated dummy data stored in the browser.

```bash
npm install
npm run dev
```

- Frontend: <http://localhost:5173>
- API: <http://localhost:8000> — `GET /health` returns `{ "success": true, ... }`

Sign in with either demo account (see [Demo users](#demo-users)). Dashboard, ledger, analytics, and billing all work offline.

The API also starts without Redis: it uses an in-process lock until `REDIS_URL` is configured. The API does **not** start without valid JWT keys — run `npm run keys:generate` in `backend/` or set inline `JWT_PRIVATE_KEY` / `JWT_PUBLIC_KEY` environment values.

To point the frontend at the real API instead of mock data, create `frontend/.env` from `frontend/.env.example` and set:

```dotenv
VITE_USE_MOCK_DATA=false
VITE_API_URL=http://localhost:8000
```

---

## Full local setup (real API + infrastructure)

### 1. Start MongoDB (replica set) and Redis

MongoDB multi-document transactions **require a replica set**. The compose file starts a single-node replica set `rs0` and a Redis instance.

```bash
docker compose up -d mongo redis
```

The Mongo healthcheck initiates `rs0` automatically. Wait for the containers to be healthy before starting the API.

### 2. Backend

```bash
cd backend
cp .env.example .env
npm install
npm run keys:generate     # writes keys/private.pem and keys/public.pem (git-ignored)
npm run dev               # tsx watch on http://localhost:8000
```

Enable Redis by uncommenting `REDIS_URL=redis://127.0.0.1:6379` in `backend/.env`. Without it, the lock service falls back in-process.

### 3. Frontend

```bash
cd frontend
cp .env.example .env       # set VITE_USE_MOCK_DATA=false for the real API
npm install
npm run dev                # Vite on http://localhost:5173
```

### 4. Verify

- `GET http://localhost:8000/health` → API is up.
- Log in with a demo user; the token resolves the tenant from the JWT.
- Create a ledger transaction with an `Idempotency-Key`; repeat it and confirm `Idempotent-Replayed: true`.

---

## Environment variables

All values below are **placeholders**. Never commit real secrets. The repository `.gitignore` excludes `.env`, `.env.*` (except `.env.example`), `*.pem`, `*.key`, `node_modules/`, `dist/`, and `coverage/`.

### Backend (`backend/.env.example`)

| Variable | Default / example | Purpose |
|---|---|---|
| `PORT` | `8000` | API listen port |
| `NODE_ENV` | `development` | `development` \| `test` \| `production` |
| `MONGODB_MASTER_URI` | `mongodb://127.0.0.1:27017/ledgerguard_master?replicaSet=rs0` | Master connection used to derive tenant databases |
| `JWT_PRIVATE_KEY_PATH` | `./keys/private.pem` | Path to RS256 private key |
| `JWT_PUBLIC_KEY_PATH` | `./keys/public.pem` | Path to RS256 public key |
| `JWT_PRIVATE_KEY` | *(unset)* | Optional inline PEM (takes priority over path; useful in CI) |
| `JWT_PUBLIC_KEY` | *(unset)* | Optional inline PEM (takes priority over path) |
| `JWT_EXPIRES_IN` | `15m` | Token lifetime |
| `JWT_ISSUER` | `ledgerguard` | Expected `iss` claim |
| `JWT_AUDIENCE` | `ledgerguard-api` | Expected `aud` claim |
| `COOKIE_NAME` | `lg_token` | Session cookie name |
| `FRONTEND_URL` | `http://localhost:5173` | CORS origin |
| `LOG_LEVEL` | `info` | `error` \| `warn` \| `info` \| `debug` |
| `REQUIRE_REQUEST_SIGNATURE` | `false` | Enforce RSA request body signatures when `true` |
| `SEED_USER_PASSWORD` | `password123` | Password for seeded demo users (ignored in production) |
| `REDIS_URL` | *(unset)* | Optional Redis URL; enables distributed locks |
| `LEDGER_DEMO_FAIL_ACCOUNT` | *(unset)* | Demo-only rollback trigger; ignored when `NODE_ENV=production` |

### Frontend (`frontend/.env.example`)

| Variable | Default / example | Purpose |
|---|---|---|
| `VITE_API_URL` | `http://localhost:8000` | Base URL for the real API |
| `VITE_USE_MOCK_DATA` | `true` | Use seeded in-browser demo data |

> **Important:** every `VITE_*` value is compiled into the public bundle. Never place private keys or secrets in frontend environment variables.

---

## Demo users

| Email | Tenant | Password |
|---|---|---|
| `admin@companya.com` | `company_A` | `password123` |
| `admin@companyb.com` | `company_B` | `password123` |

These accounts exist in both the backend seed data and the frontend mock store. They are for demonstration only and must never be used as real credentials.

---

## API reference

Base path: `/api/v1`. All endpoints return JSON of the shape `{ "success": boolean, "data": ... }` unless noted, and authenticated endpoints expect the session cookie or `Authorization: Bearer <token>`.

### Authentication (`/api/v1/auth`)

| Method | Path | Auth | Description |
|---|---|---|---|
| `POST` | `/login` | Public | Exchange email + password for a session cookie and user profile |
| `POST` | `/logout` | Public | Clear the session cookie |
| `GET` | `/me` | Required | Return the current authenticated user |

**Login request**

```http
POST /api/v1/auth/login
Content-Type: application/json

{ "email": "admin@companya.com", "password": "password123" }
```

**Login response (200)**

```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": { "id": "user_001", "email": "admin@companya.com", "tenantId": "company_A", "role": "admin" }
  }
}
```

The JWT is stored in the `lg_token` cookie (`httpOnly`, `SameSite=Lax`, `Secure` in production).

### Ledger (`/api/v1/ledger`) — requires auth

| Method | Path | Description |
|---|---|---|
| `POST` | `/transactions` | Create an atomic double-entry transaction |
| `GET` | `/transactions` | List tenant transactions (paginated/filtered) |
| `GET` | `/transactions/:id` | Fetch a single transaction |
| `GET` | `/summary` | Tenant ledger summary |

**Create transaction**

```http
POST /api/v1/ledger/transactions
Idempotency-Key: evt_companyA_001
Content-Type: application/json

{
  "eventId": "evt_companyA_001",
  "description": "Monthly subscription",
  "amount": 1000,
  "currency": "INR",
  "debitAccount": "customer_001",
  "creditAccount": "merchant_001"
}
```

The `Idempotency-Key` header **must match** `eventId`. A first write returns `201`; a replay returns `200` with the header `Idempotent-Replayed: true` and the original transaction (no duplicate is created).

### Analytics (`/api/v1/analytics`) — requires auth

| Method | Path | Query parameters | Description |
|---|---|---|---|
| `GET` | `/summary` | `from`, `to`, `currency` | Totals and KPI summary |
| `GET` | `/expenditure` | `from`, `to`, `currency`, `groupBy` | Expenditure over time |
| `GET` | `/usage` | `from`, `to` | Usage statistics |
| `GET` | `/transactions` | `from`, `to`, `status` | Transaction statistics |

Tenant scoping is implicit: any `tenantId` in the query is ignored; the tenant always comes from the verified token. Dates are interpreted in UTC and a single currency is reported per query.

### Usage (`/api/v1/usage`) — router implemented

| Method | Path | Description |
|---|---|---|
| `GET` | `/limits` | Read the tenant's monthly usage limit and remaining balance |
| `PUT` | `/limits` | Set the monthly limit for the tenant |

> The usage, security, and logging routers under `backend/src/modules/` are implemented and ready, but `backend/src/app.ts` currently mounts only `auth`, `ledger`, and `analytics`. Mount the additional routers if you need those endpoints live.

### Security (`/api/v1/security`) — router implemented

| Method | Path | Description |
|---|---|---|
| `GET` | `/receipt/:transactionId` | Return an RSA-SHA256-signed receipt for a transaction |

### Logging (`/api/v1/logs`) — router implemented

| Method | Path | Description |
|---|---|---|
| `GET` | `/events` | List tenant-scoped audit events |

### Error format

Errors are produced by the central error middleware. Validation failures (Zod) return `400` with per-field details; application errors return a machine-readable `code` and an HTTP status.

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid query parameters",
    "details": [{ "field": "from", "message": "Invalid date" }]
  }
}
```

---

## Money and currency handling

- Money is stored as **integer minor units** (paise for INR, cents for USD). No floating point touches persisted balances.
- Request `amount` values are integers in minor units.
- The API reports one currency per analytics query to avoid summing across currencies.
- The frontend converts minor units to major units only for display (`frontend/src/lib/money.ts`).

---

## Multi-tenancy and security model

- **Tenant identity comes only from the verified JWT.** Body and query `tenantId` values are ignored for authorization decisions.
- **One database per tenant.** The connection manager maps `tenantId` to `tenant_<id>` using `useDb(..., { useCache: true })`.
- **RS256 verification** checks signature, issuer (`JWT_ISSUER`), and audience (`JWT_AUDIENCE`).
- **Hardening defaults**: `helmet`, CORS restricted to `FRONTEND_URL`, JSON body limit (`100kb`), `x-powered-by` disabled, and optional request-signature verification.
- **Cookies** are `httpOnly`, `SameSite=Lax`, and `Secure` in production.
- **Zero-knowledge-inspired**: private keys remain server-side; the client only holds an opaque session cookie. No raw key material is ever sent to the browser.

---

## Idempotency and locking

Retries are a fact of life in billing. LedgerGuard defends in layers:

1. **`Idempotency-Key` ↔ `eventId`** — the two must match, so a client cannot accidentally reuse a key for a different event.
2. **Distributed lock** — `SET key value NX PX ttl` in Redis, released with a compare-and-delete so only the owner unlocks. If Redis is unavailable, an in-process lock is used so the API still functions (single instance).
3. **Database uniqueness** — a unique index on the tenant/event id makes the database the final source of truth. Duplicate-key errors are translated into idempotent replays.
4. **Atomic write** — the paired debit and credit entries and the transaction record commit together; any failure rolls back the whole unit and records a failure/audit row.

---

## Analytics

Analytics read from the tenant's ledger collection using MongoDB aggregation pipelines:

- **Summary** — totals and KPIs for a window.
- **Expenditure** — grouped spend over time, `COMPLETED` transactions only.
- **Usage** — volume/usage statistics.
- **Transactions** — counts and status breakdowns.

Design notes live in [`docs/analytics-architecture.md`](docs/analytics-architecture.md) and the endpoint contract in [`docs/analytics-api.md`](docs/analytics-api.md).

---

## Usage limits

Each tenant has a monthly usage limit (default ₹5,000 / 500,000 paise). Shared math in `backend/src/services/usage-calculation.service.ts` computes remaining balance and utilisation percentage; the frontend exposes it through `UsageLimitCard` on the analytics page.

---

## Audit logging and redaction

- Requests are tagged with a trace id (`request-id` middleware) and logged in structured form.
- Security-relevant events (`AUTH_SUCCESS`, `AUTH_FAILURE`, ledger failures, etc.) are persisted to a tenant-scoped audit collection.
- Sensitive fields (passwords, tokens, keys, cookies) are **redacted** before persisting.
- The logging router can read events back for the current tenant.
- See [`docs/security-documentation.md`](docs/security-documentation.md) for the threat model and redaction policy.

---

## RSA signatures

- **Receipts** — each transaction can be signed with RSA-SHA256 so downstream systems can verify authenticity.
- **Request signatures** — optional verification of signed request bodies, toggled by `REQUIRE_REQUEST_SIGNATURE=true`.
- Keys are generated locally with `npm run keys:generate` (OpenSSL). They are git-ignored; in production supply them via the host secret manager or inline `JWT_PRIVATE_KEY` / `JWT_PUBLIC_KEY` environment values.

---

## Testing

```bash
# From the repository root
npm test            # backend Jest suites
npm run typecheck   # backend + frontend TypeScript checks
npm run build       # backend tsc + frontend Vite build
```

Or per package:

```bash
cd backend  && npm test && npm run typecheck
cd frontend && npm run typecheck && npm run build
```

Notes:

- Database-backed suites (transactions, isolation, E2E billing) run only when `MONGO_TEST_URI` points at a **replica set**; otherwise those suites are skipped.
- Jest configuration, transforms, and coverage live in `backend/jest.config.js`.
- The expected skip/pass profile without a replica-set test database is documented in [`docs/testing-report.md`](docs/testing-report.md).

---

## Build and scripts

### Root scripts (`package.json`)

| Script | Description |
|---|---|
| `npm run dev` | Start backend and frontend together via `scripts/dev.mjs` |
| `npm run dev:backend` | Start only the API (`tsx watch`) |
| `npm run dev:frontend` | Start only the Vite dev server |
| `npm test` | Run backend tests |
| `npm run typecheck` | Type-check backend and frontend |
| `npm run build` | Build backend (`tsc`) and frontend (`vite build`) |

### Backend scripts (`backend/package.json`)

| Script | Description |
|---|---|
| `dev` | `tsx watch src/server.ts` |
| `build` | `tsc` → `dist/` |
| `start` | Run compiled `dist/server.js` |
| `typecheck` | `tsc --noEmit` |
| `test` | Jest |
| `test:ledger` | Jest scoped to `src/modules` |
| `lint` | Alias for `tsc --noEmit` |
| `keys:generate` | Generate RSA key pair into `backend/keys/` |

### Frontend scripts (`frontend/package.json`)

| Script | Description |
|---|---|
| `dev` | Vite dev server |
| `build` | `tsc --noEmit && vite build` |
| `preview` | Preview the production build |
| `typecheck` | `tsc --noEmit` |

---

## Docker and deployment

- **Images**: `backend/Dockerfile` (API) and `frontend/Dockerfile` (static build served by Nginx via `frontend/nginx.conf`).
- **Local infrastructure**: `docker-compose.yml` provisions a MongoDB single-node replica set (`rs0`) and Redis. Extend it with the API/frontend services if you want a fully containerised stack.
- **Secrets**: supply `JWT_PRIVATE_KEY` / `JWT_PUBLIC_KEY` (and any database/Redis credentials) through the host secret manager or environment — never bake them into images or commit them.
- **Checklist**: follow [`docs/deployment-guide.md`](docs/deployment-guide.md).

---

## CI/CD

GitHub Actions workflows live in `.github/workflows/`:

- **`ci.yml`** — install, type-check, test, and build on push/pull request.
- **`deploy.yml`** — image build and deployment automation.

---

## Documentation index

| Document | Contents |
|---|---|
| [`docs/architecture.md`](docs/architecture.md) | System architecture and request flow |
| [`docs/api-contracts.md`](docs/api-contracts.md) | Cross-cutting API contracts and error conventions |
| [`docs/analytics-architecture.md`](docs/analytics-architecture.md) | Aggregation pipeline design and data flow |
| [`docs/analytics-api.md`](docs/analytics-api.md) | Analytics endpoint contract and query rules |
| [`docs/security-documentation.md`](docs/security-documentation.md) | Threat model, signing flow, redaction policy |
| [`docs/person1-ledger-engine.md`](docs/person1-ledger-engine.md) | Ledger hand-off notes, error codes, lock protocol |
| [`docs/testing-report.md`](docs/testing-report.md) | Test strategy, results, skip rationale |
| [`docs/final-project-report.md`](docs/final-project-report.md) | Final project summary and feature coverage |
| [`docs/deployment-guide.md`](docs/deployment-guide.md) | Production deployment checklist |
| [`docs/week2-demo-checklist.md`](docs/week2-demo-checklist.md) | Week 2 demo steps and tenant-isolation checks |
| [`docs/week2-person1-test-evidence.md`](docs/week2-person1-test-evidence.md) | Captured Week 2 test evidence |
| [`docs/week-3-progress.md`](docs/week-3-progress.md) | Week 3 progress notes |
| [`docs/week-4-progress.md`](docs/week-4-progress.md) | Week 4 progress notes |
| [`commithistory.txt`](commithistory.txt) | 10-day commit plan and safety record |

---

## Troubleshooting

| Symptom | Cause | Fix |
|---|---|---|
| API exits on boot complaining about a missing key | JWT keys not generated | `cd backend && npm run keys:generate` (or set inline PEMs) |
| `Transaction numbers are only allowed on a replica set` | MongoDB started as standalone | Use `docker compose up -d mongo` and wait for `rs0` to initiate |
| Ledger falls back to in-process lock | `REDIS_URL` not set / Redis down | Set `REDIS_URL` and start Redis |
| Frontend shows demo data instead of API data | `VITE_USE_MOCK_DATA` is `true` | Set `VITE_USE_MOCK_DATA=false` in `frontend/.env` |
| CORS errors in the browser | `FRONTEND_URL` mismatch | Align `FRONTEND_URL` (backend) with the frontend origin |
| Analytics suites skipped | `MONGO_TEST_URI` not pointing at a replica set | Provide a replica-set URI for database-backed tests |

---

## Security best practices

- **Never commit secrets.** No `.env`, `.pem`, or `.key` files belong in the repository. Generate keys locally; store production keys in a secret manager.
- **Rotate demo credentials.** `password123` and the seeded users are demonstration-only.
- **Keep tenant identity server-side.** Never trust a client-supplied `tenantId`; always derive it from the verified token.
- **Least privilege.** Give the API only the database and Redis permissions it needs.
- **Audit failures, not just successes.** Failed auth and rolled-back transactions are recorded for forensics.
- **Treat `VITE_*` as public.** Anything prefixed with `VITE_` is shipped to the browser.

---

## Contributing

See [`CONTRIBUTING.md`](CONTRIBUTING.md) for branching, review, and commit conventions. In short:

1. Branch from `main` (or the active integration branch).
2. Make focused commits with clear messages.
3. Run `npm run typecheck`, `npm test`, and `npm run build` before opening a pull request.
4. Never stage broad wildcards; add explicit paths so secrets cannot slip in.
