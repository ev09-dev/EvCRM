# EvCRM — Cloudflare Store & Database

Kanban data (`leads`, `activity_log`, `outreach_messages`) hosted on **Cloudflare**:

| Resource | Binding | Purpose | Free tier |
|---|---|---|---|
| **D1 Database** (`evcrm-db`) | `DB` | SQL tables: leads, activity_log, outreach_messages | 5M rows read/day, 100K rows written/day, 5 GB |
| **KV Store** (`CACHE`) | `CACHE` | Leads list cache (`leads:list:v1`, 30s TTL) | 100K reads/day, 1K writes/day |
| **R2 Bucket** (`evcrm-exports`) | `EXPORTS` | CSV exports (`exports/*.csv`) | 10 GB storage, zero egress |

Local preview (`next dev`) falls back to **Postgres** automatically — no Cloudflare account needed to run the app.

## Architecture

```
Next.js (OpenNext on Workers)
  └─ getDb()  [src/lib/db.ts]
       ├─ D1 bound?  → drizzle-orm/d1 + src/db/schema-sqlite.ts  (driver: "d1")
       └─ else       → drizzle-orm/node-postgres + src/db/schema.ts (driver: "pg")
  ├─ KV cache: GET /api/leads → kvGetLeads() / kvPutLeads() [src/lib/cloudflare-store.ts]
  └─ R2 exports: POST /api/cloudflare {action:"export-csv"} → r2PutExport()
```

- **D1 schema:** `migrations/0001_init.sql` (SQLite) mirrors `src/db/schema.ts` (Postgres) 1:1.
- **Drizzle SQLite schema:** `src/db/schema-sqlite.ts`
- **D1 client:** `src/db/d1.ts` (`createD1Db`, `getCloudflareEnv`, D1 HTTP fallback)
- **Status API:** `GET /api/cloudflare` (bindings, row counts, R2 exports, deploy commands)
- **Health:** `GET /api/health` → `{ ok, driver, store }`

## Deploy (5 commands)

```bash
# 0) Login + install
npx wrangler login
npm i -D wrangler @cloudflare/workers-types

# 1) Create D1 database — copy database_id into wrangler.toml
npx wrangler d1 create evcrm-db

# 2) Create KV namespace — copy id into wrangler.toml
npx wrangler kv namespace create CACHE

# 3) Create R2 bucket
npx wrangler r2 bucket create evcrm-exports

# 4) Apply schema to D1
npx wrangler d1 execute evcrm-db --file=migrations/0001_init.sql

# 5) Deploy (OpenNext build → Workers)
npm run build
npx wrangler deploy
```

> **OpenNext note:** `@opennextjs/cloudflare` requires `next >= 16.5.2` (current template pins `16.4.6`). Upgrade Next first:
> `npm i next@latest` then `npm i -D @opennextjs/cloudflare`, add to `next.config.ts`:
> ```ts
> import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";
> initOpenNextCloudflareForDev();
> ```
> Until then, `wrangler dev` with remote bindings also works for API testing.

## wrangler.toml bindings

```toml
[[d1_databases]]
binding = "DB"
database_name = "evcrm-db"
database_id = "REPLACE_WITH_D1_DATABASE_ID"
migrations_dir = "migrations"

[[kv_namespaces]]
binding = "CACHE"
id = "REPLACE_WITH_KV_NAMESPACE_ID"

[[r2_buckets]]
binding = "EXPORTS"
bucket_name = "evcrm-exports"
```

## Local D1 (without deploying)

```bash
# Create local D1 + apply schema
npx wrangler d1 execute evcrm-db --local --file=migrations/0001_init.sql

# Query locally
npx wrangler d1 execute evcrm-db --local --command "SELECT COUNT(*) FROM leads"

# Run Next with OpenNext dev bindings
npx opennextjs-cloudflare dev
```

## D1 HTTP API (Node runtime, no binding)

Set in `.env` to query D1 from plain `next dev`:

```env
CLOUDFLARE_ACCOUNT_ID=your-account-id
CLOUDFLARE_DATABASE_ID=your-database-id
CLOUDFLARE_API_TOKEN=your-api-token
```

`src/db/d1.ts` exposes `d1HttpQuery(sql, params)` → `POST /accounts/{id}/d1/database/{id}/query`.

## Verify in the app

- **Header badge:** `D1 • KV • R2` (deployed) vs `Postgres (local)` (preview)
- **Settings → Cloudflare Store & Database:** binding status, row counts per table, **Export CSV → R2**, **Clear KV cache**, deploy commands
- **API:** `curl /api/cloudflare` and `curl /api/health`

## Costs (Workers Free)

- D1: 5M rows read/day, 100K rows written/day, 5 GB storage, 10 databases
- KV: 100K reads/day, 1K writes/day
- R2: 10 GB storage, zero egress fees
- Paid ($5/mo): 25B rows read/mo, 50M rows written/mo, 5 GB included

## Troubleshooting

| Symptom | Fix |
|---|---|
| `driver: "pg"` on Workers | Binding name must be exactly `DB`; check `wrangler.toml` + redeploy |
| `D1_ERROR: no such table` | Run `wrangler d1 execute evcrm-db --file=migrations/0001_init.sql` |
| KV/R2 show `local-fallback` | Bindings missing in `wrangler.toml` — add `CACHE` / `EXPORTS` |
| Build fails on `@opennextjs/cloudflare` | Upgrade Next to `>=16.5.2` (peer dep) |
