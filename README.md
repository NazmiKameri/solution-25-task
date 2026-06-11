# solution-25-task — Product Inventory & Order Management

A small ecommerce slice: manage products and place orders against available stock. The headline engineering
problem is **safe concurrent stock decrement** — two orders for the last unit must never both succeed.

- **Backend:** Node 22, Express 5, TypeScript, Prisma 6, PostgreSQL 16
- **Frontend:** React 19, Vite 8, TypeScript (plain `fetch` + reusable hooks — no data-fetching library)
- **Tests:** Vitest + Supertest against a real Postgres

```
backend/    Express API (layered: routes → controllers → services → repositories → Prisma)
frontend/   React + Vite SPA (components → hooks → api client → fetch)
docker-compose.yml   db + api + web
```

## Ports

Non-default host ports are used to avoid clashing with other local services:

| Service | URL |
|---|---|
| Web (SPA) | http://localhost:8088 |
| API | http://localhost:3000 |
| Postgres | localhost:5435 |

## Run with Docker (clean checkout)

Requires Docker + Docker Compose.

```bash
docker compose up --build
```

This starts Postgres, runs the API (which applies migrations on boot via `prisma migrate deploy`), and serves
the built SPA through nginx. Open **http://localhost:8088**.

The database starts empty. To load sample products, either create them via the API (see below) or run the
seed against the running database:

```bash
cd backend && npm install && npm run db:seed   # connects to localhost:5435
```

## Run locally for development

The DB runs in Docker; the API and SPA run on the host with hot reload. Node 22 is required (declared in
`.nvmrc`); the repo expects `fnm`/`nvm` to select it per project without changing your global default.

```bash
docker compose up -d db          # Postgres only

cd backend
fnm use                          # or: nvm use   → Node 22
npm install
npm run prisma:deploy            # apply migrations
npm run db:seed                  # optional sample data
npm run dev                      # API on http://localhost:3000

cd ../frontend
fnm use
npm install
npm run dev                      # SPA on http://localhost:5173 (proxies /api → :3000)
```

## Environment variables

`backend/.env` (a working dev `.env` is committed for convenience — it holds only local, non-secret values):

| Variable | Purpose |
|---|---|
| `DATABASE_URL` | Postgres connection. Local dev → `localhost:5435`; in compose the `api` service overrides it to `db:5432`. |
| `TEST_DATABASE_URL` | Separate database used by the test suite. |
| `PORT` | API port (default 3000). |
| `API_KEY` | Required on write endpoints. If unset, the write guard is disabled. |

`frontend/.env`:

| Variable | Purpose |
|---|---|
| `VITE_API_BASE_URL` | API origin. Empty in dev (the Vite proxy forwards `/api`); set at build time for Docker. |
| `VITE_API_KEY` | Sent as `x-api-key` on writes. |

## API

Base path `/api`. Reads are public; writes (`POST`/`PATCH`/`DELETE`) require the header `x-api-key: <API_KEY>`.

| Method | Path | Description |
|---|---|---|
| GET | `/api/products` | List products (`?category=&page=&limit=`) |
| POST | `/api/products` | Create a product |
| GET | `/api/products/:id` | Get a product |
| PATCH | `/api/products/:id` | Update a product |
| DELETE | `/api/products/:id` | Delete a product |
| POST | `/api/orders` | Place an order (validates + decrements stock atomically) |
| GET | `/api/orders` | List orders with line items |
| GET | `/api/orders/:id` | Get an order |

Errors use a consistent envelope and proper status codes (400 validation, 401 auth, 404 not found, 409 stock
conflict / duplicate SKU, 422 business rule, 500 unexpected):

```json
{ "error": { "code": "INSUFFICIENT_STOCK", "message": "Insufficient stock for one or more items",
  "details": [{ "productId": "…", "requested": 99, "available": 1 }] } }
```

Example:

```bash
curl -X POST http://localhost:3000/api/products -H 'Content-Type: application/json' \
  -H 'x-api-key: dev-local-key' \
  -d '{"name":"Desk Lamp","sku":"LAMP-1","price":"19.99","stockQuantity":10,"category":"Lighting"}'

curl -X POST http://localhost:3000/api/orders -H 'Content-Type: application/json' \
  -H 'x-api-key: dev-local-key' \
  -d '{"items":[{"productId":"<id>","quantity":2}]}'
```

## Architecture & key decisions

**Separation of concerns.** The backend enforces a one-way dependency: `routes → controllers → services →
repositories → Prisma`. Routes only wire HTTP to handlers; controllers parse the request and shape the
response; services hold business logic and never touch `req`/`res`; repositories own all database access and
throw domain errors (`AppError` subclasses) that a single error-handling middleware maps to the response
envelope. The Express app is built by a `createApp()` factory separate from `server.ts`, so the test suite
exercises it with Supertest without binding a port.

**Money.** Prices and totals are `Decimal(10,2)` in Postgres and `Prisma.Decimal` in code (never JS floats);
they are serialized to fixed 2-decimal strings at the API boundary. Each order line stores a `unitPrice`
snapshot so changing a product's price later never alters historical orders.

**Frontend.** All server access goes through one typed `api/client.ts` (which throws a typed `ApiError` parsed
from the error envelope and attaches the API key on writes) wrapped by reusable hooks (`useApi`,
`useProducts`, `useCreateOrder`). Components never call `fetch` directly. The cart shows a client-side preview
total, but the **authoritative total comes from the server** on confirmation.

### Data model

```
products(id uuid pk, name, sku unique, price numeric(10,2),
         stock_quantity int CHECK (>= 0), category, created_at, updated_at)
orders(id uuid pk, total numeric(10,2), status, created_at)
order_items(id uuid pk, order_id fk→orders, product_id fk→products,
            quantity int CHECK (> 0), unit_price numeric(10,2))
```

Indexes: unique `sku`, `order_items.order_id`.

### Why a relational database

The domain is inherently relational — `Product (1) ──< OrderItem >── (1) Order` — and correctness depends on
guarantees a relational engine provides natively: a **multi-row transaction** wrapping the stock check,
decrement, and order insert; **row-level locking** to serialize concurrent orders; **foreign keys**; and a
`CHECK` constraint that makes negative stock impossible at the storage layer. A document store would push all
of that integrity into application code. PostgreSQL is the natural fit.

## Concurrency: how overselling is prevented

Order placement runs inside a single `prisma.$transaction` (READ COMMITTED) using **pessimistic row locking**:

1. The requested product rows are locked with `SELECT … FROM products WHERE id = ANY($ids) ORDER BY id
   FOR UPDATE`. Locking in a consistent id order avoids deadlocks between concurrent orders.
2. Each requested quantity is validated against the **locked** stock. Any shortfall aborts the transaction
   with a `409 INSUFFICIENT_STOCK` listing the affected items — nothing is written.
3. Stock is decremented, the order and its line items are inserted (snapshotting `unitPrice`), and the total
   is computed from the locked prices.

Because the rows are locked, a second concurrent order for the last unit blocks until the first commits, then
sees the decremented stock and is rejected. The `CHECK (stock_quantity >= 0)` constraint is a database-level
backstop: even if application logic regressed, a violating update aborts the transaction.

This is verified by a test that fires two orders for the last unit in parallel and asserts exactly one
succeeds, one returns 409, and final stock is 0.

**Alternatives considered.** *Optimistic concurrency* (a `version` column with retry-on-conflict) suits
low-contention workloads, but the "last item" path is exactly high-contention, so it would mostly add retry
logic. A single *atomic conditional update* (`UPDATE … SET stock = stock - q WHERE id = ? AND stock >= q`) is
neat for one product, but composing the all-or-nothing guarantee across multiple line items still needs a
transaction — so explicit locking is clearer here.

## Testing

```bash
cd backend
docker compose up -d db          # tests need a real Postgres
npm test
```

The suite (Vitest + Supertest) auto-creates and migrates a separate `inventory_test` database and truncates
between tests. It runs against a real Postgres because the locking semantics can't be meaningfully mocked.
Coverage is concentrated on the order/stock logic: stock decrement + total, over-stock rollback (no stock
change, no order row), the **concurrent last-unit** guarantee, payload validation, unknown products,
price-snapshot immutability, plus the API-key guard.

## Authentication

Write endpoints are protected by an `x-api-key` header compared against `API_KEY`. This is a deliberately
small gate to demonstrate the mechanism. Note the SPA embeds its key at build time, so it is not a real
secret in the browser — production would use a server-side session/JWT or a backend-for-frontend that holds
the credential.

## What I'd do with more time

- Replace the API key with real auth: customer sessions/JWT for placing orders, admin auth for product writes.
- Idempotency keys on `POST /api/orders` so a retried request can't double-charge stock.
- A CI workflow (lint + typecheck + tests on push) using an ephemeral Postgres service.
- An inventory/audit log and order status lifecycle (pending → fulfilled → cancelled with stock restock).
- Pagination/filtering wired through the product list UI, and a small e2e (Playwright) for the order flow.
- Same-origin deployment (nginx reverse-proxies `/api` to the API) to drop CORS and the build-time API URL.
- Seed the Docker database automatically on first run for a zero-step demo.
