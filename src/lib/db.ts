import { db as pgDb } from "@/db";
import { createD1Db, getCloudflareEnv, getD1HttpConfig, type CloudflareEnv } from "@/db/d1";

// Unified DB accessor: Cloudflare D1 when deployed, Postgres locally.
// API routes call `const { db, driver } = await getDb()` — same Drizzle query API either way.

export type DbDriver = "d1" | "pg";

export async function getDb(): Promise<{ db: any; driver: DbDriver; env: CloudflareEnv | null }> {
  const env = await getCloudflareEnv();
  if (env?.DB) {
    return { db: createD1Db(env.DB), driver: "d1", env };
  }
  // Node runtime with D1 HTTP creds: still use Postgres for Drizzle queries,
  // but expose env so /api/cloudflare can report D1 HTTP availability.
  if (getD1HttpConfig()) {
    return { db: pgDb, driver: "pg", env: { ...env } };
  }
  return { db: pgDb, driver: "pg", env };
}

export function getPgDb() {
  return pgDb;
}
