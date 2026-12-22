import { getDb } from "@/lib/db";
import { getStoreStatus } from "@/lib/cloudflare-store";
import { sql } from "drizzle-orm";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const { db, driver } = await getDb();
    // Health check works on both D1 (SQLite) and Postgres
    if (driver === "d1") {
      await db.execute(sql`SELECT 1`);
    } else {
      await db.execute(sql`select 1`);
    }
    const store = await getStoreStatus();
    return Response.json({ ok: true, driver, store });
  } catch (e: any) {
    return Response.json({ ok: false, error: e?.message || "db error" }, { status: 500 });
  }
}
