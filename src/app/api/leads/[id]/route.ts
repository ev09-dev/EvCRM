import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { kvInvalidateLeads } from "@/lib/cloudflare-store";
import { eq } from "drizzle-orm";

export const dynamic = "force-dynamic";

async function getSchema(driver: string) {
  if (driver === "d1") return await import("@/db/schema-sqlite");
  return await import("@/db/schema");
}

export async function PATCH(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const { db, driver } = await getDb();
  const { leads, activityLog } = await getSchema(driver);
  const body = await req.json();
  const updates: any = { updatedAt: new Date() };
  if (body.status) updates.status = body.status;
  if (body.reason !== undefined) updates.reason = body.reason;
  if (body.followUpAt !== undefined) updates.followUpAt = body.followUpAt;
  if (body.archived !== undefined) updates.archived = body.archived;
  if (body.nextStep) updates.nextStep = body.nextStep;
  const [row] = await db.update(leads).set(updates).where(eq(leads.id, Number(id))).returning();
  await db.insert(activityLog).values({ action: `status:${body.status || "update"}`, leadId: Number(id), details: body.reason ? `Reason: ${body.reason}` : body.followUpAt ? `Follow-up: ${body.followUpAt}` : "", createdAt: new Date() });
  await kvInvalidateLeads();
  return NextResponse.json({ lead: row, driver });
}

export async function DELETE(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const { db, driver } = await getDb();
  const { leads } = await getSchema(driver);
  await db.delete(leads).where(eq(leads.id, Number(id)));
  await kvInvalidateLeads();
  return NextResponse.json({ ok: true, driver });
}
