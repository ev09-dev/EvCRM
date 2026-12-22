import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getStoreStatus, r2PutExport, r2ListExports, kvInvalidateLeads } from "@/lib/cloudflare-store";
import { desc } from "drizzle-orm";

export const dynamic = "force-dynamic";

async function getSchema(driver: string) {
  if (driver === "d1") return await import("@/db/schema-sqlite");
  return await import("@/db/schema");
}

// GET /api/cloudflare — Store & Database status (D1 + KV + R2)
export async function GET() {
  const { db, driver } = await getDb();
  const { leads, activityLog, outreachMessages } = await getSchema(driver);
  const store = await getStoreStatus();

  let counts = { leads: 0, activityLog: 0, outreachMessages: 0 };
  try {
    const [l, a, o] = await Promise.all([
      db.select({ id: leads.id }).from(leads),
      db.select({ id: activityLog.id }).from(activityLog),
      db.select({ id: outreachMessages.id }).from(outreachMessages),
    ]);
    counts = { leads: l.length, activityLog: a.length, outreachMessages: o.length };
  } catch {}

  const exports = await r2ListExports();

  return NextResponse.json({
    driver,
    store,
    counts,
    exports,
    bindings: {
      DB: store.d1,
      CACHE: store.kv,
      EXPORTS: store.r2,
    },
    deploy: {
      wrangler: "wrangler.toml",
      migrations: "migrations/0001_init.sql",
      commands: [
        "npx wrangler d1 create evcrm-db",
        "npx wrangler d1 execute evcrm-db --file=migrations/0001_init.sql",
        "npx wrangler kv namespace create CACHE",
        "npx wrangler r2 bucket create evcrm-exports",
        "npx wrangler deploy",
      ],
    },
  });
}

// POST /api/cloudflare — actions: export-csv (→ R2), clear-cache (KV)
export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const action = body.action;

  if (action === "clear-cache") {
    await kvInvalidateLeads();
    return NextResponse.json({ ok: true, action });
  }

  if (action === "export-csv") {
    const { db, driver } = await getDb();
    const { leads } = await getSchema(driver);
    const rows = await db.select().from(leads).orderBy(desc(leads.leadScore));
    const header = "Company,Contact,Role,Email,WhatsApp,Website,Score,Country,Status";
    const lines = rows.map((l: any) => [l.company, l.contactName, l.role, l.email, l.whatsapp, l.website, l.leadScore, l.country, l.status].map((v: any) => `"${String(v ?? "").replace(/"/g, '""')}"`).join(","));
    const csv = [header, ...lines].join("\n");
    const filename = `exports/evcrm-leads-${new Date().toISOString().slice(0, 10)}.csv`;
    const result = await r2PutExport(filename, csv);
    return NextResponse.json({ ok: true, action, rows: rows.length, driver, ...result, filename });
  }

  return NextResponse.json({ ok: false, error: "unknown action" }, { status: 400 });
}
