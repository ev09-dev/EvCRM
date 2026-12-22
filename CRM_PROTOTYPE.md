# EvCRM — Prototype Documentation

> **Primary deliverable:** This live Next.js app *is* the clickable prototype (Figma-equivalent): working search filters simulate the AISA API, Kanban uses HTML5 drag-and-drop (Figma auto-layout equivalent), and the outreach generator shows "Loading message…" → 3 static A/B variants. API endpoints are labeled in the right-sidebar **API Annotations** panel and in code comments.
> **Secondary deliverable:** This Markdown doc — wireframe sketches + API integration notes.

## 1. Wireframe Sketches

### 1.1 Overall layout (desktop ≥1280px)

```
┌──────────────────────────────────────────────────────────────────┐
│ Header: Logo EvCRM | Dashboard Leads Pipeline Outreach …       │
│         [API Notes] [Bell] [Avatar Alex Rivera PRO]              │
├──────────────────────────────────────────────────────────────────┤
│ KPI strip: Total Leads | Hot (80+) | Accepted | Avg Score | AI  │
├──────────────────────────────────┬───────────────────────────────┤
│ LEAD SEARCH ENGINE (AISA)        │ LEAD INTELLIGENCE (AISA)      │
│ [Business▾][Country▾ multi][Role▾]│ • Selected lead header      │
│ [Revenue▾][Employees▾][Keyword]  │ • Score + Revenue/Emp/Sector│
│ [Search Leads] [Clear] presets…  │ • Auto insights (3 cards)   │
│ ┌ Results table ───────────────┐ │ • Social presence (4 grid)  │
│ │ Company | Role | Email | WA  │ │                             │
│ │ Website | Score | Country   │ │ OUTREACH (OpenRouter)       │
│ │ [Add to Kanban][View][Reject]│ │ [Product input]             │
│ └──────────────────────────────┘ │ [Tone: Friendly|Direct|Urg] │
│                                  │ [Generate 3 variants]       │
│ KANBAN BOARD                     │ • Variant A/B/C + Copy      │
│ ┌ Unvalidated ┬ Accepted ┬ Rejected┐│                             │
│ │ card: logo  │ card     │ card   │ │ API ANNOTATIONS           │
│ │ stats, AI   │ [Schedule]│ [Arch] │ │ POST /api/leads/search    │
│ │ bulk select │           │ [Reason▾]│ POST /api/outreach      │
│ └─────────────┴───────────┴────────┘│ PATCH /api/leads/[id]     │
└──────────────────────────────────┴───────────────────────────────┘
Mobile (<1280px): Intelligence becomes a toggleable panel ("Intelligence" button).
Mobile (<1024px): Header nav collapses to hamburger; Kanban stacks vertically.
```

### 1.2 Lead Search Engine (top section)

- Filters row: Business type (dropdown), Country (multi-select searchable list), Lead role (dropdown), Revenue (dropdown: Any / >$100K / >$500K / >$1M / >$5M), Employees (dropdown: Any / 1–10 / 10–50 / 50–200 / 200–1000 / 1000+), Keyword (text, Enter to search).
- **Search Leads** → `POST /api/leads/search` → loading skeleton (900ms) → results table.
- Results table columns: Company (logo initial + website + social icons), Role/Contact, Email, WhatsApp, Lead Score (color-coded), Country, Actions (Add to Kanban / View Profile / Reject).
- Preset chips: "Hot SaaS in DACH", "E-commerce UK", "Healthcare EU", "FinTech UAE+UK".

### 1.3 Kanban Board (center)

| Column | Color | Header action | Footer / bulk |
|---|---|---|---|
| Unvalidated | gray/slate | "Drag to validate" | Select all / Clear (bulk-select tools) |
| Accepted | green (#10B981) | "Ready to contact" | **Schedule Follow-Up** button |
| Rejected | red/rose | "Archive + reason" | Archive all + Reason dropdown |

- Lead card: thumbnail (company initial avatar), key stats (`SaaS | €500K ARR | Berlin` → `businessType | revenue | country`), **AI Suggested Next Step** pill (e.g. "Email in 2 days", "Call now"), insight snippet, score badge.
- Interactions: HTML5 drag-and-drop between columns, checkbox bulk-select (Accept/Reject selected), per-card View / Accept / Reject / Schedule / Archive, reason `<select>` on rejected cards.
- Micro-interaction: hover glow (`box-shadow indigo`), drag rotation, drop highlight.

### 1.4 Lead Intelligence Panel (right sidebar)

- **Auto-Generated Insights (AISA):** e.g. *"This company raised $2M in 2023. Their CTO posts about AI tools — great fit for your product."* + decision-authority + timing cards.
- **Outreach Generator (OpenRouter):** Input *"Generate a cold email for [Lead Name] at [Company] selling [Your Product]."* → Tone: Friendly / Direct / Urgency → **Generate 3 variants** (A Short & Punchy, B Value-First, C Social Proof) with predicted % + **Copy to Clipboard** + "Use in sequence".
- **API Annotations** panel labels each endpoint (see §2).

## 2. API Integration Notes

### 2.1 Endpoints (all live in this prototype)

| Method | Endpoint | Purpose | Mock → Real |
|---|---|---|---|
| `POST` | `/api/leads/search` | Lead search (AISA) | `generateSearchLeads()` → `fetch('https://api.aisa.io/v1/leads/search', { headers: { Authorization: \`Bearer ${process.env.AISA_API_KEY}\` } })` |
| `POST` | `/api/outreach` | Cold-email generation (OpenRouter) | `generateOutreach()` → `fetch('https://openrouter.ai/api/v1/chat/completions', { headers: { Authorization: \`Bearer ${process.env.OPENROUTER_API_KEY}\` } })` |
| `GET` | `/api/leads` | Pipeline persistence | Postgres via Drizzle (`leads` table) |
| `POST` | `/api/leads` | Add search result(s) to Kanban | Same table |
| `PATCH` | `/api/leads/[id]` | Kanban move, reason, follow-up, archive | Same table + `activity_log` |
| `POST` | `/api/seed` | First-run demo data | Remove in production |

### 2.2 Replace `{{lead_data}}` with AISA response

In `src/app/api/leads/search/route.ts`:

```ts
// BEFORE (mock)
const leads = generateSearchLeads(filters);

// AFTER (real AISA)
const res = await fetch("https://api.aisa.io/v1/leads/search", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    Authorization: `Bearer ${process.env.AISA_API_KEY}`,
  },
  body: JSON.stringify(filters), // { businessType, countries, role, revenue, employees }
});
const data = await res.json();
const leads = data.leads.map((l: any) => ({
  company: l.company_name,          // {{lead_data.company_name}}
  contactName: l.person_name,       // {{lead_data.person_name}}
  email: l.email, whatsapp: l.whatsapp,
  website: l.website, linkedin: l.linkedin_url,
  twitter: l.twitter_url, facebook: l.facebook_url, instagram: l.instagram_url,
  leadScore: l.score, country: l.country, businessType: l.industry,
  revenue: l.revenue, employees: l.employee_count,
  insight: l.ai_insight, nextStep: l.suggested_next_step,
}));
```

In `src/app/api/outreach/route.ts`:

```ts
// BEFORE (mock)
const variants = generateOutreach(lead, product, tone);

// AFTER (real OpenRouter)
const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
  },
  body: JSON.stringify({
    model: "openai/gpt-4o-mini",
    messages: [{
      role: "user",
      content: `Generate a cold email for ${lead.contactName} at ${lead.company} selling ${product}. Tone: ${tone}. Return 3 A/B variants with subject + body.`,
    }],
  }),
});
```

### 2.3 Database schema (Drizzle / Postgres)

- `leads`: id, company, contactName, role, email, whatsapp, website, linkedin, twitter, facebook, instagram, country, businessType, revenue, employees, leadScore, status (`unvalidated|accepted|rejected`), nextStep, insight, reason, followUpAt, archived, source, timestamps.
- `outreach_messages`: id, leadId FK, tone, product, variants (JSONB), createdAt.
- `activity_log`: id, action, leadId, details, createdAt.

Apply with `npx drizzle-kit push`.

## 3. Figma / Prototype Mapping

| Figma concept | This app |
|---|---|
| Working search filters (simulate API) | Filters + presets → skeleton → table (`/api/leads/search`) |
| Drag-and-drop Kanban (auto-layout) | HTML5 DnD + bulk select + drop highlight |
| AI generator mockup ("Loading message…" → static) | `generating` state → 3 variants (`/api/outreach`) |
| Annotations ("Connect to AISA here") | Right-sidebar API Annotations + code comments + this doc |

## 4. Design Tokens & Accessibility

- Primary `#6366F1` (indigo-500), Accent `#10B981` (emerald-500), BG `#070B14`, Card `#0F172A`-ish slate-900.
- Lead Score: ≥80 emerald "Hot", 55–79 amber "Warm", <55 rose "Cold".
- Micro-interactions: card hover glow, toasts ("Lead added to Accepted!"), copy feedback, pulse dots.
- Mobile-first: collapsible header nav + toggleable Intelligence panel; Kanban stacks on small screens; table scrolls horizontally.
- WCAG AA: `:focus-visible` rings, `aria-label`/`role` on interactive elements, skip link, keyboard-operable cards (Enter to select), ≥4.5:1 contrast on body text, `aria-live` toasts.

## 5. Inspiration

HubSpot (pipeline + bulk actions) and Apollo.io (search + enrichment + sequences) for structure; innovation = AI-scored leads + one-click tone-aware outreach + suggested next steps on every card.
