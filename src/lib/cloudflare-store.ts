import { getCloudflareEnv, getD1HttpConfig, d1HttpQuery } from "@/db/d1";

// Cloudflare Store & Database helpers: D1 (SQL) + KV (cache) + R2 (exports)
// Bindings (wrangler.toml): DB (D1), CACHE (KV), EXPORTS (R2)

export async function getBindings() {
  const env = await getCloudflareEnv();
  return {
    d1: env?.DB ?? null,
    kv: env?.CACHE ?? null,
    r2: env?.EXPORTS ?? null,
    d1Http: getD1HttpConfig(),
  };
}

export async function getStoreStatus() {
  const b = await getBindings();
  return {
    d1: b.d1 ? "bound" : b.d1Http ? "http" : "local-fallback",
    kv: b.kv ? "bound" : "local-fallback",
    r2: b.r2 ? "bound" : "local-fallback",
    database: "evcrm-db",
    tables: ["leads", "activity_log", "outreach_messages"],
  };
}

// ---- KV cache: leads list (30s TTL, invalidated on writes) ----
const LEADS_CACHE_KEY = "leads:list:v1";

export async function kvGetLeads() {
  const { kv } = await getBindings();
  if (!kv) return null;
  try {
    const raw = await kv.get(LEADS_CACHE_KEY);
    return raw ? JSON.parse(raw as string) : null;
  } catch {
    return null;
  }
}

export async function kvPutLeads(leads: unknown) {
  const { kv } = await getBindings();
  if (!kv) return;
  try {
    await kv.put(LEADS_CACHE_KEY, JSON.stringify(leads), { expirationTtl: 30 });
  } catch {}
}

export async function kvInvalidateLeads() {
  const { kv } = await getBindings();
  if (!kv) return;
  try {
    await kv.delete(LEADS_CACHE_KEY);
  } catch {}
}

// ---- R2: CSV exports ----
export async function r2PutExport(filename: string, csv: string) {
  const { r2 } = await getBindings();
  if (!r2) return { stored: false as const, reason: "R2 not bound (local fallback)" };
  try {
    await r2.put(filename, csv, { httpMetadata: { contentType: "text/csv" } });
    return { stored: true as const, key: filename };
  } catch (e: any) {
    return { stored: false as const, reason: e?.message || "R2 put failed" };
  }
}

export async function r2ListExports() {
  const { r2 } = await getBindings();
  if (!r2) return [];
  try {
    const res = await r2.list({ prefix: "exports/" });
    return (res?.objects || []).map((o: any) => ({ key: o.key, size: o.size, uploaded: o.uploaded }));
  } catch {
    return [];
  }
}

// ---- D1 HTTP helpers (Node runtime) ----
export async function d1Count(table: string) {
  if (!getD1HttpConfig()) return null;
  try {
    const r = await d1CountHttp(table);
    return r;
  } catch {
    return null;
  }
}

async function d1CountHttp(table: string) {
  const r: any = await d1HttpQuery(`SELECT COUNT(*) AS c FROM "${table}"`);
  return r?.results?.[0]?.c ?? 0;
}
