import { NextResponse } from "next/server";
import { db } from "@/db";
import { outreachMessages, leads } from "@/db/schema";
import { generateOutreach } from "@/lib/mock-data";
import { desc, eq } from "drizzle-orm";
export const dynamic = "force-dynamic";
// GET /api/outreach — generation history (for Outreach view)
export async function GET() {
  const rows = await db.select().from(outreachMessages).orderBy(desc(outreachMessages.id)).limit(30);
  const enriched = await Promise.all(rows.map(async (m) => {
    let leadName = "—";
    if (m.leadId) {
      const [l] = await db.select({ company: leads.company, contactName: leads.contactName }).from(leads).where(eq(leads.id, m.leadId)).limit(1);
      if (l) leadName = `${l.contactName} @ ${l.company}`;
    }
    return { ...m, leadLabel: leadName };
  }));
  return NextResponse.json({ messages: enriched });
}
// POST /api/outreach — mock OpenRouter generation. Replace with real OpenRouter call.
export async function POST(req: Request) {
  const body = await req.json();
  const { lead, product, tone } = body;
  await new Promise((r) => setTimeout(r, 1100));
  const variants = generateOutreach(lead, product, tone);
  // Persist generation
  try {
    await db.insert(outreachMessages).values({ leadId: lead.id || null, tone, product, variants });
  } catch {}
  return NextResponse.json({
    variants,
    meta: {
      model: "openrouter/mock (gpt-4o-mini)",
      endpoint: "POST /api/outreach",
      note: "Replace generateOutreach() with fetch('https://openrouter.ai/api/v1/chat/completions', { headers: { Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}` } })",
    },
  });
}
