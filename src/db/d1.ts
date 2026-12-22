import { drizzle } from "drizzle-orm/d1";
import * as schema from "./schema-sqlite";

// Cloudflare D1 helpers — works on Workers (OpenNext binding) and degrades gracefully in Node.
// Binding name: DB (see wrangler.toml [[d1_databases]] binding = "DB")

// Minimal structural types (avoid requiring @cloudflare/workers-types globals)
export type D1DatabaseLike = {
  prepare: (query: string) => any;
  batch: (statements: any[]) => Promise<any[]>;
  exec: (query: string) => Promise<any>;
};
export type KVNamespaceLike = {
  get: (key: string, type?: string) => Promise<any>;
  put: (key: string, value: string, opts?: any) => Promise<void>;
  delete: (key: string) => Promise<void>;
  list: (opts?: any) => Promise<any>;
};
export type R2BucketLike = {
  put: (key: string, value: any, opts?: any) => Promise<any>;
  get: (key: string) => Promise<any>;
  list: (opts?: any) => Promise<any>;
};

export type CloudflareEnv = {
  DB?: D1DatabaseLike;
  CACHE?: KVNamespaceLike;
  EXPORTS?: R2BucketLike;
  NEXTJS_ENV?: string;
};

export function createD1Db(d1: D1DatabaseLike) {
  return drizzle(d1 as any, { schema });
}

/**
 * Try to read Cloudflare bindings via OpenNext's getCloudflareContext.
 * Returns null in plain Node (sandbox / `next dev` without OpenNext) so callers
 * can fall back to Postgres. Never throws.
 */
export async function getCloudflareEnv(): Promise<CloudflareEnv | null> {
  try {
    // Dynamic import so the sandbox build (no OpenNext) doesn't fail.
    // @ts-ignore - optional peer dep, installed on Cloudflare deploy
    const mod: any = await import(/* webpackIgnore: true */ "@opennextjs/cloudflare").catch(() => null);
    if (!mod?.getCloudflareContext) return null;
    const ctx = await mod.getCloudflareContext({ async: true });
    return (ctx?.env ?? null) as CloudflareEnv;
  } catch {
    return null;
  }
}

/**
 * D1 HTTP API fallback (Node runtime, no binding needed).
 * Set CLOUDFLARE_ACCOUNT_ID, CLOUDFLARE_DATABASE_ID, CLOUDFLARE_API_TOKEN in .env
 * to query D1 directly from `next dev` / Node. Returns null if not configured.
 */
export function getD1HttpConfig() {
  const accountId = process.env.CLOUDFLARE_ACCOUNT_ID;
  const databaseId = process.env.CLOUDFLARE_DATABASE_ID;
  const token = process.env.CLOUDFLARE_API_TOKEN;
  if (!accountId || !databaseId || !token) return null;
  return { accountId, databaseId, token };
}

export async function d1HttpQuery(sql: string, params: unknown[] = []) {
  const cfg = getD1HttpConfig();
  if (!cfg) throw new Error("D1 HTTP not configured");
  const res = await fetch(
    `https://api.cloudflare.com/client/v4/accounts/${cfg.accountId}/d1/database/${cfg.databaseId}/query`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${cfg.token}`,
      },
      body: JSON.stringify({ sql, params }),
    }
  );
  const data: any = await res.json();
  if (!data.success) throw new Error(data.errors?.[0]?.message || "D1 query failed");
  return data.result?.[0] ?? { results: [], meta: {} };
}
