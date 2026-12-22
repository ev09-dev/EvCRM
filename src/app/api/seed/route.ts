import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { kvInvalidateLeads } from "@/lib/cloudflare-store";
import { generateSearchLeads } from "@/lib/mock-data";

export const dynamic = "force-dynamic";

async function getSchema(driver: string) {
  if (driver === "d1") return await import("@/db/schema-sqlite");
  return await import("@/db/schema");
}

export async function POST() {
  const { db, driver } = await getDb();
  const { leads } = await getSchema(driver);
  const existing = await db.select().from(leads).limit(1);
  if (existing.length > 0) return NextResponse.json({ seeded: false, count: existing.length, driver });
  const batches = [
    generateSearchLeads({ businessType: "SaaS", countries: ["Germany", "France"], role: "Any role", revenue: "Any revenue", employees: "Any size" }).slice(0, 3),
    generateSearchLeads({ businessType: "E-commerce", countries: ["United Kingdom", "Netherlands"], role: "Any role", revenue: "Any revenue", employees: "Any size" }).slice(0, 3),
    generateSearchLeads({ businessType: "Healthcare", countries: ["Germany", "Sweden"], role: "Any role", revenue: "Any revenue", employees: "Any size" }).slice(0, 2),
    generateSearchLeads({ businessType: "FinTech", countries: ["United Kingdom", "UAE"], role: "Any role", revenue: "Any revenue", employees: "Any size" }).slice(0, 2),
  ];
  const all = batches.flat();
  const statuses: ("unvalidated" | "accepted" | "rejected")[] = ["unvalidated", "unvalidated", "accepted", "accepted", "unvalidated", "rejected", "accepted", "rejected", "unvalidated", "accepted"];
  const reasons = ["No budget", "Wrong fit", "Bad timing", "No response"];
  const inserted: any[] = [];
  for (let i = 0; i < all.length; i++) {
    const l = all[i];
    const status = statuses[i % statuses.length];
    const now = new Date();
    const [row] = await db.insert(leads).values({
      company: l.company, contactName: l.contactName, role: l.role, email: l.email, whatsapp: l.whatsapp,
      website: l.website, linkedin: l.linkedin, twitter: l.twitter, facebook: l.facebook, instagram: l.instagram,
      country: l.country, businessType: l.businessType, revenue: l.revenue, employees: l.employees,
      leadScore: l.leadScore, status, nextStep: l.nextStep, insight: l.insight,
      reason: status === "rejected" ? reasons[i % reasons.length] : null,
      followUpAt: status === "accepted" ? "2026-05-14 10:00" : null,
      source: "seed",
      createdAt: now, updatedAt: now,
    }).returning();
    inserted.push(row);
  }
  await kvInvalidateLeads();
  return NextResponse.json({ seeded: true, count: inserted.length, leads: inserted, driver });
}
