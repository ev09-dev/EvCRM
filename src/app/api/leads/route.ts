import { NextResponse } from "next/server";
import { db } from "@/db";
import { leads, activityLog } from "@/db/schema";
import { desc, eq } from "drizzle-orm";
export const dynamic = "force-dynamic";
export async function GET() {
  const rows = await db.select().from(leads).orderBy(desc(leads.leadScore));
  return NextResponse.json({ leads: rows });
}
// DELETE /api/leads — clear all leads (Settings danger zone)
export async function DELETE() {
  await db.delete(leads);
  return NextResponse.json({ ok: true });
}
export async function POST(req: Request) {
  const body = await req.json();
  // body can be { leads: [...] } bulk insert from search, or single lead
  if (body.leads && Array.isArray(body.leads)) {
    const inserted: any[] = [];
    for (const l of body.leads) {
      const [row] = await db.insert(leads).values({
        company: l.company, contactName: l.contactName, role: l.role, email: l.email,
        whatsapp: l.whatsapp, website: l.website, linkedin: l.linkedin, twitter: l.twitter,
        facebook: l.facebook, instagram: l.instagram, country: l.country, businessType: l.businessType,
        revenue: l.revenue, employees: l.employees, leadScore: l.leadScore, status: l.status || "unvalidated",
        nextStep: l.nextStep, insight: l.insight, source: "search",
      }).returning();
      inserted.push(row);
    }
    await db.insert(activityLog).values({ action: "search", details: `Search returned ${inserted.length} leads (${body.filters?.businessType || "mixed"})` });
    return NextResponse.json({ leads: inserted });
  }
  const l = body;
  const [row] = await db.insert(leads).values({
    company: l.company, contactName: l.contactName, role: l.role, email: l.email,
    whatsapp: l.whatsapp, website: l.website, linkedin: l.linkedin, twitter: l.twitter,
    facebook: l.facebook, instagram: l.instagram, country: l.country, businessType: l.businessType,
    revenue: l.revenue, employees: l.employees, leadScore: l.leadScore, status: l.status || "unvalidated",
    nextStep: l.nextStep, insight: l.insight, source: l.source || "manual",
  }).returning();
  return NextResponse.json({ lead: row });
}
