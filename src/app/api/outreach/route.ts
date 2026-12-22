import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { generateOutreach } from "@/lib/mock-data";
import { desc, eq } from "drizzle-orm";

export const dynamic = "force-dynamic";

async function getSchema(driver: string) {
  if (driver === "d1") return await import("@/db/schema-sqlite");
  return await import("@/db/schema");
}

// GET /api/outreach — generation history (for Outreach view)
export async function GET() {
  const { db, driver } = await getDb();
  const { outreachMessages, leads } = await getSchema(driver);
  const rows = await db.select().from(outreachMessages).orderBy(desc(outreachMessages.id)).limit(30);
  const enriched = await Promise.all(rows.map(async (m: any) => {
    let leadName = "—";
    if (m.leadId) {
      const [l] = await db.select({ company: leads.company, contactName: leads.contactName }).from(leads).where(eq(leads.id, m.leadId)).limit(1);
      if (l) leadName = `${l.contactName} @ ${l.company}`;
    }
    // D1 stores variants as JSON text via mode:"json" — Drizzle returns parsed object; normalize for client
    const variants = typeof m.variants === "string" ? JSON.parse(m.variants) : m.variants;
    return { ...m, variants, leadLabel: leadName };
  }));
  return NextResponse.json({ messages: enriched, driver });
}

// POST /api/outreach — mock OpenRouter generation. Replace with real OpenRouter call.
export async function POST(req: Request) {
  const { db, driver } = await getDb();
  const { outreachMessages } = await getSchema(driver);
  const body = await req.json();
  const { lead, product, tone } = body;
  await new Promise((r) => setTimeout(r, 1100));
  const variants = generateOutreach(lead, product, tone);
  // Persist generation (D1 + Postgres)
  try {
    await db.insert(outreachMessages).values({ leadId: lead.id || null, tone, product, variants, createdAt: new Date() });
  } catch {}
  return NextResponse.json({
    variants,
    driver,
    meta: {
      model: "openrouter/mock (gpt-4o-mini)",
      endpoint: "POST /api/outreach",
      note: "Replace generateOutreach() with fetch('https://openrouter.ai/api/v1/chat/completions', { headers: { Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}` } })",
    },
  });
}
