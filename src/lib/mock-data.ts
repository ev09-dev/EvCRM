export type Lead = {
  id: number;
  company: string;
  contactName: string;
  role: string;
  email: string;
  whatsapp: string;
  website: string;
  linkedin: string;
  twitter: string;
  facebook: string;
  instagram: string;
  country: string;
  businessType: string;
  revenue: string;
  employees: string;
  leadScore: number;
  status: "unvalidated" | "accepted" | "rejected";
  nextStep: string;
  insight: string;
  reason?: string | null;
  followUpAt?: string | null;
  archived?: number;
  source?: string;
  createdAt?: string;
};

export const BUSINESS_TYPES = ["E-commerce", "SaaS", "Healthcare", "FinTech", "Real Estate", "Education", "Logistics", "Marketing Agency", "Manufacturing", "Hospitality"];
export const COUNTRIES = ["Germany", "France", "United Kingdom", "United States", "Netherlands", "Spain", "Italy", "Poland", "UAE", "India", "Brazil", "Canada", "Australia", "Sweden", "Switzerland"];
export const ROLES = ["Founder", "CEO", "CTO", "Head of Sales", "Decision-Maker", "HR Manager", "Marketing Director", "Operations Lead", "Product Manager", "Growth Lead"];
export const REJECT_REASONS = ["No budget", "Wrong fit", "Bad timing", "No response", "Competitor", "Invalid contact", "Other"];
export const REVENUE_OPTIONS = ["Any revenue", "Revenue > $100K", "Revenue > $500K", "Revenue > $1M", "Revenue > $5M"];
export const EMPLOYEE_OPTIONS = ["Any size", "1–10", "10–50", "50–200", "200–1000", "1000+"];

const COMPANY_POOL: Record<string, { name: string; domain: string; revenue: string; employees: string; city: string }[]> = {
  "E-commerce": [
    { name: "NordCart", domain: "nordcart.de", revenue: "€2.4M ARR", employees: "11–50", city: "Berlin" },
    { name: "VelvetBox", domain: "velvetbox.com", revenue: "€850K ARR", employees: "10–50", city: "Paris" },
    { name: "UrbanNest", domain: "urbannest.co.uk", revenue: "€5.1M ARR", employees: "51–200", city: "London" },
    { name: "LoopGoods", domain: "loopgoods.com", revenue: "€420K ARR", employees: "1–10", city: "Amsterdam" },
    { name: "CasaMia Shop", domain: "casamia.es", revenue: "€1.8M ARR", employees: "11–50", city: "Madrid" },
    { name: "FreshFry", domain: "freshfry.com", revenue: "€3.2M ARR", employees: "51–200", city: "New York" },
  ],
  SaaS: [
    { name: "CloudPilot", domain: "cloudpilot.io", revenue: "€4.7M ARR", employees: "51–200", city: "Berlin" },
    { name: "DataNest", domain: "datanest.ai", revenue: "€1.2M ARR", employees: "11–50", city: "Munich" },
    { name: "FlowMetrics", domain: "flowmetrics.com", revenue: "€8.3M ARR", employees: "201–500", city: "Austin" },
    { name: "Nexora", domain: "nexora.app", revenue: "€650K ARR", employees: "10–50", city: "Paris" },
    { name: "ScaleUp Labs", domain: "scaleuplabs.com", revenue: "€2.9M ARR", employees: "51–200", city: "London" },
    { name: "OrbitDesk", domain: "orbitdesk.io", revenue: "€950K ARR", employees: "11–50", city: "Toronto" },
  ],
  Healthcare: [
    { name: "MediSync", domain: "medisync.de", revenue: "€3.6M ARR", employees: "51–200", city: "Hamburg" },
    { name: "CareLoop", domain: "careloop.health", revenue: "€1.4M ARR", employees: "11–50", city: "Zurich" },
    { name: "Vitalis", domain: "vitalis.clinic", revenue: "€6.2M ARR", employees: "201–500", city: "Stockholm" },
    { name: "HealthHub", domain: "healthhub.io", revenue: "€780K ARR", employees: "10–50", city: "Warsaw" },
    { name: "NovaCare", domain: "novacare.com", revenue: "€4.1M ARR", employees: "51–200", city: "Dubai" },
    { name: "PulseMed", domain: "pulsemed.com", revenue: "€2.0M ARR", employees: "11–50", city: "Sydney" },
  ],
  FinTech: [
    { name: "PayBridge", domain: "paybridge.eu", revenue: "€7.5M ARR", employees: "51–200", city: "Berlin" },
    { name: "Ledgerly", domain: "ledgerly.com", revenue: "€3.3M ARR", employees: "11–50", city: "London" },
    { name: "FinEdge", domain: "finedge.io", revenue: "€1.9M ARR", employees: "11–50", city: "Paris" },
    { name: "CoinVault", domain: "coinvault.com", revenue: "€5.8M ARR", employees: "201–500", city: "New York" },
    { name: "TrustPay", domain: "trustpay.ae", revenue: "€2.2M ARR", employees: "51–200", city: "Dubai" },
    { name: "ClearBank", domain: "clearbank.co", revenue: "€4.4M ARR", employees: "51–200", city: "Amsterdam" },
  ],
  "Real Estate": [
    { name: "Haus & Co", domain: "hausandco.de", revenue: "€3.1M ARR", employees: "11–50", city: "Berlin" },
    { name: "Nestora", domain: "nestora.com", revenue: "€6.7M ARR", employees: "51–200", city: "London" },
    { name: "UrbanKeys", domain: "urbankeys.es", revenue: "€1.6M ARR", employees: "10–50", city: "Barcelona" },
    { name: "PropPulse", domain: "proppulse.com", revenue: "€2.8M ARR", employees: "51–200", city: "Toronto" },
    { name: "MaisonPro", domain: "maisonpro.fr", revenue: "€4.9M ARR", employees: "51–200", city: "Lyon" },
    { name: "Keystone RE", domain: "keystonere.com", revenue: "€9.2M ARR", employees: "201–500", city: "Chicago" },
  ],
  Education: [
    { name: "LearnLoop", domain: "learnloop.io", revenue: "€1.8M ARR", employees: "11–50", city: "Berlin" },
    { name: "SkillForge", domain: "skillforge.com", revenue: "€3.4M ARR", employees: "51–200", city: "London" },
    { name: "EduSpark", domain: "eduspark.fr", revenue: "€920K ARR", employees: "10–50", city: "Paris" },
    { name: "BrightPath", domain: "brightpath.in", revenue: "€2.6M ARR", employees: "51–200", city: "Bangalore" },
    { name: "NovaLearn", domain: "novalearn.com", revenue: "€5.5M ARR", employees: "201–500", city: "Austin" },
    { name: "Campusly", domain: "campusly.com", revenue: "€1.1M ARR", employees: "11–50", city: "Toronto" },
  ],
  Logistics: [
    { name: "SwiftHaul", domain: "swifthaul.de", revenue: "€4.2M ARR", employees: "51–200", city: "Hamburg" },
    { name: "RouteIQ", domain: "routeiq.com", revenue: "€2.7M ARR", employees: "11–50", city: "Rotterdam" },
    { name: "CargoNest", domain: "cargonest.pl", revenue: "€3.9M ARR", employees: "51–200", city: "Warsaw" },
    { name: "FleetFlow", domain: "fleetflow.io", revenue: "€1.5M ARR", employees: "11–50", city: "Madrid" },
    { name: "Transpo", domain: "transpo.com", revenue: "€8.1M ARR", employees: "201–500", city: "Dubai" },
    { name: "MoveFast", domain: "movefast.com", revenue: "€2.3M ARR", employees: "51–200", city: "Sydney" },
  ],
  "Marketing Agency": [
    { name: "PixelWorks", domain: "pixelworks.de", revenue: "€1.9M ARR", employees: "11–50", city: "Berlin" },
    { name: "BrandLoop", domain: "brandloop.co.uk", revenue: "€3.8M ARR", employees: "51–200", city: "London" },
    { name: "AdSpark", domain: "adspark.com", revenue: "€2.4M ARR", employees: "11–50", city: "New York" },
    { name: "StudioNova", domain: "studionova.fr", revenue: "€1.3M ARR", employees: "10–50", city: "Paris" },
    { name: "GrowthLab", domain: "growthlab.io", revenue: "€4.6M ARR", employees: "51–200", city: "Amsterdam" },
    { name: "MediaHive", domain: "mediahive.ae", revenue: "€5.2M ARR", employees: "51–200", city: "Dubai" },
  ],
  Manufacturing: [
    { name: "ForgeWorks", domain: "forgeworks.de", revenue: "€6.4M ARR", employees: "201–500", city: "Stuttgart" },
    { name: "SteelLine", domain: "steelline.pl", revenue: "€4.8M ARR", employees: "51–200", city: "Gdansk" },
    { name: "MakerPro", domain: "makerpro.com", revenue: "€2.1M ARR", employees: "11–50", city: "Chicago" },
    { name: "IndusTech", domain: "industech.in", revenue: "€7.3M ARR", employees: "201–500", city: "Pune" },
    { name: "CraftLab", domain: "craftlab.it", revenue: "€3.5M ARR", employees: "51–200", city: "Milan" },
    { name: "BuildCore", domain: "buildcore.com", revenue: "€5.9M ARR", employees: "51–200", city: "Toronto" },
  ],
  Hospitality: [
    { name: "StayNest", domain: "staynest.com", revenue: "€3.7M ARR", employees: "51–200", city: "Lisbon" },
    { name: "HotelFlow", domain: "hotelflow.io", revenue: "€2.9M ARR", employees: "11–50", city: "Barcelona" },
    { name: "TravelLoop", domain: "travelloop.com", revenue: "€5.4M ARR", employees: "51–200", city: "London" },
    { name: "Guestly", domain: "guestly.com", revenue: "€1.7M ARR", employees: "11–50", city: "Dubai" },
    { name: "StayBright", domain: "staybright.com", revenue: "€4.3M ARR", employees: "51–200", city: "New York" },
    { name: "HostelHub", domain: "hostelhub.com", revenue: "€980K ARR", employees: "10–50", city: "Berlin" },
  ],
};

const FIRST = ["Lena", "Marcus", "Sofia", "James", "Aisha", "Lucas", "Emma", "Noah", "Mia", "Ethan", "Olivia", "Felix", "Clara", "Hugo", "Zara", "Leo", "Nina", "Omar", "Elena", "Tom"];
const LAST = ["Weber", "Schmidt", "Müller", "Rossi", "Dubois", "Silva", "Kowalski", "Novak", "Fischer", "Laurent", "Moreau", "Costa", "Reyes", "Khan", "Ali", "Brown", "Wilson", "Taylor", "Anderson", "Thomas"];

const INSIGHTS = [
  "Raised $2M in 2023. Their CTO posts about AI tools weekly — great fit for your product.",
  "Hiring 12 engineers this quarter. Strong signal they are scaling outbound.",
  "Just opened a Berlin office. New decision-makers likely evaluating vendors now.",
  "CEO shared a post about pipeline pain last week. Timing is perfect for outreach.",
  "Website traffic up 34% MoM. They recently launched a new product line.",
  "They use 3 competitors but complained about pricing on LinkedIn — wedge opportunity.",
  "Recently featured in TechCrunch. High visibility, likely budget approved.",
  "Their team grew from 18 to 42 in 6 months. Process is breaking — they need automation.",
  "Posted a job for a Head of Sales. New leader = new stack decisions in next 30 days.",
  "Active on X/Twitter discussing AI adoption. Warmest signal in this batch.",
];

const NEXT_STEPS = ["Email in 2 days", "Call now", "Send LinkedIn DM", "WhatsApp intro", "Email tomorrow AM", "Book 15-min intro", "Send case study", "Follow up in 3 days"];

function hashCode(s: string) { let h = 0; for (let i = 0; i < s.length; i++) { h = (h << 5) - h + s.charCodeAt(i); h |= 0; } return Math.abs(h); }
function seeded(seed: number) { let x = seed || 42; return () => { x = (x * 1103515245 + 12345) & 0x7fffffff; return x / 0x7fffffff; }; }

export function generateSearchLeads(filters: { businessType: string; countries: string[]; role: string; revenue: string; employees: string; query?: string }) {
  const key = JSON.stringify(filters);
  const rand = seeded(hashCode(key));
  const pool = COMPANY_POOL[filters.businessType] || COMPANY_POOL["SaaS"];
  const countries = filters.countries.length ? filters.countries : COUNTRIES;
  const count = 8 + Math.floor(rand() * 4); // 8-11
  const leads: Omit<Lead, "id">[] = [];
  for (let i = 0; i < count; i++) {
    const c = pool[Math.floor(rand() * pool.length)];
    const country = countries[Math.floor(rand() * countries.length)];
    const first = FIRST[Math.floor(rand() * FIRST.length)];
    const last = LAST[Math.floor(rand() * LAST.length)];
    const name = `${first} ${last}`;
    const role = filters.role !== "Any role" ? filters.role : ROLES[Math.floor(rand() * ROLES.length)];
    const slug = c.name.toLowerCase().replace(/[^a-z0-9]+/g, "");
    const score = 38 + Math.floor(rand() * 62);
    const cc: Record<string, string> = { Germany: "+49", France: "+33", "United Kingdom": "+44", "United States": "+1", Netherlands: "+31", Spain: "+34", Italy: "+39", Poland: "+48", UAE: "+971", India: "+91", Brazil: "+55", Canada: "+1", Australia: "+61", Sweden: "+46", Switzerland: "+41" };
    const code = cc[country] || "+49";
    const phone = `${code} ${100 + Math.floor(rand() * 800)} ${100000 + Math.floor(rand() * 899999)}`;
    leads.push({
      company: c.name,
      contactName: name,
      role,
      email: `${first.toLowerCase()}.${last.toLowerCase()}@${c.domain}`,
      whatsapp: phone,
      website: `https://${c.domain}`,
      linkedin: `linkedin.com/in/${slug}-${first.toLowerCase()}`,
      twitter: `x.com/${slug}`,
      facebook: `facebook.com/${slug}`,
      instagram: `instagram.com/${slug}`,
      country,
      businessType: filters.businessType,
      revenue: filters.revenue !== "Any revenue" ? filters.revenue.replace("Revenue > ", "€") + " ARR" : c.revenue,
      employees: filters.employees !== "Any size" ? filters.employees : c.employees,
      leadScore: score,
      status: "unvalidated",
      nextStep: NEXT_STEPS[Math.floor(rand() * NEXT_STEPS.length)],
      insight: INSIGHTS[Math.floor(rand() * INSIGHTS.length)],
      source: "search",
    });
  }
  // sort by score desc
  leads.sort((a, b) => b.leadScore - a.leadScore);
  return leads;
}

export function generateOutreach(lead: { contactName: string; company: string; role: string; businessType: string }, product: string, tone: string) {
  const first = lead.contactName.split(" ")[0];
  const p = product || "EvCRM";
  const company = lead.company;
  const role = lead.role;
  const vertical = lead.businessType;
  const openers: Record<string, string> = {
    Friendly: `Hope you're doing well, ${first}! I came across ${company} and loved what you're building in ${vertical}.`,
    Direct: `${first} — quick note on ${company}.`,
    Urgency: `${first}, timing matters here — ${company} is at a growth inflection point.`,
  };
  const opener = openers[tone] || openers.Friendly;
  const variants = [
    {
      label: "Variant A — Short & Punchy",
      subject: `${first}, quick idea for ${company}`,
      body: `${opener}\n\nWe help ${vertical} teams like ${company} book 3× more qualified meetings without adding headcount. ${p} combines lead intelligence + AI outreach in one place.\n\nWorth a 15-min look this week? I can show you a 2-min teardown of how similar ${role}s use it.\n\n— Alex, ${p}`,
      score: 92,
    },
    {
      label: "Variant B — Value-First",
      subject: `How ${company} could add €${(40 + Math.floor(Math.random() * 40))}K pipeline this quarter`,
      body: `${opener}\n\nMost ${role}s at ${company}-sized ${vertical} companies tell us the same thing: pipeline is there, but follow-up is inconsistent.\n\n${p} fixes that with:\n• AI-scored leads (like your ${"Lead Score"} profile)\n• 1-click personalized outreach in your tone\n• Kanban follow-ups so nothing slips\n\nOpen to seeing a tailored example for ${company}?\n\n— Alex`,
      score: 88,
    },
    {
      label: "Variant C — Social Proof",
      subject: `Why 240+ ${vertical} teams switched to ${p}`,
      body: `${opener}\n\nTeams similar to ${company} saw +38% reply rates in 30 days after switching to ${p} — mainly because outreach finally sounds human, not templated.\n\nI recorded a 90-second breakdown for ${company} (no pitch deck). Want me to send it?\n\nIf it's not useful, I'll disappear — no follow-up spam.\n\n— Alex, ${p}`,
      score: 85,
    },
  ];
  return variants;
}

export function scoreColor(score: number) {
  if (score >= 80) return { bg: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30", dot: "bg-emerald-400", label: "Hot" };
  if (score >= 55) return { bg: "bg-amber-500/15 text-amber-300 border-amber-500/30", dot: "bg-amber-400", label: "Warm" };
  return { bg: "bg-rose-500/15 text-rose-300 border-rose-500/30", dot: "bg-rose-400", label: "Cold" };
}

export const AVATAR_COLORS = ["bg-indigo-500", "bg-emerald-500", "bg-amber-500", "bg-rose-500", "bg-sky-500", "bg-violet-500", "bg-teal-500", "bg-orange-500"];
export function avatarColor(name: string) { return AVATAR_COLORS[hashCode(name) % AVATAR_COLORS.length]; }
export function initials(name: string) { return name.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase(); }
