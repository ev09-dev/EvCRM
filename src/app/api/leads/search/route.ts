import { NextResponse } from "next/server";
import { generateSearchLeads } from "@/lib/mock-data";

// POST /api/leads/search — mock AISA lead search. Replace with real AISA API call.
export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const filters = {
    businessType: body.businessType || "SaaS",
    countries: Array.isArray(body.countries) ? body.countries : [],
    role: body.role || "Any role",
    revenue: body.revenue || "Any revenue",
    employees: body.employees || "Any size",
    query: body.query || "",
  };
  // Simulate network latency like a real API
  await new Promise((r) => setTimeout(r, 900));
  const leads = generateSearchLeads(filters);
  return NextResponse.json({
    leads,
    meta: {
      total: leads.length,
      source: "AISA (mock)",
      endpoint: "POST /api/leads/search",
      note: "Replace generateSearchLeads() with fetch('https://api.aisa.io/v1/leads/search', { headers: { Authorization: `Bearer ${process.env.AISA_API_KEY}` } })",
      filters,
    },
  });
}
