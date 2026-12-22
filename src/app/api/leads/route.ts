import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { kvGetLeads, kvPutLeads, kvInvalidateLeads } from "@/lib/cloudflare-store";
import { desc } from "drizzle-orm";

export const dynamic = "force-dynamic";

async function getSchema(driver: string) {
  if (driver === "d1") return await import("@/db/schema-sqlite");
  return await import("@/db/schema");
}

export async function GET() {
  const { db, driver } = await getDb();
  const { leads } = await getSchema(driver);

  // KV cache (Cloudflare) — 30s TTL, invalidated on writes
  const cached = await kvGetLeads();
  if (cached) return NextResponse.json({ leads: cached, driver, cached: true });

  const rows = await db.select().from(leads).orderBy(desc(leads.leadScore));
  await kvPutLeads(rows);
  return NextResponse.json({ leads: rows, driver });
}

// DELETE /api/leads — clear all leads (Settings danger zone)
export async function DELETE() {
  const { db, driver } = await getDb();
  const { leads } = await getSchema(driver);
  await db.delete(leads);
  await kvInvalidateLeads();
  return NextResponse.json({ ok: true, driver });
}

export async function POST(req: Request) {
  const { db, driver } = await getDb();
  const { leads, activityLog } = await getSchema(driver);
  const body = await req.json();
  // body can be { leads: [...] } bulk insert from search, or single lead
  if (body.leads && Array.isArray(body.leads)) {
    const inserted: any[] = [];
    for (const l of body.leads) {
      const now = new Date();
      const [row] = await db.insert(leads).values({
        company: l.company, contactName: l.contactName, role: l.role, email: l.email,
        whatsapp: l.whatsapp, website: l.website, linkedin: l.linkedin, twitter: l.twitter,
        facebook: l.facebook, instagram: l.instagram, country: l.country, businessType: l.businessType,
        revenue: l.revenue, employees: l.employees, leadScore: l.leadScore, status: l.status || "unvalidated",
        nextStep: l.nextStep, insight: l.insight, source: "search",
        createdAt: now, updatedAt: now,
      }).returning();
      inserted.push(row);
    }
    await db.insert(activityLog).values({ action: "search", details: `Search returned ${inserted.length} leads (${body.filters?.businessType || "mixed"})`, createdAt: new Date() });
    await kvInvalidateLeads();
    return NextResponse.json({ leads: inserted, driver });
  }
  const l = body;
  const now = new Date();
  const [row] = await db.insert(leads).values({
    company: l.company, contactName: l.contactName, role: l.role, email: l.email,
    whatsapp: l.whatsapp, website: l.website, linkedin: l.linkedin, twitter: l.twitter,
    facebook: l.facebook, instagram: l.instagram, country: l.country, businessType: l.businessType,
    revenue: l.revenue, employees: l.employees, leadScore: l.leadScore, status: l.status || "unvalidated",
    nextStep: l.nextStep, insight: l.insight, source: l.source || "manual",
    createdAt: now, updatedAt: now,
  }).returning();
  await kvInvalidateLeads();
  return NextResponse.json({ lead: row, driver });
}
