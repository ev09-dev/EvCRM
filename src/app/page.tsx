"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Search, Filter, Plus, Eye, X, Check, Calendar, Archive, Copy, Sparkles, Send,
  Mail, MessageCircle, Globe, Building2,
  Users, Bell, Menu, ChevronDown, Download, Zap, Target, Clock, LayoutDashboard,
  Users2, KanbanSquare, Wand2, BarChart3, Settings, ArrowRight, ExternalLink,
  Phone, MapPin, DollarSign, FileText, Code2, RefreshCw, CheckCheck, AlertCircle,
} from "lucide-react";

function Linkedin(props: React.SVGProps<SVGSVGElement>) { return <svg viewBox="0 0 24 24" fill="currentColor" width="14" height="14" {...props}><path d="M20.45 20.45h-3.55v-5.57c0-1.33-.03-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.47-.9 1.63-1.85 3.36-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12zM7.12 20.45H3.56V9h3.56v11.45z"/></svg>; }
function Twitter(props: React.SVGProps<SVGSVGElement>) { return <svg viewBox="0 0 24 24" fill="currentColor" width="14" height="14" {...props}><path d="M18.24 2.25h3.31l-7.23 8.26 8.5 11.24h-6.66l-5.21-6.82-5.97 6.82H1.67l7.73-8.84L1.25 2.25h6.83l4.71 6.23 5.45-6.23zm-1.16 17.52h1.83L7.08 4.13H5.12l11.96 15.64z"/></svg>; }
function Facebook(props: React.SVGProps<SVGSVGElement>) { return <svg viewBox="0 0 24 24" fill="currentColor" width="14" height="14" {...props}><path d="M24 12.07C24 5.4 18.63 0 12 0S0 5.4 0 12.07C0 18.1 4.39 23.09 10.13 24v-8.44H7.08v-3.49h3.04V9.41c0-3.02 1.8-4.7 4.54-4.7 1.31 0 2.68.24 2.68.24v2.97h-1.51c-1.49 0-1.96.93-1.96 1.89v2.26h3.33l-.53 3.49h-2.8V24C19.61 23.09 24 18.1 24 12.07z"/></svg>; }
function Instagram(props: React.SVGProps<SVGSVGElement>) { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="14" height="14" {...props}><rect x="2" y="2" width="20" height="20" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg>; }
import { BUSINESS_TYPES, COUNTRIES, ROLES, REJECT_REASONS, REVENUE_OPTIONS, EMPLOYEE_OPTIONS, scoreColor, avatarColor, initials, type Lead } from "@/lib/mock-data";
import { LeadsView, PipelineView, OutreachView, AnalyticsView, SettingsView } from "@/components/nav-views";

type Status = "unvalidated" | "accepted" | "rejected";
type Toast = { id: number; title: string; desc?: string; kind: "success" | "info" | "warn" };

const STATUS_META: Record<Status, { label: string; dot: string; border: string; header: string; sub: string }> = {
  unvalidated: { label: "Unvalidated", dot: "bg-slate-400", border: "border-slate-700", header: "text-slate-200", sub: "Drag to validate" },
  accepted: { label: "Accepted", dot: "bg-emerald-400", border: "border-emerald-500/40", header: "text-emerald-300", sub: "Ready to contact" },
  rejected: { label: "Rejected", dot: "bg-rose-400", border: "border-rose-500/40", header: "text-rose-300", sub: "Archive + reason" },
};

function normalizeLead(r: any): Lead {
  return {
    id: r.id, company: r.company, contactName: r.contactName, role: r.role, email: r.email,
    whatsapp: r.whatsapp, website: r.website, linkedin: r.linkedin || "", twitter: r.twitter || "",
    facebook: r.facebook || "", instagram: r.instagram || "", country: r.country, businessType: r.businessType,
    revenue: r.revenue, employees: r.employees, leadScore: r.leadScore, status: r.status,
    nextStep: r.nextStep || "Email in 2 days", insight: r.insight || "", reason: r.reason || null,
    followUpAt: r.followUpAt || null, archived: r.archived || 0, source: r.source || "search",
    createdAt: r.createdAt,
  };
}

export default function Home() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [searchResults, setSearchResults] = useState<Lead[]>([]);
  const [loadingLeads, setLoadingLeads] = useState(true);
  const [searching, setSearching] = useState(false);
  const [searchMeta, setSearchMeta] = useState<string>("");

  // Filters
  const [businessType, setBusinessType] = useState("SaaS");
  const [countries, setCountries] = useState<string[]>(["Germany", "France"]);
  const [role, setRole] = useState("Any role");
  const [revenue, setRevenue] = useState("Any revenue");
  const [employees, setEmployees] = useState("Any size");
  const [keyword, setKeyword] = useState("");
  const [countryOpen, setCountryOpen] = useState(false);
  const [countrySearch, setCountrySearch] = useState("");

  // Kanban
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [dragId, setDragId] = useState<number | null>(null);
  const [dragOverCol, setDragOverCol] = useState<Status | null>(null);
  const [bulkReason, setBulkReason] = useState("No budget");

  // Intelligence / outreach
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [product, setProduct] = useState("EvCRM — AI lead intelligence + outreach");
  const [tone, setTone] = useState<"Friendly" | "Direct" | "Urgency">("Friendly");
  const [generating, setGenerating] = useState(false);
  const [variants, setVariants] = useState<{ label: string; subject: string; body: string; score: number }[]>([]);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);

  // UI
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [mobileNav, setMobileNav] = useState(false);
  const [mobileIntel, setMobileIntel] = useState(false);
  const [profileLead, setProfileLead] = useState<Lead | null>(null);
  const [scheduleLead, setScheduleLead] = useState<Lead | null>(null);
  const [scheduleWhen, setScheduleWhen] = useState("2026-05-14T10:00");
  const [showNotes, setShowNotes] = useState(false);
  const [activeNav, setActiveNav] = useState("Dashboard");
  const [storeDriver, setStoreDriver] = useState<string>("pg");
  const countryRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch("/api/cloudflare").then((r) => r.json()).then((d) => { if (d?.driver) setStoreDriver(d.driver); }).catch(() => {});
  }, []);

  const toast = useCallback((title: string, desc?: string, kind: Toast["kind"] = "success") => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, title, desc, kind }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4200);
  }, []);

  const loadLeads = useCallback(async () => {
    try {
      let res = await fetch("/api/leads");
      let data = await res.json();
      if (!data.leads || data.leads.length === 0) {
        await fetch("/api/seed", { method: "POST" });
        res = await fetch("/api/leads");
        data = await res.json();
      }
      const normalized = (data.leads || []).map(normalizeLead);
      setLeads(normalized);
      if (normalized.length && !selectedLead) setSelectedLead(normalized.find((l: Lead) => l.status === "accepted") || normalized[0]);
    } catch {
      toast("Could not load leads", "Check database connection", "warn");
    } finally {
      setLoadingLeads(false);
    }
  }, [selectedLead, toast]);

  useEffect(() => { loadLeads(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const h = (e: MouseEvent) => { if (countryRef.current && !countryRef.current.contains(e.target as Node)) setCountryOpen(false); };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);

  const runSearch = async () => {
    setSearching(true);
    try {
      const res = await fetch("/api/leads/search", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ businessType, countries, role, revenue, employees, query: keyword }),
      });
      const data = await res.json();
      // Persist to DB so they appear in Kanban after "Add to Kanban" — but show in table first as pending
      setSearchResults(data.leads || []);
      setSearchMeta(`${data.leads?.length || 0} leads • AISA (mock) • ${data.meta?.endpoint || ""} • 0.9s`);
      toast("Search complete", `${data.leads?.length || 0} leads found via AISA (mock)`, "success");
    } catch {
      toast("Search failed", "API unreachable", "warn");
    } finally { setSearching(false); }
  };

  const addToKanban = async (lead: Omit<Lead, "id"> | Lead) => {
    try {
      const res = await fetch("/api/leads", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(lead) });
      const data = await res.json();
      const saved = normalizeLead(data.lead);
      setLeads((prev) => [saved, ...prev]);
      setSearchResults((prev) => prev.filter((l) => l.company !== lead.company || l.email !== lead.email));
      setSelectedLead(saved);
      toast("Lead added to Kanban", `${saved.company} → Unvalidated`, "success");
    } catch { toast("Could not add lead", "", "warn"); }
  };

  const addAllToKanban = async () => {
    if (!searchResults.length) return;
    try {
      const res = await fetch("/api/leads", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ leads: searchResults, filters: { businessType } }) });
      const data = await res.json();
      const saved = (data.leads || []).map(normalizeLead);
      setLeads((prev) => [...saved, ...prev]);
      setSearchResults([]);
      toast("All leads added", `${saved.length} leads → Unvalidated`, "success");
    } catch { toast("Bulk add failed", "", "warn"); }
  };

  const updateStatus = async (lead: Lead, status: Status, reason?: string) => {
    try {
      const res = await fetch(`/api/leads/${lead.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status, reason: reason ?? lead.reason ?? null }) });
      const data = await res.json();
      const updated = normalizeLead(data.lead);
      setLeads((prev) => prev.map((l) => (l.id === lead.id ? updated : l)));
      if (selectedLead?.id === lead.id) setSelectedLead(updated);
      const label = status === "accepted" ? "Accepted" : status === "rejected" ? "Rejected" : "Unvalidated";
      toast(`Lead moved to ${label}!`, `${lead.company} — ${lead.contactName}`, status === "rejected" ? "warn" : "success");
    } catch { toast("Update failed", "", "warn"); }
  };

  const bulkMove = async (status: Status) => {
    const ids = Array.from(selectedIds);
    for (const id of ids) {
      const lead = leads.find((l) => l.id === id);
      if (lead) await updateStatus(lead, status, status === "rejected" ? bulkReason : undefined);
    }
    setSelectedIds(new Set());
  };

  const archiveLead = async (lead: Lead) => {
    try {
      const res = await fetch(`/api/leads/${lead.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ archived: 1 }) });
      const data = await res.json();
      setLeads((prev) => prev.map((l) => (l.id === lead.id ? normalizeLead(data.lead) : l)));
      toast("Lead archived", lead.company, "info");
    } catch {}
  };

  const scheduleFollowUp = async () => {
    if (!scheduleLead) return;
    try {
      const res = await fetch(`/api/leads/${scheduleLead.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ followUpAt: scheduleWhen }) });
      const data = await res.json();
      const updated = normalizeLead(data.lead);
      setLeads((prev) => prev.map((l) => (l.id === scheduleLead.id ? updated : l)));
      setSelectedLead(updated);
      toast("Follow-up scheduled", `${scheduleLead.company} — ${scheduleWhen.replace("T", " ")}`, "success");
      setScheduleLead(null);
    } catch {}
  };

  const generateOutreach = async () => {
    if (!selectedLead) { toast("Select a lead first", "Click any card or row", "warn"); return; }
    setGenerating(true);
    setVariants([]);
    try {
      const res = await fetch("/api/outreach", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ lead: selectedLead, product, tone }) });
      const data = await res.json();
      setVariants(data.variants || []);
      toast("Outreach generated", `3 variants • ${tone} tone • OpenRouter (mock)`, "success");
    } catch { toast("Generation failed", "", "warn"); }
    finally { setGenerating(false); }
  };

  const copyVariant = async (idx: number) => {
    const v = variants[idx];
    if (!v) return;
    const text = `Subject: ${v.subject}\n\n${v.body}`;
    try { await navigator.clipboard.writeText(text); } catch {
      const ta = document.createElement("textarea"); ta.value = text; document.body.appendChild(ta); ta.select(); document.execCommand("copy"); ta.remove();
    }
    setCopiedIdx(idx);
    setTimeout(() => setCopiedIdx(null), 1800);
    toast("Copied to clipboard", v.label, "success");
  };

  const exportCSV = () => {
    const rows = searchResults.length ? searchResults : leads;
    const header = "Company,Contact,Role,Email,WhatsApp,Website,Score,Country,Status";
    const lines = rows.map((l) => [l.company, l.contactName, l.role, l.email, l.whatsapp, l.website, l.leadScore, l.country, l.status].map((v) => `"${String(v).replace(/"/g, '""')}"`).join(","));
    const blob = new Blob([[header, ...lines].join("\n")], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = "evcrm-leads.csv"; a.click(); URL.revokeObjectURL(url);
    toast("CSV exported", `${rows.length} rows`, "success");
  };

  const toggleSelect = (id: number) => setSelectedIds((prev) => { const n = new Set(prev); if (n.has(id)) n.delete(id); else n.add(id); return n; });
  const toggleCountry = (c: string) => setCountries((prev) => prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c]);

  const byStatus = useMemo(() => ({
    unvalidated: leads.filter((l) => l.status === "unvalidated" && !l.archived),
    accepted: leads.filter((l) => l.status === "accepted" && !l.archived),
    rejected: leads.filter((l) => l.status === "rejected" && !l.archived),
  }), [leads]);

  const stats = useMemo(() => ({
    total: leads.length,
    hot: leads.filter((l) => l.leadScore >= 80).length,
    accepted: byStatus.accepted.length,
    avgScore: leads.length ? Math.round(leads.reduce((s, l) => s + l.leadScore, 0) / leads.length) : 0,
  }), [leads, byStatus]);

  const filteredCountries = COUNTRIES.filter((c) => c.toLowerCase().includes(countrySearch.toLowerCase()));

  const applyPreset = (p: { bt: string; cs: string[]; r: string }) => { setBusinessType(p.bt); setCountries(p.cs); setRole(p.r); toast("Preset applied", `${p.bt} • ${p.cs.join(", ")}`, "info"); };

  // ---- Nav views: outreach history + lead management (Leads/Pipeline/Outreach/Analytics/Settings) ----
  const [outreachHistory, setOutreachHistory] = useState<any[]>([]);

  const loadOutreachHistory = useCallback(async () => {
    try {
      const res = await fetch("/api/outreach");
      const data = await res.json();
      setOutreachHistory(data.messages || []);
    } catch {}
  }, []);

  const goTo = useCallback((view: string) => {
    setActiveNav(view);
    setMobileNav(false);
    if (view === "Outreach") loadOutreachHistory();
    if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
  }, [loadOutreachHistory]);

  const deleteLead = async (lead: Lead) => {
    try {
      await fetch(`/api/leads/${lead.id}`, { method: "DELETE" });
      setLeads((prev) => prev.filter((l) => l.id !== lead.id));
      if (selectedLead?.id === lead.id) setSelectedLead(null);
      toast("Lead deleted", lead.company, "info");
    } catch { toast("Delete failed", "", "warn"); }
  };

  const restoreLead = async (lead: Lead) => {
    try {
      const res = await fetch(`/api/leads/${lead.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ archived: 0, status: "unvalidated" }) });
      const data = await res.json();
      setLeads((prev) => prev.map((l) => (l.id === lead.id ? normalizeLead(data.lead) : l)));
      toast("Lead restored", `${lead.company} → Unvalidated`, "success");
    } catch {}
  };

  const addLeadManual = async (form: { company: string; contactName: string; email: string; country: string; businessType: string; role: string; leadScore: number }) => {
    try {
      const slug = form.company.toLowerCase().replace(/[^a-z0-9]+/g, "");
      const res = await fetch("/api/leads", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          company: form.company, contactName: form.contactName, role: form.role, email: form.email,
          whatsapp: "+49 170 0000000", website: `https://${slug}.com`, linkedin: `linkedin.com/in/${slug}`,
          twitter: `x.com/${slug}`, facebook: `facebook.com/${slug}`, instagram: `instagram.com/${slug}`,
          country: form.country, businessType: form.businessType, revenue: "€500K ARR", employees: "11–50",
          leadScore: form.leadScore, status: "unvalidated", nextStep: "Email in 2 days",
          insight: "Manually added lead — enrich via AISA search for full intelligence.", source: "manual",
        }),
      });
      const data = await res.json();
      const saved = normalizeLead(data.lead);
      setLeads((prev) => [saved, ...prev]);
      setSelectedLead(saved);
      toast("Lead added", `${saved.company} → Unvalidated`, "success");
    } catch { toast("Could not add lead", "", "warn"); }
  };

  const clearAllLeads = async () => {
    if (!window.confirm("Delete ALL leads? This cannot be undone.")) return;
    try {
      await fetch("/api/leads", { method: "DELETE" });
      setLeads([]); setSearchResults([]); setSelectedLead(null); setSelectedIds(new Set());
      toast("All leads cleared", "Pipeline is empty — reseed to restore demo data", "info");
    } catch { toast("Clear failed", "", "warn"); }
  };

  const reseedLeads = async () => {
    try {
      await fetch("/api/leads", { method: "DELETE" });
      await fetch("/api/seed", { method: "POST" });
      const res = await fetch("/api/leads");
      const data = await res.json();
      const normalized = (data.leads || []).map(normalizeLead);
      setLeads(normalized);
      setSelectedLead(normalized[0] || null);
      toast("Demo data reseeded", `${normalized.length} leads restored`, "success");
    } catch { toast("Reseed failed", "", "warn"); }
  };

  const ctx = {
    leads, byStatus, stats, selectedLead, setSelectedLead, product, setProduct, tone, setTone,
    generating, variants, generateOutreach, copyVariant, copiedIdx, outreachHistory, loadOutreachHistory,
    updateStatus, deleteLead, restoreLead, addLeadManual, clearAllLeads, reseedLeads,
    archiveLead, setScheduleLead, setProfileLead, exportCSV, toast, goTo,
    dragId, setDragId, dragOverCol, setDragOverCol, selectedIds, toggleSelect, bulkMove, bulkReason, setBulkReason,
  };

  return (
    <div className="min-h-screen bg-[#070b14] text-slate-100">
      {/* Skip link for a11y */}
      <a href="#kanban" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-indigo-600 focus:text-white focus:px-4 focus:py-2 focus:rounded-lg">Skip to Kanban</a>

      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-[#070b14]/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1600px] items-center gap-3 px-4 py-3 sm:px-6">
          <button className="rounded-lg p-2 text-slate-300 hover:bg-slate-800 lg:hidden" onClick={() => setMobileNav(!mobileNav)} aria-label="Toggle navigation"><Menu className="h-5 w-5" /></button>
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 shadow-lg shadow-indigo-500/30"><Zap className="h-5 w-5 text-white" /></div>
            <div className="leading-tight">
              <p className="text-[15px] font-bold tracking-tight text-white">Ev<span className="text-indigo-400">CRM</span></p>
              <p className="text-[10px] font-medium uppercase tracking-widest text-slate-500">AI Lead Intelligence</p>
            </div>
          </div>

          <nav className="ml-6 hidden items-center gap-1 lg:flex" aria-label="Primary">
            {[
              { n: "Dashboard", i: LayoutDashboard }, { n: "Leads", i: Users2 }, { n: "Pipeline", i: KanbanSquare },
              { n: "Outreach", i: Wand2 }, { n: "Analytics", i: BarChart3 }, { n: "Settings", i: Settings },
            ].map(({ n, i: Icon }) => (
              <button key={n} onClick={() => goTo(n)} className={`flex items-center gap-1.5 rounded-lg px-3 py-2 text-[13px] font-medium transition ${activeNav === n ? "bg-indigo-500/15 text-indigo-300 ring-1 ring-indigo-500/30" : "text-slate-400 hover:bg-slate-800 hover:text-slate-200"}`}>
                <Icon className="h-4 w-4" />{n}
              </button>
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-2">
            <span className={`hidden items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-bold md:flex ${storeDriver === "d1" ? "border-indigo-500/40 bg-indigo-500/10 text-indigo-300" : "border-slate-700 bg-slate-900 text-slate-400"}`} title="Cloudflare Store & Database">
              <span className={`h-1.5 w-1.5 rounded-full ${storeDriver === "d1" ? "bg-indigo-400 pulse-dot" : "bg-slate-500"}`} />
              {storeDriver === "d1" ? "D1 • KV • R2" : "Postgres (local)"}
            </span>
            <button onClick={() => setShowNotes(true)} className="hidden items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-300 hover:border-indigo-500/50 hover:text-white sm:flex"><Code2 className="h-4 w-4 text-indigo-400" /> API Notes</button>
            <button className="relative rounded-lg border border-slate-700 bg-slate-900 p-2 text-slate-300 hover:text-white" aria-label="Notifications"><Bell className="h-4 w-4" /><span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-emerald-400 pulse-dot" /></button>
            <button onClick={() => setMobileIntel(!mobileIntel)} className="rounded-lg bg-indigo-600 px-3 py-2 text-xs font-bold text-white hover:bg-indigo-500 lg:hidden">Intelligence</button>
            <div className="hidden items-center gap-2 rounded-full border border-slate-700 bg-slate-900 py-1 pl-1 pr-3 sm:flex">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-emerald-400 to-teal-600 text-[11px] font-bold text-white">AR</span>
              <span className="text-xs font-semibold text-slate-200">Alex Rivera</span>
              <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-300">PRO</span>
            </div>
          </div>
        </div>
        {mobileNav && (
          <nav className="border-t border-slate-800 px-4 py-3 lg:hidden" aria-label="Mobile">
            <div className="grid grid-cols-2 gap-2">
              {["Dashboard", "Leads", "Pipeline", "Outreach", "Analytics", "Settings"].map((n) => (
                <button key={n} onClick={() => goTo(n)} className={`rounded-lg px-3 py-2.5 text-left text-sm font-medium ${activeNav === n ? "bg-indigo-500/15 text-indigo-300" : "bg-slate-900 text-slate-300"}`}>{n}</button>
              ))}
            </div>
          </nav>
        )}
      </header>

      <div className="mx-auto max-w-[1600px] px-4 py-5 sm:px-6">
        {/* KPI strip */}
        <section className="mb-5 grid grid-cols-2 gap-3 md:grid-cols-4 xl:grid-cols-5" aria-label="Key metrics">
          {[
            { label: "Total Leads", value: stats.total, sub: "in pipeline", icon: Users, color: "text-indigo-400 bg-indigo-500/10" },
            { label: "Hot Leads (80+)", value: stats.hot, sub: "ready to contact", icon: Target, color: "text-emerald-400 bg-emerald-500/10" },
            { label: "Accepted", value: stats.accepted, sub: "ready to contact", icon: CheckCheck, color: "text-emerald-400 bg-emerald-500/10" },
            { label: "Avg Lead Score", value: stats.avgScore, sub: "across all leads", icon: TrendingUpIcon, color: "text-amber-400 bg-amber-500/10" },
            { label: "AI Credits", value: "1,240", sub: "OpenRouter • AISA", icon: Sparkles, color: "text-violet-400 bg-violet-500/10" },
          ].map((k) => (
            <div key={k.label} className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">{k.label}</p>
                  <p className="mt-1 text-2xl font-extrabold tracking-tight text-white">{k.value}</p>
                  <p className="mt-0.5 text-[11px] text-slate-500">{k.sub}</p>
                </div>
                <span className={`rounded-xl p-2 ${k.color}`}><k.icon className="h-4 w-4" /></span>
              </div>
            </div>
          ))}
        </section>

        {activeNav === "Dashboard" ? (
        <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_380px]">
          {/* LEFT COLUMN */}
          <div className="min-w-0 space-y-5">
            {/* SEARCH ENGINE */}
            <section className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/60" aria-label="Lead search engine">
              <div className="border-b border-slate-800 bg-gradient-to-r from-indigo-600/15 via-transparent to-emerald-500/10 px-5 py-4">
                <div className="flex flex-wrap items-center gap-3">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white"><Search className="h-4 w-4" /></span>
                    <div>
                      <h1 className="text-base font-bold text-white">Lead Search Engine</h1>
                      <p className="text-xs text-slate-400">Powered by <span className="font-semibold text-indigo-300">AISA API</span> • mock mode — replace with live key</p>
                    </div>
                  </div>
                  <div className="ml-auto flex items-center gap-2">
                    <span className="hidden items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-semibold text-emerald-300 sm:flex"><span className="h-1.5 w-1.5 rounded-full bg-emerald-400 pulse-dot" /> AISA connected (mock)</span>
                    <button onClick={exportCSV} className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-300 hover:text-white"><Download className="h-3.5 w-3.5" /> Export CSV</button>
                  </div>
                </div>
              </div>

              <div className="p-5">
                {/* Filters */}
                <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-6">
                  <label className="block">
                    <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-slate-500">Business type</span>
                    <select value={businessType} onChange={(e) => setBusinessType(e.target.value)} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-slate-100 focus:border-indigo-500" aria-label="Business type">
                      {BUSINESS_TYPES.map((b) => <option key={b}>{b}</option>)}
                    </select>
                  </label>

                  <div className="relative" ref={countryRef}>
                    <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-slate-500">Country (multi-select)</span>
                    <button onClick={() => setCountryOpen(!countryOpen)} className="flex w-full items-center justify-between rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-slate-100 hover:border-indigo-500/60" aria-haspopup="listbox" aria-expanded={countryOpen}>
                      <span className="truncate">{countries.length ? `${countries.length} selected: ${countries.slice(0, 2).join(", ")}${countries.length > 2 ? "…" : ""}` : "Select countries"}</span>
                      <ChevronDown className={`h-4 w-4 shrink-0 text-slate-500 transition ${countryOpen ? "rotate-180" : ""}`} />
                    </button>
                    {countryOpen && (
                      <div className="absolute z-30 mt-2 w-full min-w-[260px] rounded-xl border border-slate-700 bg-slate-950 p-2 shadow-2xl shadow-black/60">
                        <div className="relative mb-2">
                          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-slate-500" />
                          <input value={countrySearch} onChange={(e) => setCountrySearch(e.target.value)} placeholder="Search countries…" className="w-full rounded-lg border border-slate-800 bg-slate-900 py-2 pl-8 pr-3 text-sm text-white placeholder:text-slate-500 focus:border-indigo-500" aria-label="Search countries" />
                        </div>
                        <div className="max-h-52 overflow-y-auto" role="listbox" aria-label="Countries">
                          {filteredCountries.map((c) => (
                            <label key={c} className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2 py-2 text-sm text-slate-200 hover:bg-slate-800">
                              <input type="checkbox" checked={countries.includes(c)} onChange={() => toggleCountry(c)} className="h-4 w-4 rounded accent-indigo-500" />
                              <MapPin className="h-3.5 w-3.5 text-slate-500" />{c}
                            </label>
                          ))}
                          {filteredCountries.length === 0 && <p className="px-2 py-3 text-sm text-slate-500">No countries match.</p>}
                        </div>
                        <div className="mt-2 flex gap-2 border-t border-slate-800 pt-2">
                          <button onClick={() => setCountries([...COUNTRIES])} className="flex-1 rounded-lg bg-slate-800 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-700">Select all</button>
                          <button onClick={() => setCountries([])} className="flex-1 rounded-lg bg-slate-800 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-700">Clear</button>
                        </div>
                      </div>
                    )}
                  </div>

                  <label className="block">
                    <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-slate-500">Lead role</span>
                    <select value={role} onChange={(e) => setRole(e.target.value)} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-slate-100 focus:border-indigo-500" aria-label="Lead role">
                      <option>Any role</option>{ROLES.map((r) => <option key={r}>{r}</option>)}
                    </select>
                  </label>

                  <label className="block">
                    <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-slate-500">Revenue filter</span>
                    <select value={revenue} onChange={(e) => setRevenue(e.target.value)} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-slate-100 focus:border-indigo-500" aria-label="Revenue filter">
                      {REVENUE_OPTIONS.map((r) => <option key={r}>{r}</option>)}
                    </select>
                  </label>

                  <label className="block">
                    <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-slate-500">Employees</span>
                    <select value={employees} onChange={(e) => setEmployees(e.target.value)} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-slate-100 focus:border-indigo-500" aria-label="Employee filter">
                      {EMPLOYEE_OPTIONS.map((r) => <option key={r}>{r}</option>)}
                    </select>
                  </label>

                  <label className="block">
                    <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-slate-500">Keyword</span>
                    <div className="relative">
                      <Search className="absolute left-3 top-3 h-4 w-4 text-slate-500" />
                      <input value={keyword} onChange={(e) => setKeyword(e.target.value)} onKeyDown={(e) => e.key === "Enter" && runSearch()} placeholder="e.g. AI, Shopify…" className="w-full rounded-xl border border-slate-700 bg-slate-950 py-2.5 pl-9 pr-3 text-sm text-white placeholder:text-slate-500 focus:border-indigo-500" aria-label="Keyword" />
                    </div>
                  </label>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <button onClick={runSearch} disabled={searching} className="flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-indigo-600/25 transition hover:bg-indigo-500 disabled:opacity-60" aria-label="Search leads">
                    {searching ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
                    {searching ? "Searching AISA…" : "Search Leads"}
                  </button>
                  <button onClick={() => { setBusinessType("SaaS"); setCountries([]); setRole("Any role"); setRevenue("Any revenue"); setEmployees("Any size"); setKeyword(""); setSearchResults([]); setSearchMeta(""); }} className="rounded-xl border border-slate-700 bg-slate-950 px-4 py-2.5 text-sm font-semibold text-slate-300 hover:text-white">Clear filters</button>
                  <span className="hidden text-xs text-slate-500 md:inline">Press Enter in keyword to search • Results persist to Kanban on “Add”</span>
                  <div className="ml-auto flex flex-wrap gap-1.5">
                    {[
                      { label: "Hot SaaS in DACH", bt: "SaaS", cs: ["Germany", "France", "Switzerland"], r: "Founder" },
                      { label: "E-commerce UK", bt: "E-commerce", cs: ["United Kingdom"], r: "Any role" },
                      { label: "Healthcare EU", bt: "Healthcare", cs: ["Germany", "Sweden", "Switzerland"], r: "Decision-Maker" },
                      { label: "FinTech UAE+UK", bt: "FinTech", cs: ["UAE", "United Kingdom"], r: "CTO" },
                    ].map((p) => (
                      <button key={p.label} onClick={() => applyPreset(p)} className="rounded-full border border-slate-700 bg-slate-950 px-3 py-1.5 text-[11px] font-semibold text-slate-300 hover:border-indigo-500/50 hover:text-indigo-300">{p.label}</button>
                    ))}
                  </div>
                </div>

                {/* Results */}
                <div className="mt-5">
                  <div className="mb-3 flex flex-wrap items-center gap-2">
                    <h2 className="text-sm font-bold text-white">Results</h2>
                    {searchMeta && <span className="rounded-full bg-slate-800 px-2.5 py-1 text-[11px] font-medium text-slate-400">{searchMeta}</span>}
                    {searchResults.length > 0 && (
                      <button onClick={addAllToKanban} className="ml-auto flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-500"><Plus className="h-3.5 w-3.5" /> Add all to Kanban ({searchResults.length})</button>
                    )}
                  </div>

                  {searching ? (
                    <div className="space-y-2" aria-label="Loading results">
                      {[1, 2, 3, 4].map((i) => <div key={i} className="skeleton h-14 rounded-xl" />)}
                      <p className="flex items-center gap-2 pt-1 text-xs text-slate-400"><Sparkles className="h-3.5 w-3.5 text-indigo-400" /> Querying AISA lead graph… scoring & enriching…</p>
                    </div>
                  ) : searchResults.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-slate-700 bg-slate-950/50 px-5 py-8 text-center">
                      <Filter className="mx-auto h-8 w-8 text-slate-600" />
                      <p className="mt-2 text-sm font-semibold text-slate-300">No search yet</p>
                      <p className="mt-1 text-xs text-slate-500">Set filters above and hit <span className="font-semibold text-indigo-300">Search Leads</span> — mock AISA returns company, socials, WhatsApp, email & Lead Score.</p>
                    </div>
                  ) : (
                    <div className="overflow-x-auto rounded-xl border border-slate-800">
                      <table className="w-full min-w-[980px] text-left text-sm">
                        <thead>
                          <tr className="border-b border-slate-800 bg-slate-950/70 text-[11px] uppercase tracking-wider text-slate-500">
                            <th className="px-4 py-3 font-bold">Company</th>
                            <th className="px-4 py-3 font-bold">Role / Contact</th>
                            <th className="px-4 py-3 font-bold">Email</th>
                            <th className="px-4 py-3 font-bold">WhatsApp</th>
                            <th className="px-4 py-3 font-bold">Lead Score</th>
                            <th className="px-4 py-3 font-bold">Country</th>
                            <th className="px-4 py-3 text-right font-bold">Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {searchResults.map((l) => {
                            const sc = scoreColor(l.leadScore);
                            return (
                              <tr key={l.email + l.company} className="border-b border-slate-800/60 transition hover:bg-indigo-500/5">
                                <td className="px-4 py-3">
                                  <div className="flex items-center gap-3">
                                    <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-xs font-bold text-white ${avatarColor(l.company)}`}>{initials(l.company)}</span>
                                    <div className="min-w-0">
                                      <p className="truncate font-bold text-white">{l.company}</p>
                                      <div className="mt-0.5 flex items-center gap-1.5 text-slate-500">
                                        <a href={l.website} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-[11px] hover:text-indigo-300"><Globe className="h-3 w-3" />{l.website.replace("https://", "")}<ExternalLink className="h-2.5 w-2.5" /></a>
                                        <span className="flex gap-1 text-slate-500"><Linkedin className="h-3 w-3" /><Twitter className="h-3 w-3" /><Instagram className="h-3 w-3" /><Facebook className="h-3 w-3" /></span>
                                      </div>
                                    </div>
                                  </div>
                                </td>
                                <td className="px-4 py-3"><p className="font-semibold text-slate-100">{l.contactName}</p><p className="text-xs text-slate-500">{l.role} • {l.businessType}</p></td>
                                <td className="px-4 py-3"><a href={`mailto:${l.email}`} className="text-xs text-indigo-300 hover:underline">{l.email}</a></td>
                                <td className="px-4 py-3"><span className="flex items-center gap-1.5 text-xs text-slate-300"><MessageCircle className="h-3.5 w-3.5 text-emerald-400" />{l.whatsapp}</span></td>
                                <td className="px-4 py-3"><span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-bold ${sc.bg}`}><span className={`h-1.5 w-1.5 rounded-full ${sc.dot}`} />{l.leadScore} • {sc.label}</span></td>
                                <td className="px-4 py-3 text-xs text-slate-300">{l.country}</td>
                                <td className="px-4 py-3">
                                  <div className="flex justify-end gap-1.5">
                                    <button onClick={() => addToKanban(l)} className="flex items-center gap-1 rounded-lg bg-indigo-600 px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-indigo-500" aria-label={`Add ${l.company} to Kanban`}><Plus className="h-3 w-3" /> Add to Kanban</button>
                                    <button onClick={() => { setProfileLead(l); setSelectedLead(l); }} className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-[11px] font-semibold text-slate-300 hover:text-white" aria-label={`View ${l.company} profile`}><Eye className="h-3.5 w-3.5" /></button>
                                    <button onClick={() => { setSearchResults((p) => p.filter((x) => x.email !== l.email)); toast("Lead rejected", l.company, "warn"); }} className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-2.5 py-1.5 text-[11px] font-semibold text-rose-300 hover:bg-rose-500/20" aria-label={`Reject ${l.company}`}><X className="h-3.5 w-3.5" /></button>
                                  </div>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            </section>

            {/* KANBAN */}
            <section id="kanban" className="rounded-2xl border border-slate-800 bg-slate-900/60" aria-label="Kanban board">
              <div className="flex flex-wrap items-center gap-3 border-b border-slate-800 px-5 py-4">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600 text-white"><KanbanSquare className="h-4 w-4" /></span>
                  <div>
                    <h2 className="text-base font-bold text-white">Pipeline Kanban</h2>
                    <p className="text-xs text-slate-400">Drag cards between columns • Bulk-select to move fast</p>
                  </div>
                </div>
                {selectedIds.size > 0 && (
                  <div className="ml-auto flex flex-wrap items-center gap-2 rounded-xl border border-indigo-500/30 bg-indigo-500/10 px-3 py-2">
                    <span className="text-xs font-bold text-indigo-200">{selectedIds.size} selected</span>
                    <button onClick={() => bulkMove("accepted")} className="rounded-lg bg-emerald-600 px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-emerald-500">Accept selected</button>
                    <select value={bulkReason} onChange={(e) => setBulkReason(e.target.value)} className="rounded-lg border border-slate-700 bg-slate-950 px-2 py-1.5 text-[11px] text-white" aria-label="Bulk reject reason">{REJECT_REASONS.map((r) => <option key={r}>{r}</option>)}</select>
                    <button onClick={() => bulkMove("rejected")} className="rounded-lg bg-rose-600 px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-rose-500">Reject selected</button>
                    <button onClick={() => setSelectedIds(new Set())} className="rounded-lg border border-slate-600 px-2.5 py-1.5 text-[11px] font-semibold text-slate-300">Clear</button>
                  </div>
                )}
                <button onClick={() => { setBusinessType("SaaS"); runSearch(); }} className="ml-auto flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs font-semibold text-slate-300 hover:text-white" style={{ marginLeft: selectedIds.size ? 0 : "auto" }}><RefreshCw className="h-3.5 w-3.5" /> Refresh leads</button>
              </div>

              {loadingLeads ? (
                <div className="grid gap-4 p-5 md:grid-cols-3">{[1, 2, 3].map((i) => <div key={i} className="skeleton h-64 rounded-xl" />)}</div>
              ) : (
                <div className="grid gap-4 p-4 md:grid-cols-3">
                  {(Object.keys(STATUS_META) as Status[]).map((status) => {
                    const meta = STATUS_META[status];
                    const colLeads = byStatus[status];
                    return (
                      <div
                        key={status}
                        onDragOver={(e) => { e.preventDefault(); setDragOverCol(status); }}
                        onDragLeave={() => setDragOverCol(null)}
                        onDrop={(e) => { e.preventDefault(); setDragOverCol(null); if (dragId) { const lead = leads.find((l) => l.id === dragId); if (lead && lead.status !== status) updateStatus(lead, status); setDragId(null); } }}
                        className={`flex min-h-[420px] flex-col rounded-2xl border bg-slate-950/60 transition ${dragOverCol === status ? "border-indigo-400 bg-indigo-500/10 shadow-[0_0_0_1px_rgba(99,102,241,.5)]" : meta.border}`}
                        aria-label={`${meta.label} column`}
                      >
                        <div className="border-b border-slate-800 px-4 py-3">
                          <div className="flex items-center gap-2">
                            <span className={`h-2.5 w-2.5 rounded-full ${meta.dot}`} />
                            <h3 className={`text-sm font-extrabold ${meta.header}`}>{meta.label}</h3>
                            <span className="rounded-full bg-slate-800 px-2 py-0.5 text-[11px] font-bold text-slate-300">{colLeads.length}</span>
                            <span className="ml-auto text-[11px] text-slate-500">{meta.sub}</span>
                          </div>
                          {status === "unvalidated" && (
                            <div className="mt-2.5 flex gap-1.5">
                              <button onClick={() => setSelectedIds(new Set(colLeads.map((l) => l.id)))} className="rounded-lg bg-slate-800 px-2 py-1 text-[11px] font-semibold text-slate-300 hover:bg-slate-700">Select all</button>
                              <button onClick={() => setSelectedIds(new Set())} className="rounded-lg bg-slate-800 px-2 py-1 text-[11px] font-semibold text-slate-300 hover:bg-slate-700">Clear</button>
                              <span className="ml-auto text-[11px] text-slate-500">Bulk tools</span>
                            </div>
                          )}
                          {status === "accepted" && (
                            <button onClick={() => { const first = colLeads[0]; if (first) setScheduleLead(first); else toast("No accepted leads", "Move a lead to Accepted first", "warn"); }} className="mt-2.5 flex w-full items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-2 text-xs font-bold text-white hover:bg-emerald-500"><Calendar className="h-3.5 w-3.5" /> Schedule Follow-Up</button>
                          )}
                          {status === "rejected" && (
                            <div className="mt-2.5 flex gap-1.5">
                              <button onClick={() => { colLeads.forEach(archiveLead); toast("All rejected archived", `${colLeads.length} leads`, "info"); }} className="flex flex-1 items-center justify-center gap-1 rounded-lg bg-slate-800 px-2 py-1.5 text-[11px] font-bold text-slate-200 hover:bg-slate-700"><Archive className="h-3 w-3" /> Archive all</button>
                              <select value={bulkReason} onChange={(e) => setBulkReason(e.target.value)} className="rounded-lg border border-slate-700 bg-slate-900 px-2 py-1.5 text-[11px] text-white" aria-label="Reject reason">{REJECT_REASONS.map((r) => <option key={r}>{r}</option>)}</select>
                            </div>
                          )}
                        </div>

                        <div className="flex-1 space-y-3 overflow-y-auto p-3" style={{ maxHeight: 560 }}>
                          {colLeads.length === 0 && (
                            <div className="rounded-xl border border-dashed border-slate-800 px-4 py-8 text-center">
                              <p className="text-xs font-semibold text-slate-500">Drop leads here</p>
                              <p className="mt-1 text-[11px] text-slate-600">or use card actions</p>
                            </div>
                          )}
                          {colLeads.map((lead) => {
                            const sc = scoreColor(lead.leadScore);
                            const isSel = selectedIds.has(lead.id);
                            const isActive = selectedLead?.id === lead.id;
                            return (
                              <article
                                key={lead.id}
                                draggable
                                onDragStart={() => setDragId(lead.id)}
                                onDragEnd={() => { setDragId(null); setDragOverCol(null); }}
                                onClick={() => setSelectedLead(lead)}
                                className={`lead-card cursor-pointer rounded-xl border bg-slate-900 p-3.5 ${dragId === lead.id ? "dragging" : ""} ${isActive ? "border-indigo-400 shadow-[0_0_0_1px_rgba(99,102,241,.6)]" : "border-slate-800"}`}
                                tabIndex={0}
                                onKeyDown={(e) => { if (e.key === "Enter") setSelectedLead(lead); }}
                                aria-label={`${lead.company}, ${lead.contactName}, score ${lead.leadScore}`}
                              >
                                <div className="flex items-start gap-2.5">
                                  <input type="checkbox" checked={isSel} onChange={(e) => { e.stopPropagation(); toggleSelect(lead.id); }} onClick={(e) => e.stopPropagation()} className="mt-1 h-4 w-4 shrink-0 rounded accent-indigo-500" aria-label={`Select ${lead.company}`} />
                                  <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-xs font-bold text-white ${avatarColor(lead.company)}`}>{initials(lead.company)}</span>
                                  <div className="min-w-0 flex-1">
                                    <div className="flex items-center gap-2">
                                      <p className="truncate text-sm font-bold text-white">{lead.company}</p>
                                      <span className={`ml-auto shrink-0 rounded-full border px-1.5 py-0.5 text-[10px] font-bold ${sc.bg}`}>{lead.leadScore}</span>
                                    </div>
                                    <p className="truncate text-xs text-slate-400">{lead.contactName} • {lead.role}</p>
                                    <p className="mt-1 truncate text-[11px] text-slate-500">{lead.businessType} | {lead.revenue} | {lead.country}</p>
                                  </div>
                                </div>

                                <div className="mt-2.5 flex items-center gap-1.5">
                                  <span className="flex items-center gap-1 rounded-full bg-indigo-500/10 px-2 py-1 text-[10px] font-bold text-indigo-300"><Sparkles className="h-3 w-3" /> AI: {lead.nextStep}</span>
                                  {lead.followUpAt && <span className="flex items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-1 text-[10px] font-bold text-emerald-300"><Clock className="h-3 w-3" /> {lead.followUpAt.replace("T", " ").slice(0, 16)}</span>}
                                </div>

                                {lead.insight && <p className="mt-2 line-clamp-2 text-[11px] leading-relaxed text-slate-500">{lead.insight}</p>}

                                {status === "rejected" && (
                                  <div className="mt-2.5" onClick={(e) => e.stopPropagation()}>
                                    <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Reason</label>
                                    <select value={lead.reason || "No budget"} onChange={(e) => updateStatus(lead, "rejected", e.target.value)} className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-2 py-1.5 text-xs text-white" aria-label={`Reject reason for ${lead.company}`}>
                                      {REJECT_REASONS.map((r) => <option key={r}>{r}</option>)}
                                    </select>
                                  </div>
                                )}

                                <div className="mt-3 flex gap-1.5" onClick={(e) => e.stopPropagation()}>
                                  <button onClick={() => setProfileLead(lead)} className="flex flex-1 items-center justify-center gap-1 rounded-lg border border-slate-700 bg-slate-950 px-2 py-1.5 text-[11px] font-semibold text-slate-300 hover:text-white"><Eye className="h-3 w-3" /> View</button>
                                  {status !== "accepted" && <button onClick={() => updateStatus(lead, "accepted")} className="flex flex-1 items-center justify-center gap-1 rounded-lg bg-emerald-600 px-2 py-1.5 text-[11px] font-bold text-white hover:bg-emerald-500"><Check className="h-3 w-3" /> Accept</button>}
                                  {status !== "rejected" && <button onClick={() => updateStatus(lead, "rejected", "No budget")} className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-2 py-1.5 text-[11px] font-semibold text-rose-300 hover:bg-rose-500/20"><X className="h-3 w-3" /></button>}
                                  {status === "accepted" && <button onClick={() => setScheduleLead(lead)} className="rounded-lg bg-indigo-600 px-2 py-1.5 text-[11px] font-bold text-white hover:bg-indigo-500" aria-label="Schedule follow-up"><Calendar className="h-3 w-3" /></button>}
                                  {status === "rejected" && <button onClick={() => archiveLead(lead)} className="rounded-lg bg-slate-800 px-2 py-1.5 text-[11px] font-semibold text-slate-300 hover:bg-slate-700" aria-label="Archive lead"><Archive className="h-3 w-3" /></button>}
                                </div>
                              </article>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </div>

          {/* RIGHT: INTELLIGENCE PANEL */}
          <aside className={`${mobileIntel ? "block" : "hidden"} xl:block`} aria-label="Lead intelligence panel">
            <div className="space-y-4 xl:sticky xl:top-[76px]">
              {/* Selected lead */}
              <section className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
                <div className="mb-3 flex items-center justify-between">
                  <h2 className="flex items-center gap-2 text-sm font-bold text-white"><Sparkles className="h-4 w-4 text-indigo-400" /> Lead Intelligence</h2>
                  <span className="rounded-full bg-indigo-500/10 px-2 py-1 text-[10px] font-bold text-indigo-300">AISA • LIVE</span>
                </div>
                {selectedLead ? (
                  <>
                    <div className="flex items-center gap-3">
                      <span className={`flex h-12 w-12 items-center justify-center rounded-xl text-sm font-bold text-white ${avatarColor(selectedLead.company)}`}>{initials(selectedLead.company)}</span>
                      <div className="min-w-0">
                        <p className="truncate text-base font-bold text-white">{selectedLead.company}</p>
                        <p className="truncate text-xs text-slate-400">{selectedLead.contactName} • {selectedLead.role}</p>
                        <p className="mt-0.5 flex items-center gap-1 text-[11px] text-slate-500"><MapPin className="h-3 w-3" />{selectedLead.country} • {selectedLead.businessType}</p>
                      </div>
                      <span className={`ml-auto rounded-xl border px-2.5 py-1.5 text-center ${scoreColor(selectedLead.leadScore).bg}`}>
                        <span className="block text-lg font-extrabold leading-none">{selectedLead.leadScore}</span>
                        <span className="text-[9px] font-bold uppercase">Score</span>
                      </span>
                    </div>

                    <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                      {[
                        { icon: DollarSign, label: "Revenue", value: selectedLead.revenue },
                        { icon: Users, label: "Employees", value: selectedLead.employees },
                        { icon: Building2, label: "Sector", value: selectedLead.businessType },
                      ].map((s) => (
                        <div key={s.label} className="rounded-xl border border-slate-800 bg-slate-950/60 px-2 py-2.5">
                          <s.icon className="mx-auto h-3.5 w-3.5 text-indigo-400" />
                          <p className="mt-1 truncate text-[11px] font-bold text-white">{s.value}</p>
                          <p className="text-[9px] uppercase tracking-wider text-slate-500">{s.label}</p>
                        </div>
                      ))}
                    </div>

                    <div className="mt-3 flex flex-wrap gap-1.5">
                      <a href={`mailto:${selectedLead.email}`} className="flex items-center gap-1 rounded-lg bg-indigo-600 px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-indigo-500"><Mail className="h-3 w-3" /> Email</a>
                      <a href={`https://wa.me/${selectedLead.whatsapp.replace(/[^0-9]/g, "")}`} target="_blank" rel="noreferrer" className="flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-emerald-500"><MessageCircle className="h-3 w-3" /> WhatsApp</a>
                      <a href={selectedLead.website} target="_blank" rel="noreferrer" className="flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-[11px] font-semibold text-slate-300 hover:text-white"><Globe className="h-3 w-3" /> Website</a>
                      <button onClick={() => setProfileLead(selectedLead)} className="flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-[11px] font-semibold text-slate-300 hover:text-white"><Eye className="h-3 w-3" /> Profile</button>
                    </div>

                    <div className="mt-4">
                      <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-500">Auto-generated insights</p>
                      <div className="space-y-2">
                        <div className="rounded-xl border border-indigo-500/20 bg-indigo-500/5 p-3">
                          <p className="text-xs leading-relaxed text-slate-200">{selectedLead.insight || "Strong fit based on firmographics + intent signals."}</p>
                        </div>
                        <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3">
                          <p className="flex items-start gap-2 text-xs leading-relaxed text-slate-400"><Target className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" /> {selectedLead.contactName.split(" ")[0]} is a {selectedLead.role} — decision authority likely. Best window: weekday mornings (CET).</p>
                        </div>
                        <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3">
                          <p className="flex items-start gap-2 text-xs leading-relaxed text-slate-400"><Clock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400" /> Suggested next step: <span className="font-semibold text-slate-200">{selectedLead.nextStep}</span> — based on 14 similar closed-won leads.</p>
                        </div>
                      </div>
                      <p className="mt-2 text-[10px] text-slate-600">Source: AISA enrichment • Connect real API at <code className="rounded bg-slate-800 px-1 text-slate-400">/api/leads/search</code></p>
                    </div>

                    <div className="mt-4">
                      <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-500">Social presence</p>
                      <div className="grid grid-cols-2 gap-1.5 text-[11px]">
                        {[
                          { icon: Linkedin, label: "LinkedIn", val: selectedLead.linkedin || "—" },
                          { icon: Twitter, label: "X / Twitter", val: selectedLead.twitter || "—" },
                          { icon: Instagram, label: "Instagram", val: selectedLead.instagram || "—" },
                          { icon: Facebook, label: "Facebook", val: selectedLead.facebook || "—" },
                        ].map((s) => (
                          <div key={s.label} className="flex items-center gap-2 rounded-lg border border-slate-800 bg-slate-950/60 px-2.5 py-2">
                            <s.icon className="h-3.5 w-3.5 shrink-0 text-indigo-400" />
                            <div className="min-w-0"><p className="font-semibold text-slate-300">{s.label}</p><p className="truncate text-slate-500">{s.val}</p></div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </>
                ) : (
                  <p className="py-6 text-center text-sm text-slate-500">Select a lead card or table row to see intelligence.</p>
                )}
              </section>

              {/* Outreach generator */}
              <section className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5" aria-label="Outreach generator">
                <div className="mb-3 flex items-center justify-between">
                  <h2 className="flex items-center gap-2 text-sm font-bold text-white"><Wand2 className="h-4 w-4 text-emerald-400" /> Outreach Generator</h2>
                  <span className="rounded-full bg-emerald-500/10 px-2 py-1 text-[10px] font-bold text-emerald-300">OpenRouter</span>
                </div>
                <label className="block">
                  <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-slate-500">Your product</span>
                  <input value={product} onChange={(e) => setProduct(e.target.value)} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-indigo-500" placeholder="e.g. EvCRM…" aria-label="Your product" />
                </label>
                <div className="mt-3">
                  <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-slate-500">Tone</span>
                  <div className="grid grid-cols-3 gap-1.5" role="radiogroup" aria-label="Tone">
                    {(["Friendly", "Direct", "Urgency"] as const).map((t) => (
                      <button key={t} role="radio" aria-checked={tone === t} onClick={() => setTone(t)} className={`rounded-xl border px-2 py-2 text-xs font-bold transition ${tone === t ? "border-indigo-500 bg-indigo-500/15 text-indigo-200" : "border-slate-700 bg-slate-950 text-slate-400 hover:text-white"}`}>{t}</button>
                    ))}
                  </div>
                </div>
                <button onClick={generateOutreach} disabled={generating} className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2.5 text-sm font-bold text-white shadow-lg shadow-indigo-600/20 hover:from-indigo-500 hover:to-violet-500 disabled:opacity-60">
                  {generating ? <><RefreshCw className="h-4 w-4 animate-spin" /> Loading message…</> : <><Send className="h-4 w-4" /> Generate 3 variants</>}
                </button>
                <p className="mt-2 text-center text-[10px] text-slate-600">Prompt: “Generate a cold email for {selectedLead?.contactName || "[Lead]"} at {selectedLead?.company || "[Company]"} selling {product || "[Product]"}”</p>

                {generating && <div className="mt-3 space-y-2"><div className="skeleton h-28 rounded-xl" /><div className="skeleton h-28 rounded-xl" /><div className="skeleton h-28 rounded-xl" /></div>}

                {variants.length > 0 && (
                  <div className="mt-3 space-y-2.5">
                    {variants.map((v, idx) => (
                      <div key={idx} className="fade-up rounded-xl border border-slate-800 bg-slate-950/70 p-3.5" style={{ animationDelay: `${idx * 80}ms` }}>
                        <div className="flex items-center gap-2">
                          <span className="rounded-full bg-indigo-500/15 px-2 py-0.5 text-[10px] font-bold text-indigo-300">{v.label}</span>
                          <span className="ml-auto text-[11px] font-bold text-emerald-400">{v.score}% predicted</span>
                        </div>
                        <p className="mt-2 text-xs font-bold text-white">Subject: {v.subject}</p>
                        <p className="mt-1.5 whitespace-pre-wrap text-xs leading-relaxed text-slate-400">{v.body}</p>
                        <div className="mt-2.5 flex gap-1.5">
                          <button onClick={() => copyVariant(idx)} className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-slate-800 px-2.5 py-2 text-[11px] font-bold text-slate-100 hover:bg-slate-700">
                            {copiedIdx === idx ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                            {copiedIdx === idx ? "Copied!" : "Copy to Clipboard"}
                          </button>
                          <button onClick={() => toast("Added to sequence", `${v.label} → ${selectedLead?.company}`, "success")} className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-2.5 py-2 text-[11px] font-bold text-white hover:bg-emerald-500"><ArrowRight className="h-3.5 w-3.5" /> Use in sequence</button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              {/* API annotations */}
              <section className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5" aria-label="API annotations">
                <h2 className="flex items-center gap-2 text-sm font-bold text-white"><Code2 className="h-4 w-4 text-indigo-400" /> API Annotations</h2>
                <p className="mt-1 text-[11px] text-slate-500">Prototype labels — where to connect real data.</p>
                <div className="mt-3 space-y-2 text-[11px]">
                  {[
                    { m: "POST", p: "/api/leads/search", d: "Connect to AISA here for real data" },
                    { m: "POST", p: "/api/outreach", d: "Connect to OpenRouter here" },
                    { m: "PATCH", p: "/api/leads/[id]", d: "Kanban status + follow-up" },
                    { m: "GET", p: "/api/leads", d: "Pipeline persistence (Postgres)" },
                  ].map((a) => (
                    <div key={a.p} className="flex items-center gap-2 rounded-lg border border-slate-800 bg-slate-950/60 px-2.5 py-2">
                      <span className={`rounded px-1.5 py-0.5 text-[10px] font-extrabold ${a.m === "GET" ? "bg-emerald-500/15 text-emerald-300" : a.m === "POST" ? "bg-indigo-500/15 text-indigo-300" : "bg-amber-500/15 text-amber-300"}`}>{a.m}</span>
                      <code className="truncate font-mono text-slate-200">{a.p}</code>
                      <span className="ml-auto hidden text-right text-slate-500 sm:block">{a.d}</span>
                    </div>
                  ))}
                </div>
                <button onClick={() => setShowNotes(true)} className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-xs font-bold text-slate-200 hover:border-indigo-500/50 hover:text-white"><FileText className="h-4 w-4 text-indigo-400" /> Open prototype doc (wireframe + API notes)</button>
              </section>
            </div>
          </aside>
        </div>
        ) : activeNav === "Leads" ? (
          <LeadsView ctx={ctx} />
        ) : activeNav === "Pipeline" ? (
          <PipelineView ctx={ctx} />
        ) : activeNav === "Outreach" ? (
          <OutreachView ctx={ctx} />
        ) : activeNav === "Analytics" ? (
          <AnalyticsView ctx={ctx} />
        ) : activeNav === "Settings" ? (
          <SettingsView ctx={ctx} />
        ) : null}

        <footer className="mt-6 flex flex-wrap items-center gap-2 border-t border-slate-800/60 pt-4 text-[11px] text-slate-600">
          <span>EvCRM prototype • Dark mode #6366F1 / #10B981 • WCAG AA • Mobile-first</span>
          <span className="ml-auto">Inspired by HubSpot & Apollo.io — innovated with AI-driven outreach.</span>
        </footer>
      </div>

      {/* Profile modal */}
      {profileLead && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-0 backdrop-blur-sm sm:items-center sm:p-6" role="dialog" aria-modal="true" aria-label="Lead profile" onClick={() => setProfileLead(null)}>
          <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-t-3xl border border-slate-700 bg-slate-900 p-6 sm:rounded-3xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start gap-4">
              <span className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-base font-bold text-white ${avatarColor(profileLead.company)}`}>{initials(profileLead.company)}</span>
              <div className="min-w-0 flex-1">
                <h3 className="text-xl font-extrabold text-white">{profileLead.company}</h3>
                <p className="text-sm text-slate-400">{profileLead.contactName} • {profileLead.role}</p>
                <p className="mt-1 flex flex-wrap gap-2 text-xs text-slate-500"><span className="flex items-center gap-1"><MapPin className="h-3 w-3" />{profileLead.country}</span><span>{profileLead.businessType}</span><span>{profileLead.revenue}</span><span>{profileLead.employees} employees</span></p>
              </div>
              <button onClick={() => setProfileLead(null)} className="rounded-lg border border-slate-700 p-2 text-slate-400 hover:text-white" aria-label="Close profile"><X className="h-4 w-4" /></button>
            </div>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {[
                { label: "Email", value: profileLead.email, icon: Mail },
                { label: "WhatsApp", value: profileLead.whatsapp, icon: Phone },
                { label: "Website", value: profileLead.website, icon: Globe },
                { label: "Lead Score", value: `${profileLead.leadScore} (${scoreColor(profileLead.leadScore).label})`, icon: Target },
                { label: "LinkedIn", value: profileLead.linkedin, icon: Linkedin },
                { label: "X / Twitter", value: profileLead.twitter, icon: Twitter },
                { label: "Instagram", value: profileLead.instagram, icon: Instagram },
                { label: "Facebook", value: profileLead.facebook, icon: Facebook },
              ].map((f) => (
                <div key={f.label} className="rounded-xl border border-slate-800 bg-slate-950/60 p-3">
                  <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-500"><f.icon className="h-3 w-3" />{f.label}</p>
                  <p className="mt-1 truncate text-sm font-semibold text-slate-100">{f.value || "—"}</p>
                </div>
              ))}
            </div>
            <div className="mt-4 rounded-xl border border-indigo-500/20 bg-indigo-500/5 p-4">
              <p className="flex items-center gap-2 text-xs font-bold text-indigo-300"><Sparkles className="h-3.5 w-3.5" /> AI Insight</p>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-200">{profileLead.insight}</p>
              <p className="mt-2 text-xs text-slate-400">Suggested next step: <span className="font-bold text-white">{profileLead.nextStep}</span></p>
            </div>
            <div className="mt-5 flex flex-wrap gap-2">
              <button onClick={() => { addToKanban(profileLead); setProfileLead(null); }} className="flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-indigo-500"><Plus className="h-4 w-4" /> Add to Kanban</button>
              <button onClick={() => { setSelectedLead(profileLead); setProfileLead(null); setMobileIntel(true); }} className="rounded-xl border border-slate-700 bg-slate-950 px-4 py-2.5 text-sm font-semibold text-slate-200 hover:text-white">Open in Intelligence</button>
              <button onClick={() => setProfileLead(null)} className="rounded-xl border border-slate-700 bg-slate-950 px-4 py-2.5 text-sm font-semibold text-slate-400 hover:text-white">Close</button>
            </div>
          </div>
        </div>
      )}

      {/* Schedule modal */}
      {scheduleLead && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-0 backdrop-blur-sm sm:items-center sm:p-6" role="dialog" aria-modal="true" aria-label="Schedule follow-up" onClick={() => setScheduleLead(null)}>
          <div className="w-full max-w-md rounded-t-3xl border border-slate-700 bg-slate-900 p-6 sm:rounded-3xl" onClick={(e) => e.stopPropagation()}>
            <h3 className="flex items-center gap-2 text-base font-bold text-white"><Calendar className="h-5 w-5 text-emerald-400" /> Schedule Follow-Up</h3>
            <p className="mt-1 text-sm text-slate-400">{scheduleLead.company} • {scheduleLead.contactName}</p>
            <label className="mt-4 block">
              <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-slate-500">Date & time</span>
              <input type="datetime-local" value={scheduleWhen} onChange={(e) => setScheduleWhen(e.target.value)} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white focus:border-indigo-500" aria-label="Follow-up date and time" />
            </label>
            <label className="mt-3 block">
              <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-slate-500">Channel</span>
              <select className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white" aria-label="Channel"><option>Email</option><option>WhatsApp</option><option>LinkedIn DM</option><option>Phone call</option></select>
            </label>
            <div className="mt-5 flex gap-2">
              <button onClick={scheduleFollowUp} className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-emerald-500"><Check className="h-4 w-4" /> Confirm</button>
              <button onClick={() => setScheduleLead(null)} className="rounded-xl border border-slate-700 bg-slate-950 px-4 py-2.5 text-sm font-semibold text-slate-300 hover:text-white">Cancel</button>
            </div>
          </div>
        </div>
      )}

      {/* Prototype notes modal */}
      {showNotes && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-0 backdrop-blur-sm sm:items-center sm:p-6" role="dialog" aria-modal="true" aria-label="Prototype documentation" onClick={() => setShowNotes(false)}>
          <div className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-t-3xl border border-slate-700 bg-slate-900 p-6 sm:rounded-3xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="text-lg font-extrabold text-white">Prototype Doc — Wireframe & API Integration</h3>
                <p className="text-xs text-slate-400">Secondary deliverable (Markdown) • Also saved as <code className="rounded bg-slate-800 px-1">CRM_PROTOTYPE.md</code></p>
              </div>
              <button onClick={() => setShowNotes(false)} className="rounded-lg border border-slate-700 p-2 text-slate-400 hover:text-white" aria-label="Close documentation"><X className="h-4 w-4" /></button>
            </div>
            <div className="prose prose-invert mt-4 max-w-none text-sm leading-relaxed text-slate-300">
              <h4 className="text-white">1. Wireframe (complex sections)</h4>
              <pre className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-950 p-4 text-[11px] leading-relaxed text-slate-400">{`┌──────────────────────────────────────────────────────────────┐
│ Header: Logo | Nav | API Notes | Bell | Avatar              │
├──────────────────────────────────────────────────────────────┤
│ KPI strip: Total | Hot | Accepted | Avg Score | AI Credits   │
├──────────────────────────────────┬───────────────────────────┤
│ LEAD SEARCH ENGINE (AISA)        │ LEAD INTELLIGENCE (AISA)  │
│ [Type][Country▾][Role][Rev][Emp] │ • Selected lead header    │
│ [Keyword] [Search Leads]         │ • Auto insights (3 cards) │
│ Presets: Hot SaaS DACH etc.      │ • Social presence grid    │
│ ┌ Results table ──────────────┐  │                           │
│ │ Company Role Email WA Score │  │ OUTREACH (OpenRouter)     │
│ │ [Add][View][Reject]         │  │ [Product] [Tone: F/D/U]   │
│ └─────────────────────────────┘  │ [Generate 3 variants]     │
│                                  │ • Variant A/B/C + Copy    │
│ KANBAN: Unvalidated|Accepted|Rej │                           │
│ [card: logo, stats, AI next]     │ API ANNOTATIONS           │
│ [bulk select][schedule][archive] │ POST /api/leads/search    │
└──────────────────────────────────┴───────────────────────────┘`}</pre>
              <h4 className="mt-4 text-white">2. API integration notes</h4>
              <ul className="list-disc space-y-1.5 pl-5 text-slate-400">
                <li><code className="rounded bg-slate-800 px-1 text-slate-200">POST /api/leads/search</code> — Replace <code className="rounded bg-slate-800 px-1">generateSearchLeads()</code> with <code className="rounded bg-slate-800 px-1">fetch('https://api.aisa.io/v1/leads/search', {'{'} headers: {'{'} Authorization: `Bearer ${'{'}process.env.AISA_API_KEY{'}'}{'}'}{'}'})</code>. Map <code className="rounded bg-slate-800 px-1">{'{{lead_data}}'}</code> fields → <code className="rounded bg-slate-800 px-1">company, email, whatsapp, leadScore</code>.</li>
                <li><code className="rounded bg-slate-800 px-1 text-slate-200">POST /api/outreach</code> — Replace <code className="rounded bg-slate-800 px-1">generateOutreach()</code> with OpenRouter <code className="rounded bg-slate-800 px-1">chat/completions</code> (model <code className="rounded bg-slate-800 px-1">openai/gpt-4o-mini</code>). Prompt template: <em>“Generate a cold email for {'{{lead_name}}'} at {'{{company}}'} selling {'{{product}}'} in {'{{tone}}'} tone. Return 3 variants.”</em></li>
                <li><code className="rounded bg-slate-800 px-1 text-slate-200">PATCH /api/leads/[id]</code> — Kanban drag/drop + bulk actions persist to Postgres via Drizzle. Status enum: <code className="rounded bg-slate-800 px-1">unvalidated | accepted | rejected</code>.</li>
                <li><code className="rounded bg-slate-800 px-1 text-slate-200">GET /api/leads</code> — Pipeline load. Seed via <code className="rounded bg-slate-800 px-1">POST /api/seed</code> on first run.</li>
              </ul>
              <h4 className="mt-4 text-white">3. Figma prototype mapping</h4>
              <p className="text-slate-400">This live app <em>is</em> the clickable prototype: search filters simulate AISA (loading skeleton → table), Kanban uses HTML5 drag-and-drop (Figma auto-layout equivalent), outreach shows “Loading message…” → 3 static variants. Annotations are labeled in the right sidebar (API Annotations panel) and in code comments at each endpoint.</p>
              <h4 className="mt-4 text-white">4. Design tokens</h4>
              <p className="text-slate-400">Primary <span className="font-mono text-indigo-300">#6366F1</span>, Accent <span className="font-mono text-emerald-300">#10B981</span>, BG <span className="font-mono">#070B14</span>. Score: ≥80 emerald (Hot), 55–79 amber (Warm), &lt;55 rose (Cold). WCAG AA: focus rings, aria labels, keyboard-operable cards, 4.5:1 text contrast.</p>
            </div>
          </div>
        </div>
      )}

      {/* Toasts */}
      <div className="pointer-events-none fixed bottom-4 right-4 z-[60] flex w-[calc(100%-2rem)] max-w-sm flex-col gap-2" aria-live="polite" aria-label="Notifications">
        {toasts.map((t) => (
          <div key={t.id} className={`toast-in pointer-events-auto flex items-start gap-3 rounded-2xl border p-3.5 shadow-2xl shadow-black/50 ${t.kind === "success" ? "border-emerald-500/30 bg-slate-900" : t.kind === "warn" ? "border-amber-500/30 bg-slate-900" : "border-indigo-500/30 bg-slate-900"}`}>
            <span className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${t.kind === "success" ? "bg-emerald-500/15 text-emerald-400" : t.kind === "warn" ? "bg-amber-500/15 text-amber-400" : "bg-indigo-500/15 text-indigo-400"}`}>
              {t.kind === "success" ? <Check className="h-4 w-4" /> : t.kind === "warn" ? <AlertCircle className="h-4 w-4" /> : <Sparkles className="h-4 w-4" />}
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold text-white">{t.title}</p>
              {t.desc && <p className="mt-0.5 truncate text-xs text-slate-400">{t.desc}</p>}
            </div>
            <button onClick={() => setToasts((x) => x.filter((y) => y.id !== t.id))} className="text-slate-500 hover:text-white" aria-label="Dismiss notification"><X className="h-4 w-4" /></button>
          </div>
        ))}
      </div>
    </div>
  );
}

function TrendingUpIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><polyline points="22 7 13.5 15.5 8.5 10.5 2 17" /><polyline points="16 7 22 7 22 13" /></svg>
  );
}
