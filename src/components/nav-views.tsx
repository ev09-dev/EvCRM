"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Search, Plus, Eye, X, Check, Calendar, Archive, Copy, Sparkles, Send,
  Mail, MessageCircle, Users, Target, Clock, Download, Trash2, RefreshCw,
  Wand2, KanbanSquare, Users2, ArrowRight, TrendingUp, MapPin, DollarSign,
  Building2, KeyRound, Bell, Shield, UserPlus, AlertTriangle, RotateCcw,
  Save, CheckCheck, History, ListChecks, Zap, Globe, Database,
} from "lucide-react";
import { BUSINESS_TYPES, COUNTRIES, ROLES, REJECT_REASONS, scoreColor, avatarColor, initials, type Lead } from "@/lib/mock-data";

type Status = "unvalidated" | "accepted" | "rejected";

const STATUS_BADGE: Record<string, string> = {
  unvalidated: "bg-slate-500/15 text-slate-300 border-slate-500/30",
  accepted: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  rejected: "bg-rose-500/15 text-rose-300 border-rose-500/30",
};

function ViewHeader({ icon: Icon, title, sub, action }: { icon: any; title: string; sub: string; action?: React.ReactNode }) {
  return (
    <div className="mb-4 flex flex-wrap items-center gap-3">
      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white"><Icon className="h-5 w-5" /></span>
      <div>
        <h2 className="text-lg font-extrabold text-white">{title}</h2>
        <p className="text-xs text-slate-400">{sub}</p>
      </div>
      {action && <div className="ml-auto flex flex-wrap gap-2">{action}</div>}
    </div>
  );
}

function EmptyState({ title, sub }: { title: string; sub: string }) {
  return (
    <div className="rounded-xl border border-dashed border-slate-700 bg-slate-950/50 px-5 py-10 text-center">
      <p className="text-sm font-semibold text-slate-300">{title}</p>
      <p className="mt-1 text-xs text-slate-500">{sub}</p>
    </div>
  );
}

/* ============================== LEADS VIEW ============================== */

export function LeadsView({ ctx }: { ctx: any }) {
  const { leads, updateStatus, deleteLead, addLeadManual, setProfileLead, setSelectedLead, exportCSV, toast, goTo } = ctx;
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | Status | "archived">("all");
  const [scoreFilter, setScoreFilter] = useState<"all" | "hot" | "warm" | "cold">("all");
  const [bizFilter, setBizFilter] = useState("All");
  const [sort, setSort] = useState<"score" | "company" | "recent">("score");
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ company: "", contactName: "", email: "", country: "Germany", businessType: "SaaS", role: "Founder", leadScore: 70 });

  const filtered = useMemo(() => {
    let rows: Lead[] = [...leads];
    if (statusFilter === "archived") rows = rows.filter((l) => l.archived);
    else if (statusFilter !== "all") rows = rows.filter((l) => l.status === statusFilter && !l.archived);
    else rows = rows.filter((l) => !l.archived);
    if (scoreFilter === "hot") rows = rows.filter((l) => l.leadScore >= 80);
    if (scoreFilter === "warm") rows = rows.filter((l) => l.leadScore >= 55 && l.leadScore < 80);
    if (scoreFilter === "cold") rows = rows.filter((l) => l.leadScore < 55);
    if (bizFilter !== "All") rows = rows.filter((l) => l.businessType === bizFilter);
    if (query.trim()) {
      const q = query.toLowerCase();
      rows = rows.filter((l) => [l.company, l.contactName, l.email, l.country, l.role].some((v) => v.toLowerCase().includes(q)));
    }
    if (sort === "score") rows.sort((a, b) => b.leadScore - a.leadScore);
    if (sort === "company") rows.sort((a, b) => a.company.localeCompare(b.company));
    if (sort === "recent") rows.sort((a, b) => (b.id || 0) - (a.id || 0));
    return rows;
  }, [leads, query, statusFilter, scoreFilter, bizFilter, sort]);

  const counts = useMemo(() => ({
    all: leads.filter((l: Lead) => !l.archived).length,
    unvalidated: leads.filter((l: Lead) => l.status === "unvalidated" && !l.archived).length,
    accepted: leads.filter((l: Lead) => l.status === "accepted" && !l.archived).length,
    rejected: leads.filter((l: Lead) => l.status === "rejected" && !l.archived).length,
    archived: leads.filter((l: Lead) => l.archived).length,
  }), [leads]);

  const submitAdd = async () => {
    if (!form.company.trim() || !form.contactName.trim() || !form.email.trim()) { toast("Missing fields", "Company, contact and email are required", "warn"); return; }
    await addLeadManual(form);
    setShowAdd(false);
    setForm({ company: "", contactName: "", email: "", country: "Germany", businessType: "SaaS", role: "Founder", leadScore: 70 });
  };

  return (
    <section aria-label="Leads database">
      <ViewHeader
        icon={Users2} title="Leads" sub={`${counts.all} active leads • search, filter, enrich and manage your database`}
        action={
          <>
            <button onClick={() => goTo("Dashboard")} className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-300 hover:text-white"><Search className="h-3.5 w-3.5" /> Search engine</button>
            <button onClick={exportCSV} className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-300 hover:text-white"><Download className="h-3.5 w-3.5" /> Export CSV</button>
            <button onClick={() => setShowAdd(!showAdd)} className="flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-2 text-xs font-bold text-white hover:bg-indigo-500"><Plus className="h-3.5 w-3.5" /> Add lead</button>
          </>
        }
      />

      {showAdd && (
        <div className="fade-up mb-4 rounded-2xl border border-indigo-500/30 bg-slate-900/80 p-5">
          <h3 className="text-sm font-bold text-white">Add lead manually</h3>
          <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <label className="block"><span className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-500">Company *</span><input value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} placeholder="Acme Inc" className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white focus:border-indigo-500" /></label>
            <label className="block"><span className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-500">Contact name *</span><input value={form.contactName} onChange={(e) => setForm({ ...form, contactName: e.target.value })} placeholder="Jane Doe" className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white focus:border-indigo-500" /></label>
            <label className="block"><span className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-500">Email *</span><input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="jane@acme.com" className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white focus:border-indigo-500" /></label>
            <label className="block"><span className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-500">Lead score (0–100)</span><input type="number" min={0} max={100} value={form.leadScore} onChange={(e) => setForm({ ...form, leadScore: Math.max(0, Math.min(100, Number(e.target.value) || 0)) })} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white focus:border-indigo-500" /></label>
            <label className="block"><span className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-500">Business type</span><select value={form.businessType} onChange={(e) => setForm({ ...form, businessType: e.target.value })} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white">{BUSINESS_TYPES.map((b) => <option key={b}>{b}</option>)}</select></label>
            <label className="block"><span className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-500">Country</span><select value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white">{COUNTRIES.map((c) => <option key={c}>{c}</option>)}</select></label>
            <label className="block"><span className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-500">Role</span><select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white">{ROLES.map((r) => <option key={r}>{r}</option>)}</select></label>
            <div className="flex items-end gap-2">
              <button onClick={submitAdd} className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2.5 text-sm font-bold text-white hover:bg-emerald-500"><Check className="h-4 w-4" /> Save lead</button>
              <button onClick={() => setShowAdd(false)} className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm font-semibold text-slate-300 hover:text-white">Cancel</button>
            </div>
          </div>
        </div>
      )}

      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4 sm:p-5">
        <div className="flex flex-wrap gap-2">
          {([["all", `All (${counts.all})`], ["unvalidated", `Unvalidated (${counts.unvalidated})`], ["accepted", `Accepted (${counts.accepted})`], ["rejected", `Rejected (${counts.rejected})`], ["archived", `Archived (${counts.archived})`]] as const).map(([v, label]) => (
            <button key={v} onClick={() => setStatusFilter(v as any)} className={`rounded-full px-3 py-1.5 text-xs font-bold transition ${statusFilter === v ? "bg-indigo-600 text-white" : "border border-slate-700 bg-slate-950 text-slate-400 hover:text-white"}`}>{label}</button>
          ))}
          <div className="ml-auto flex flex-wrap gap-2">
            <div className="relative">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search company, contact, email…" className="w-56 rounded-xl border border-slate-700 bg-slate-950 py-2 pl-9 pr-3 text-sm text-white placeholder:text-slate-500 focus:border-indigo-500" aria-label="Search leads" />
            </div>
            <select value={scoreFilter} onChange={(e) => setScoreFilter(e.target.value as any)} className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white" aria-label="Score filter"><option value="all">All scores</option><option value="hot">Hot (80+)</option><option value="warm">Warm (55–79)</option><option value="cold">Cold (&lt;55)</option></select>
            <select value={bizFilter} onChange={(e) => setBizFilter(e.target.value)} className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white" aria-label="Business type filter"><option>All</option>{BUSINESS_TYPES.map((b) => <option key={b}>{b}</option>)}</select>
            <select value={sort} onChange={(e) => setSort(e.target.value as any)} className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white" aria-label="Sort"><option value="score">Sort: Score</option><option value="company">Sort: Company</option><option value="recent">Sort: Recent</option></select>
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="mt-4"><EmptyState title="No leads match these filters" sub="Try clearing filters — or run a new search from the Dashboard." /></div>
        ) : (
          <div className="mt-4 overflow-x-auto rounded-xl border border-slate-800">
            <table className="w-full min-w-[960px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-950/70 text-[11px] uppercase tracking-wider text-slate-500">
                  <th className="px-4 py-3 font-bold">Company</th>
                  <th className="px-4 py-3 font-bold">Contact</th>
                  <th className="px-4 py-3 font-bold">Email / WhatsApp</th>
                  <th className="px-4 py-3 font-bold">Score</th>
                  <th className="px-4 py-3 font-bold">Status</th>
                  <th className="px-4 py-3 font-bold">Next step</th>
                  <th className="px-4 py-3 text-right font-bold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((l: Lead) => {
                  const sc = scoreColor(l.leadScore);
                  return (
                    <tr key={l.id} className="border-b border-slate-800/60 hover:bg-indigo-500/5">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-xs font-bold text-white ${avatarColor(l.company)}`}>{initials(l.company)}</span>
                          <div><p className="font-bold text-white">{l.company}</p><p className="text-[11px] text-slate-500">{l.businessType} • {l.country}</p></div>
                        </div>
                      </td>
                      <td className="px-4 py-3"><p className="font-semibold text-slate-100">{l.contactName}</p><p className="text-xs text-slate-500">{l.role}</p></td>
                      <td className="px-4 py-3"><p className="text-xs text-indigo-300">{l.email}</p><p className="mt-0.5 flex items-center gap-1 text-xs text-slate-400"><MessageCircle className="h-3 w-3 text-emerald-400" />{l.whatsapp}</p></td>
                      <td className="px-4 py-3"><span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-bold ${sc.bg}`}><span className={`h-1.5 w-1.5 rounded-full ${sc.dot}`} />{l.leadScore} • {sc.label}</span></td>
                      <td className="px-4 py-3"><span className={`rounded-full border px-2 py-1 text-[11px] font-bold capitalize ${l.archived ? "bg-slate-500/15 text-slate-400 border-slate-500/30" : STATUS_BADGE[l.status]}`}>{l.archived ? "Archived" : l.status}</span></td>
                      <td className="px-4 py-3 text-xs text-slate-400">{l.nextStep}</td>
                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-1.5">
                          <button onClick={() => { setSelectedLead(l); setProfileLead(l); }} className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-[11px] font-semibold text-slate-300 hover:text-white" aria-label={`View ${l.company}`}><Eye className="h-3.5 w-3.5" /></button>
                          {!l.archived && l.status !== "accepted" && <button onClick={() => updateStatus(l, "accepted")} className="rounded-lg bg-emerald-600 px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-emerald-500">Accept</button>}
                          {!l.archived && l.status !== "rejected" && <button onClick={() => updateStatus(l, "rejected", "No budget")} className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-2.5 py-1.5 text-[11px] font-semibold text-rose-300 hover:bg-rose-500/20">Reject</button>}
                          <button onClick={() => deleteLead(l)} className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-[11px] font-semibold text-slate-400 hover:border-rose-500/40 hover:text-rose-300" aria-label={`Delete ${l.company}`}><Trash2 className="h-3.5 w-3.5" /></button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
        <p className="mt-3 text-[11px] text-slate-600">Showing {filtered.length} of {leads.length} leads • Changes persist to Postgres via <code className="rounded bg-slate-800 px-1">/api/leads</code></p>
      </div>
    </section>
  );
}

/* ============================== PIPELINE VIEW ============================== */

export function PipelineView({ ctx }: { ctx: any }) {
  const { leads, byStatus, updateStatus, archiveLead, restoreLead, setScheduleLead, setSelectedLead, setProfileLead, dragId, setDragId, dragOverCol, setDragOverCol, selectedIds, toggleSelect, bulkMove, bulkReason, setBulkReason, goTo } = ctx;
  const archived = leads.filter((l: Lead) => l.archived);
  const total = byStatus.unvalidated.length + byStatus.accepted.length + byStatus.rejected.length || 1;
  const acceptRate = Math.round((byStatus.accepted.length / total) * 100);
  const validateRate = Math.round(((byStatus.accepted.length + byStatus.rejected.length) / total) * 100);

  const cols: { status: Status; title: string; sub: string; dot: string; border: string; header: string }[] = [
    { status: "unvalidated", title: "Unvalidated", sub: "Drag to validate", dot: "bg-slate-400", border: "border-slate-700", header: "text-slate-200" },
    { status: "accepted", title: "Accepted", sub: "Ready to contact", dot: "bg-emerald-400", border: "border-emerald-500/40", header: "text-emerald-300" },
    { status: "rejected", title: "Rejected", sub: "Archive + reason", dot: "bg-rose-400", border: "border-rose-500/40", header: "text-rose-300" },
  ];

  return (
    <section aria-label="Pipeline">
      <ViewHeader
        icon={KanbanSquare} title="Pipeline" sub="Full Kanban — drag cards, bulk-validate, schedule follow-ups"
        action={
          <>
            <button onClick={() => goTo("Leads")} className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-300 hover:text-white">Leads table</button>
            <button onClick={() => goTo("Outreach")} className="flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-2 text-xs font-bold text-white hover:bg-indigo-500"><Wand2 className="h-3.5 w-3.5" /> Go to Outreach</button>
          </>
        }
      />

      <div className="mb-4 grid gap-3 sm:grid-cols-3">
        {[
          { label: "Validation rate", value: `${validateRate}%`, sub: "accepted + rejected of total", bar: validateRate, color: "bg-indigo-500" },
          { label: "Acceptance rate", value: `${acceptRate}%`, sub: "accepted of total", bar: acceptRate, color: "bg-emerald-500" },
          { label: "In play now", value: byStatus.unvalidated.length + byStatus.accepted.length, sub: "unvalidated + accepted", bar: Math.round(((byStatus.unvalidated.length + byStatus.accepted.length) / total) * 100), color: "bg-amber-500" },
        ].map((k) => (
          <div key={k.label} className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">{k.label}</p>
            <p className="mt-1 text-2xl font-extrabold text-white">{k.value}</p>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-800"><div className={`h-full rounded-full ${k.color}`} style={{ width: `${k.bar}%` }} /></div>
            <p className="mt-1.5 text-[11px] text-slate-500">{k.sub}</p>
          </div>
        ))}
      </div>

      {selectedIds.size > 0 && (
        <div className="mb-4 flex flex-wrap items-center gap-2 rounded-xl border border-indigo-500/30 bg-indigo-500/10 px-3 py-2">
          <span className="text-xs font-bold text-indigo-200">{selectedIds.size} selected</span>
          <button onClick={() => bulkMove("accepted")} className="rounded-lg bg-emerald-600 px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-emerald-500">Accept selected</button>
          <select value={bulkReason} onChange={(e: any) => setBulkReason(e.target.value)} className="rounded-lg border border-slate-700 bg-slate-950 px-2 py-1.5 text-[11px] text-white" aria-label="Bulk reject reason">{REJECT_REASONS.map((r) => <option key={r}>{r}</option>)}</select>
          <button onClick={() => bulkMove("rejected")} className="rounded-lg bg-rose-600 px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-rose-500">Reject selected</button>
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-3">
        {cols.map((col) => {
          const colLeads: Lead[] = byStatus[col.status];
          return (
            <div
              key={col.status}
              onDragOver={(e) => { e.preventDefault(); setDragOverCol(col.status); }}
              onDragLeave={() => setDragOverCol(null)}
              onDrop={(e) => { e.preventDefault(); setDragOverCol(null); if (dragId) { const lead = leads.find((l: Lead) => l.id === dragId); if (lead && lead.status !== col.status) updateStatus(lead, col.status); setDragId(null); } }}
              className={`flex min-h-[480px] flex-col rounded-2xl border bg-slate-950/60 transition ${dragOverCol === col.status ? "border-indigo-400 bg-indigo-500/10" : col.border}`}
              aria-label={`${col.title} column`}
            >
              <div className="border-b border-slate-800 px-4 py-3">
                <div className="flex items-center gap-2">
                  <span className={`h-2.5 w-2.5 rounded-full ${col.dot}`} />
                  <h3 className={`text-sm font-extrabold ${col.header}`}>{col.title}</h3>
                  <span className="rounded-full bg-slate-800 px-2 py-0.5 text-[11px] font-bold text-slate-300">{colLeads.length}</span>
                  <span className="ml-auto text-[11px] text-slate-500">{col.sub}</span>
                </div>
                {col.status === "accepted" && (
                  <button onClick={() => { const f = colLeads[0]; if (f) setScheduleLead(f); }} className="mt-2.5 flex w-full items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-2 text-xs font-bold text-white hover:bg-emerald-500"><Calendar className="h-3.5 w-3.5" /> Schedule Follow-Up</button>
                )}
                {col.status === "rejected" && (
                  <button onClick={() => colLeads.forEach(archiveLead)} className="mt-2.5 flex w-full items-center justify-center gap-1.5 rounded-lg bg-slate-800 px-3 py-2 text-xs font-bold text-slate-200 hover:bg-slate-700"><Archive className="h-3.5 w-3.5" /> Archive all</button>
                )}
              </div>
              <div className="flex-1 space-y-3 overflow-y-auto p-3" style={{ maxHeight: 620 }}>
                {colLeads.length === 0 && <EmptyState title="No cards here" sub="Drag a card into this column." />}
                {colLeads.map((lead: Lead) => {
                  const sc = scoreColor(lead.leadScore);
                  return (
                    <article
                      key={lead.id} draggable
                      onDragStart={() => setDragId(lead.id)}
                      onDragEnd={() => { setDragId(null); setDragOverCol(null); }}
                      onClick={() => setSelectedLead(lead)}
                      className={`lead-card cursor-pointer rounded-xl border bg-slate-900 p-3.5 ${dragId === lead.id ? "dragging" : ""} border-slate-800`}
                      tabIndex={0} onKeyDown={(e) => { if (e.key === "Enter") setSelectedLead(lead); }}
                      aria-label={`${lead.company}, score ${lead.leadScore}`}
                    >
                      <div className="flex items-start gap-2.5">
                        <input type="checkbox" checked={selectedIds.has(lead.id)} onChange={(e) => { e.stopPropagation(); toggleSelect(lead.id); }} onClick={(e) => e.stopPropagation()} className="mt-1 h-4 w-4 rounded accent-indigo-500" aria-label={`Select ${lead.company}`} />
                        <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-xs font-bold text-white ${avatarColor(lead.company)}`}>{initials(lead.company)}</span>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2"><p className="truncate text-sm font-bold text-white">{lead.company}</p><span className={`ml-auto shrink-0 rounded-full border px-1.5 py-0.5 text-[10px] font-bold ${sc.bg}`}>{lead.leadScore}</span></div>
                          <p className="truncate text-xs text-slate-400">{lead.contactName} • {lead.role}</p>
                          <p className="mt-1 truncate text-[11px] text-slate-500">{lead.businessType} | {lead.revenue} | {lead.country}</p>
                        </div>
                      </div>
                      <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                        <span className="flex items-center gap-1 rounded-full bg-indigo-500/10 px-2 py-1 text-[10px] font-bold text-indigo-300"><Sparkles className="h-3 w-3" /> AI: {lead.nextStep}</span>
                        {lead.followUpAt && <span className="flex items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-1 text-[10px] font-bold text-emerald-300"><Clock className="h-3 w-3" /> {String(lead.followUpAt).replace("T", " ").slice(0, 16)}</span>}
                      </div>
                      {col.status === "rejected" && (
                        <div className="mt-2.5" onClick={(e) => e.stopPropagation()}>
                          <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Reason</label>
                          <select value={lead.reason || "No budget"} onChange={(e) => updateStatus(lead, "rejected", e.target.value)} className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-2 py-1.5 text-xs text-white" aria-label={`Reject reason for ${lead.company}`}>{REJECT_REASONS.map((r) => <option key={r}>{r}</option>)}</select>
                        </div>
                      )}
                      <div className="mt-3 flex gap-1.5" onClick={(e) => e.stopPropagation()}>
                        <button onClick={() => setProfileLead(lead)} className="flex flex-1 items-center justify-center gap-1 rounded-lg border border-slate-700 bg-slate-950 px-2 py-1.5 text-[11px] font-semibold text-slate-300 hover:text-white"><Eye className="h-3 w-3" /> View</button>
                        {col.status !== "accepted" && <button onClick={() => updateStatus(lead, "accepted")} className="flex flex-1 items-center justify-center gap-1 rounded-lg bg-emerald-600 px-2 py-1.5 text-[11px] font-bold text-white hover:bg-emerald-500"><Check className="h-3 w-3" /> Accept</button>}
                        {col.status !== "rejected" && <button onClick={() => updateStatus(lead, "rejected", "No budget")} className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-2 py-1.5 text-[11px] font-semibold text-rose-300 hover:bg-rose-500/20"><X className="h-3 w-3" /></button>}
                        {col.status === "accepted" && <button onClick={() => setScheduleLead(lead)} className="rounded-lg bg-indigo-600 px-2 py-1.5 text-[11px] font-bold text-white hover:bg-indigo-500" aria-label="Schedule follow-up"><Calendar className="h-3 w-3" /></button>}
                        {col.status === "rejected" && <button onClick={() => archiveLead(lead)} className="rounded-lg bg-slate-800 px-2 py-1.5 text-[11px] font-semibold text-slate-300 hover:bg-slate-700" aria-label="Archive lead"><Archive className="h-3 w-3" /></button>}
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {archived.length > 0 && (
        <div className="mt-4 rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
          <h3 className="flex items-center gap-2 text-sm font-bold text-white"><Archive className="h-4 w-4 text-slate-400" /> Archived ({archived.length})</h3>
          <div className="mt-3 flex flex-wrap gap-2">
            {archived.map((l: Lead) => (
              <span key={l.id} className="flex items-center gap-2 rounded-full border border-slate-700 bg-slate-950 py-1 pl-3 pr-1.5 text-xs text-slate-300">
                {l.company}
                <button onClick={() => restoreLead(l)} className="flex items-center gap-1 rounded-full bg-indigo-600 px-2 py-1 text-[10px] font-bold text-white hover:bg-indigo-500"><RotateCcw className="h-3 w-3" /> Restore</button>
              </span>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

/* ============================== OUTREACH VIEW ============================== */

export function OutreachView({ ctx }: { ctx: any }) {
  const { leads, selectedLead, setSelectedLead, product, setProduct, tone, setTone, generating, variants, generateOutreach, copyVariant, copiedIdx, outreachHistory, loadOutreachHistory, setScheduleLead, toast, goTo } = ctx;
  const accepted: Lead[] = leads.filter((l: Lead) => l.status === "accepted" && !l.archived);
  const scheduled = accepted.filter((l: Lead) => l.followUpAt);
  const [historyOpen, setHistoryOpen] = useState(true);

  useEffect(() => { loadOutreachHistory(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <section aria-label="Outreach">
      <ViewHeader
        icon={Wand2} title="Outreach" sub="AI cold-email generator (OpenRouter) + sequences & history"
        action={<button onClick={() => goTo("Pipeline")} className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-300 hover:text-white">Back to Pipeline</button>}
      />

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
            <h3 className="flex items-center gap-2 text-sm font-bold text-white"><Sparkles className="h-4 w-4 text-emerald-400" /> Generate cold email</h3>
            <p className="mt-1 text-xs text-slate-500">Prompt: “Generate a cold email for [Lead] at [Company] selling [Product]” — 3 A/B variants per tone.</p>

            <div className="mt-4 grid gap-3 md:grid-cols-2">
              <label className="block">
                <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-slate-500">Lead (Accepted)</span>
                <select value={selectedLead?.id || ""} onChange={(e) => { const l = leads.find((x: Lead) => x.id === Number(e.target.value)); if (l) setSelectedLead(l); }} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white" aria-label="Select lead">
                  {accepted.length === 0 && <option value="">No accepted leads — accept some in Pipeline</option>}
                  {accepted.map((l: Lead) => <option key={l.id} value={l.id}>{l.contactName} @ {l.company} ({l.leadScore})</option>)}
                </select>
              </label>
              <label className="block">
                <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-slate-500">Your product</span>
                <input value={product} onChange={(e: any) => setProduct(e.target.value)} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white focus:border-indigo-500" aria-label="Your product" />
              </label>
            </div>

            <div className="mt-3">
              <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-slate-500">Tone</span>
              <div className="grid grid-cols-3 gap-1.5" role="radiogroup" aria-label="Tone">
                {(["Friendly", "Direct", "Urgency"] as const).map((t) => (
                  <button key={t} role="radio" aria-checked={tone === t} onClick={() => setTone(t)} className={`rounded-xl border px-2 py-2.5 text-xs font-bold transition ${tone === t ? "border-indigo-500 bg-indigo-500/15 text-indigo-200" : "border-slate-700 bg-slate-950 text-slate-400 hover:text-white"}`}>{t}</button>
                ))}
              </div>
            </div>

            <button onClick={generateOutreach} disabled={generating || !selectedLead} className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-600/20 hover:from-indigo-500 hover:to-violet-500 disabled:opacity-60">
              {generating ? <><RefreshCw className="h-4 w-4 animate-spin" /> Loading message…</> : <><Send className="h-4 w-4" /> Generate 3 variants</>}
            </button>
            {accepted.length === 0 && <p className="mt-2 text-center text-xs text-amber-300">Tip: accept leads in Pipeline first, then generate outreach here.</p>}

            {generating && <div className="mt-4 space-y-2"><div className="skeleton h-32 rounded-xl" /><div className="skeleton h-32 rounded-xl" /><div className="skeleton h-32 rounded-xl" /></div>}

            {variants.length > 0 && (
              <div className="mt-4 space-y-3">
                {variants.map((v: any, idx: number) => (
                  <div key={idx} className="fade-up rounded-xl border border-slate-800 bg-slate-950/70 p-4" style={{ animationDelay: `${idx * 80}ms` }}>
                    <div className="flex items-center gap-2">
                      <span className="rounded-full bg-indigo-500/15 px-2 py-0.5 text-[10px] font-bold text-indigo-300">{v.label}</span>
                      <span className="ml-auto text-[11px] font-bold text-emerald-400">{v.score}% predicted</span>
                    </div>
                    <p className="mt-2 text-sm font-bold text-white">Subject: {v.subject}</p>
                    <p className="mt-1.5 whitespace-pre-wrap text-xs leading-relaxed text-slate-400">{v.body}</p>
                    <div className="mt-3 flex gap-2">
                      <button onClick={() => copyVariant(idx)} className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-slate-800 px-2.5 py-2.5 text-xs font-bold text-slate-100 hover:bg-slate-700">
                        {copiedIdx === idx ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}{copiedIdx === idx ? "Copied!" : "Copy to Clipboard"}
                      </button>
                      <button onClick={() => toast("Added to sequence", `${v.label} → ${selectedLead?.company}`, "success")} className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-2.5 py-2.5 text-xs font-bold text-white hover:bg-emerald-500"><ArrowRight className="h-4 w-4" /> Use in sequence</button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
            <button onClick={() => setHistoryOpen(!historyOpen)} className="flex w-full items-center gap-2 text-sm font-bold text-white">
              <History className="h-4 w-4 text-indigo-400" /> Generation history ({outreachHistory.length})
              <span className="ml-auto text-xs text-slate-500">{historyOpen ? "Hide" : "Show"}</span>
            </button>
            {historyOpen && (
              <div className="mt-3 space-y-2">
                {outreachHistory.length === 0 && <p className="text-xs text-slate-500">No generations yet — generate your first email above.</p>}
                {outreachHistory.map((m: any) => (
                  <div key={m.id} className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-800 bg-slate-950/60 px-3 py-2.5 text-xs">
                    <span className="rounded bg-indigo-500/15 px-2 py-0.5 font-bold text-indigo-300">{m.tone}</span>
                    <span className="font-semibold text-slate-200">{m.leadLabel}</span>
                    <span className="truncate text-slate-500">{m.product}</span>
                    <span className="ml-auto text-slate-600">{m.createdAt ? new Date(m.createdAt).toLocaleDateString() : ""}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
            <h3 className="flex items-center gap-2 text-sm font-bold text-white"><ListChecks className="h-4 w-4 text-emerald-400" /> Active sequences ({accepted.length})</h3>
            <div className="mt-3 space-y-2">
              {accepted.length === 0 && <p className="text-xs text-slate-500">No accepted leads yet.</p>}
              {accepted.map((l: Lead) => (
                <button key={l.id} onClick={() => setSelectedLead(l)} className={`flex w-full items-center gap-3 rounded-xl border p-3 text-left transition ${selectedLead?.id === l.id ? "border-indigo-400 bg-indigo-500/10" : "border-slate-800 bg-slate-950/60 hover:border-slate-600"}`}>
                  <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-xs font-bold text-white ${avatarColor(l.company)}`}>{initials(l.company)}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-bold text-white">{l.company}</span>
                    <span className="block truncate text-[11px] text-slate-500">{l.contactName} • {l.nextStep}</span>
                  </span>
                  <span className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${scoreColor(l.leadScore).bg}`}>{l.leadScore}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
            <h3 className="flex items-center gap-2 text-sm font-bold text-white"><Calendar className="h-4 w-4 text-amber-400" /> Scheduled follow-ups ({scheduled.length})</h3>
            <div className="mt-3 space-y-2">
              {scheduled.length === 0 && <p className="text-xs text-slate-500">Nothing scheduled — use “Schedule Follow-Up” in Pipeline.</p>}
              {scheduled.map((l: Lead) => (
                <div key={l.id} className="flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-950/60 px-3 py-2.5 text-xs">
                  <Clock className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                  <span className="font-semibold text-slate-200">{l.company}</span>
                  <span className="ml-auto text-slate-500">{String(l.followUpAt).replace("T", " ").slice(0, 16)}</span>
                  <button onClick={() => setScheduleLead(l)} className="rounded-lg bg-slate-800 px-2 py-1 text-[10px] font-bold text-slate-200 hover:bg-slate-700">Reschedule</button>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
            <h3 className="flex items-center gap-2 text-sm font-bold text-white"><Zap className="h-4 w-4 text-indigo-400" /> Sequence best practices</h3>
            <ul className="mt-2 list-disc space-y-1.5 pl-5 text-xs leading-relaxed text-slate-400">
              <li>Send Variant A first (short &amp; punchy) — highest reply rate for cold.</li>
              <li>Follow up in 3 days with Variant B (value-first) if no reply.</li>
              <li>Break-up email (Variant C) after 7 days — social proof + easy out.</li>
              <li>Best send window: Tue–Thu, 9–11am recipient local time.</li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ============================== ANALYTICS VIEW ============================== */

function BarRow({ label, value, max, color, suffix }: { label: string; value: number; max: number; color: string; suffix?: string }) {
  const pct = max > 0 ? Math.round((value / max) * 100) : 0;
  return (
    <div className="flex items-center gap-3">
      <span className="w-32 shrink-0 truncate text-xs text-slate-400">{label}</span>
      <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-slate-800"><div className={`h-full rounded-full ${color}`} style={{ width: `${pct}%` }} /></div>
      <span className="w-14 shrink-0 text-right text-xs font-bold text-slate-200">{value}{suffix || ""}</span>
    </div>
  );
}

export function AnalyticsView({ ctx }: { ctx: any }) {
  const { leads, byStatus, goTo } = ctx;

  const data = useMemo(() => {
    const total = leads.length || 1;
    const hot = leads.filter((l: Lead) => l.leadScore >= 80).length;
    const warm = leads.filter((l: Lead) => l.leadScore >= 55 && l.leadScore < 80).length;
    const cold = leads.filter((l: Lead) => l.leadScore < 55).length;
    const byBiz = new Map<string, number>();
    const byCountry = new Map<string, number>();
    const byReason = new Map<string, number>();
    leads.forEach((l: Lead) => {
      byBiz.set(l.businessType, (byBiz.get(l.businessType) || 0) + 1);
      byCountry.set(l.country, (byCountry.get(l.country) || 0) + 1);
      if (l.status === "rejected" && l.reason) byReason.set(l.reason, (byReason.get(l.reason) || 0) + 1);
    });
    const top = [...leads].sort((a: Lead, b: Lead) => b.leadScore - a.leadScore).slice(0, 5);
    const acceptRate = Math.round((byStatus.accepted.length / total) * 100);
    const avgScore = leads.length ? Math.round(leads.reduce((s: number, l: Lead) => s + l.leadScore, 0) / leads.length) : 0;
    return { total, hot, warm, cold, byBiz: [...byBiz.entries()].sort((a, b) => b[1] - a[1]), byCountry: [...byCountry.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6), byReason: [...byReason.entries()].sort((a, b) => b[1] - a[1]), top, acceptRate, avgScore };
  }, [leads, byStatus]);

  const funnel = [
    { label: "Total leads", value: data.total, color: "bg-indigo-500", width: 100 },
    { label: "Unvalidated", value: byStatus.unvalidated.length, color: "bg-slate-400", width: Math.round((byStatus.unvalidated.length / data.total) * 100) },
    { label: "Accepted", value: byStatus.accepted.length, color: "bg-emerald-500", width: Math.round((byStatus.accepted.length / data.total) * 100) },
    { label: "Rejected", value: byStatus.rejected.length, color: "bg-rose-500", width: Math.round((byStatus.rejected.length / data.total) * 100) },
  ];

  return (
    <section aria-label="Analytics">
      <ViewHeader
        icon={TrendingUp} title="Analytics" sub="Pipeline health, score distribution and rejection insights"
        action={<button onClick={() => goTo("Pipeline")} className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-300 hover:text-white">Open Pipeline</button>}
      />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {[
          { label: "Acceptance rate", value: `${data.acceptRate}%`, sub: "accepted / total", icon: CheckCheck, color: "text-emerald-400 bg-emerald-500/10" },
          { label: "Avg lead score", value: data.avgScore, sub: "across all leads", icon: Target, color: "text-amber-400 bg-amber-500/10" },
          { label: "Hot leads", value: data.hot, sub: "score ≥ 80", icon: Zap, color: "text-rose-400 bg-rose-500/10" },
          { label: "Archived", value: leads.filter((l: Lead) => l.archived).length, sub: "removed from pipeline", icon: Archive, color: "text-slate-400 bg-slate-500/10" },
        ].map((k) => (
          <div key={k.label} className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
            <div className="flex items-start justify-between">
              <div><p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">{k.label}</p><p className="mt-1 text-2xl font-extrabold text-white">{k.value}</p><p className="mt-0.5 text-[11px] text-slate-500">{k.sub}</p></div>
              <span className={`rounded-xl p-2 ${k.color}`}><k.icon className="h-4 w-4" /></span>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-2">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
          <h3 className="text-sm font-bold text-white">Pipeline funnel</h3>
          <div className="mt-4 space-y-3">
            {funnel.map((f) => (
              <div key={f.label}>
                <div className="mb-1 flex items-center justify-between text-xs"><span className="font-semibold text-slate-300">{f.label}</span><span className="font-bold text-white">{f.value}</span></div>
                <div className="h-3 overflow-hidden rounded-full bg-slate-800"><div className={`h-full rounded-full ${f.color} transition-all`} style={{ width: `${Math.max(f.width, f.value > 0 ? 4 : 0)}%` }} /></div>
              </div>
            ))}
          </div>
          <h3 className="mt-6 text-sm font-bold text-white">Score distribution</h3>
          <div className="mt-3 space-y-2.5">
            <BarRow label="Hot (80+)" value={data.hot} max={data.total} color="bg-emerald-500" />
            <BarRow label="Warm (55–79)" value={data.warm} max={data.total} color="bg-amber-500" />
            <BarRow label="Cold (<55)" value={data.cold} max={data.total} color="bg-rose-500" />
          </div>
        </div>

        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
            <h3 className="text-sm font-bold text-white">Leads by business type</h3>
            <div className="mt-3 space-y-2.5">
              {data.byBiz.length === 0 && <p className="text-xs text-slate-500">No data yet.</p>}
              {data.byBiz.map(([k, v]) => <BarRow key={k} label={k} value={v} max={data.total} color="bg-indigo-500" />)}
            </div>
          </div>
          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
            <h3 className="text-sm font-bold text-white">Top countries</h3>
            <div className="mt-3 space-y-2.5">
              {data.byCountry.length === 0 && <p className="text-xs text-slate-500">No data yet.</p>}
              {data.byCountry.map(([k, v]) => <BarRow key={k} label={k} value={v} max={data.total} color="bg-violet-500" />)}
            </div>
          </div>
        </div>
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-2">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
          <h3 className="text-sm font-bold text-white">Rejection reasons</h3>
          <div className="mt-3 space-y-2.5">
            {data.byReason.length === 0 && <p className="text-xs text-slate-500">No rejections yet — reject a lead in Pipeline to see reasons here.</p>}
            {data.byReason.map(([k, v]) => <BarRow key={k} label={k} value={v} max={Math.max(1, byStatus.rejected.length)} color="bg-rose-500" />)}
          </div>
        </div>
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
          <h3 className="text-sm font-bold text-white">Top 5 leads by score</h3>
          <div className="mt-3 space-y-2">
            {data.top.map((l: Lead, i: number) => (
              <div key={l.id} className="flex items-center gap-3 rounded-xl border border-slate-800 bg-slate-950/60 px-3 py-2.5">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-800 text-[11px] font-extrabold text-slate-300">#{i + 1}</span>
                <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[10px] font-bold text-white ${avatarColor(l.company)}`}>{initials(l.company)}</span>
                <span className="min-w-0 flex-1"><span className="block truncate text-sm font-bold text-white">{l.company}</span><span className="block truncate text-[11px] text-slate-500">{l.contactName} • {l.country}</span></span>
                <span className={`rounded-full border px-2 py-0.5 text-[11px] font-bold ${scoreColor(l.leadScore).bg}`}>{l.leadScore}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ============================== SETTINGS VIEW ============================== */

export function SettingsView({ ctx }: { ctx: any }) {
  const { toast, clearAllLeads, reseedLeads, goTo } = ctx;
  const [profile, setProfile] = useState({ name: "Alex Rivera", email: "alex@evcrm.io", role: "Head of Sales" });
  const [keys, setKeys] = useState({ aisa: "", openrouter: "" });
  const [prefs, setPrefs] = useState({ emailNotifs: true, weeklyDigest: false, autoEnrich: true, sound: false });
  const [team, setTeam] = useState([{ name: "Alex Rivera", email: "alex@evcrm.io", role: "Owner" }, { name: "Mia Chen", email: "mia@evcrm.io", role: "SDR" }]);
  const [invite, setInvite] = useState("");
  const [testing, setTesting] = useState("");
  const [cfStatus, setCfStatus] = useState<any>(null);
  const [cfBusy, setCfBusy] = useState("");

  const loadCfStatus = async () => {
    try {
      const res = await fetch("/api/cloudflare");
      setCfStatus(await res.json());
    } catch {}
  };

  useEffect(() => { loadCfStatus(); }, []);

  useEffect(() => {
    try {
      const p = localStorage.getItem("ev-profile") || localStorage.getItem("pulse-profile"); if (p) setProfile(JSON.parse(p));
      const k = localStorage.getItem("ev-keys") || localStorage.getItem("pulse-keys"); if (k) setKeys(JSON.parse(k));
      const pr = localStorage.getItem("ev-prefs") || localStorage.getItem("pulse-prefs"); if (pr) setPrefs(JSON.parse(pr));
    } catch {}
  }, []);

  const saveProfile = () => { localStorage.setItem("ev-profile", JSON.stringify(profile)); toast("Profile saved", profile.name, "success"); };
  const saveKeys = () => { localStorage.setItem("ev-keys", JSON.stringify(keys)); toast("API keys saved locally", "Stored in browser only (prototype)", "success"); };
  const savePrefs = () => { localStorage.setItem("ev-prefs", JSON.stringify(prefs)); toast("Preferences saved", "", "success"); };

  const testConnection = async (which: "aisa" | "openrouter") => {
    setTesting(which);
    try {
      if (which === "aisa") {
        const res = await fetch("/api/leads/search", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ businessType: "SaaS", countries: ["Germany"], role: "Any role", revenue: "Any revenue", employees: "Any size" }) });
        const d = await res.json();
        toast("AISA connection OK (mock)", `${d.leads?.length || 0} leads returned`, "success");
      } else {
        const res = await fetch("/api/outreach", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ lead: { contactName: "Test User", company: "TestCo", role: "Founder", businessType: "SaaS" }, product: "EvCRM", tone: "Friendly" }) });
        const d = await res.json();
        toast("OpenRouter connection OK (mock)", `${d.variants?.length || 0} variants generated`, "success");
      }
    } catch { toast("Connection failed", "", "warn"); }
    finally { setTesting(""); }
  };

  const addInvite = () => {
    if (!invite.trim() || !invite.includes("@")) { toast("Invalid email", "Enter a valid work email", "warn"); return; }
    setTeam([...team, { name: invite.split("@")[0], email: invite, role: "Member" }]);
    setInvite("");
    toast("Invite sent", invite, "success");
  };

  return (
    <section aria-label="Settings">
      <ViewHeader icon={Shield} title="Settings" sub="Profile, API integrations, team and workspace preferences" />

      <div className="grid gap-4 xl:grid-cols-2">
        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
            <h3 className="text-sm font-bold text-white">Profile</h3>
            <div className="mt-3 space-y-3">
              <label className="block"><span className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-500">Full name</span><input value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white focus:border-indigo-500" /></label>
              <label className="block"><span className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-500">Work email</span><input value={profile.email} onChange={(e) => setProfile({ ...profile, email: e.target.value })} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white focus:border-indigo-500" /></label>
              <label className="block"><span className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-500">Role</span><input value={profile.role} onChange={(e) => setProfile({ ...profile, role: e.target.value })} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white focus:border-indigo-500" /></label>
              <button onClick={saveProfile} className="flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-indigo-500"><Save className="h-4 w-4" /> Save profile</button>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
            <h3 className="flex items-center gap-2 text-sm font-bold text-white"><KeyRound className="h-4 w-4 text-indigo-400" /> API integrations</h3>
            <p className="mt-1 text-xs text-slate-500">Keys are stored in your browser for this prototype. In production, set <code className="rounded bg-slate-800 px-1">AISA_API_KEY</code> / <code className="rounded bg-slate-800 px-1">OPENROUTER_API_KEY</code> as server env vars.</p>
            <div className="mt-3 space-y-3">
              <div>
                <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-500">AISA API key</label>
                <div className="flex gap-2">
                  <input type="password" value={keys.aisa} onChange={(e) => setKeys({ ...keys, aisa: e.target.value })} placeholder="aisa_…" className="flex-1 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white focus:border-indigo-500" />
                  <button onClick={() => testConnection("aisa")} disabled={testing === "aisa"} className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-xs font-bold text-slate-200 hover:text-white disabled:opacity-60">{testing === "aisa" ? "Testing…" : "Test"}</button>
                </div>
                <p className="mt-1 flex items-center gap-1.5 text-[11px] text-emerald-300"><span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> Mock connected — <code className="rounded bg-slate-800 px-1">POST /api/leads/search</code></p>
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-500">OpenRouter API key</label>
                <div className="flex gap-2">
                  <input type="password" value={keys.openrouter} onChange={(e) => setKeys({ ...keys, openrouter: e.target.value })} placeholder="sk-or-…" className="flex-1 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white focus:border-indigo-500" />
                  <button onClick={() => testConnection("openrouter")} disabled={testing === "openrouter"} className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-xs font-bold text-slate-200 hover:text-white disabled:opacity-60">{testing === "openrouter" ? "Testing…" : "Test"}</button>
                </div>
                <p className="mt-1 flex items-center gap-1.5 text-[11px] text-emerald-300"><span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> Mock connected — <code className="rounded bg-slate-800 px-1">POST /api/outreach</code></p>
              </div>
              <button onClick={saveKeys} className="flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-indigo-500"><Save className="h-4 w-4" /> Save keys</button>
            </div>
          </div>

          <div className="rounded-2xl border border-indigo-500/30 bg-indigo-500/5 p-5">
            <h3 className="flex items-center gap-2 text-sm font-bold text-white"><Database className="h-4 w-4 text-indigo-400" /> Cloudflare Store &amp; Database</h3>
            <p className="mt-1 text-xs text-slate-500">Kanban tables (<code className="rounded bg-slate-800 px-1">leads</code>, <code className="rounded bg-slate-800 px-1">activity_log</code>, <code className="rounded bg-slate-800 px-1">outreach_messages</code>) hosted on <b className="text-slate-300">D1</b>, cached in <b className="text-slate-300">KV</b>, exports in <b className="text-slate-300">R2</b>. Local preview falls back to Postgres.</p>
            {cfStatus ? (
              <div className="mt-3 space-y-2.5">
                <div className="grid grid-cols-3 gap-2 text-center">
                  {[
                    { label: "D1 Database", val: cfStatus.bindings?.DB || cfStatus.store?.d1 || "—", ok: (cfStatus.bindings?.DB || cfStatus.store?.d1) === "bound" },
                    { label: "KV Cache", val: cfStatus.bindings?.CACHE || cfStatus.store?.kv || "—", ok: (cfStatus.bindings?.CACHE || cfStatus.store?.kv) === "bound" },
                    { label: "R2 Exports", val: cfStatus.bindings?.EXPORTS || cfStatus.store?.r2 || "—", ok: (cfStatus.bindings?.EXPORTS || cfStatus.store?.r2) === "bound" },
                  ].map((s) => (
                    <div key={s.label} className="rounded-xl border border-slate-800 bg-slate-950/60 px-2 py-2.5">
                      <p className={`text-[11px] font-extrabold uppercase tracking-wider ${s.ok ? "text-emerald-300" : "text-amber-300"}`}>{s.ok ? "● Bound" : "○ Local"}</p>
                      <p className="mt-0.5 text-[10px] text-slate-500">{s.label}</p>
                      <p className="truncate text-[10px] text-slate-600">{String(s.val)}</p>
                    </div>
                  ))}
                </div>
                <div className="grid grid-cols-3 gap-2 text-center text-xs">
                  <div className="rounded-xl border border-slate-800 bg-slate-950/60 px-2 py-2"><p className="font-extrabold text-white">{cfStatus.counts?.leads ?? 0}</p><p className="text-[10px] text-slate-500">leads</p></div>
                  <div className="rounded-xl border border-slate-800 bg-slate-950/60 px-2 py-2"><p className="font-extrabold text-white">{cfStatus.counts?.activityLog ?? 0}</p><p className="text-[10px] text-slate-500">activity_log</p></div>
                  <div className="rounded-xl border border-slate-800 bg-slate-950/60 px-2 py-2"><p className="font-extrabold text-white">{cfStatus.counts?.outreachMessages ?? 0}</p><p className="text-[10px] text-slate-500">outreach_messages</p></div>
                </div>
                <p className="text-[11px] text-slate-500">Driver: <code className="rounded bg-slate-800 px-1 text-slate-300">{cfStatus.driver}</code> • Database: <code className="rounded bg-slate-800 px-1 text-slate-300">{cfStatus.store?.database || "evcrm-db"}</code></p>
                <div className="flex flex-wrap gap-2">
                  <button disabled={cfBusy === "export"} onClick={async () => { setCfBusy("export"); try { const r = await fetch("/api/cloudflare", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "export-csv" }) }); const d = await r.json(); toast(d.stored ? "Export stored in R2" : "Export ready (R2 not bound)", `${d.rows || 0} rows • ${d.filename || ""}`, d.stored ? "success" : "info"); loadCfStatus(); } catch { toast("Export failed", "", "warn"); } finally { setCfBusy(""); } }} className="flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3 py-2.5 text-xs font-bold text-white hover:bg-indigo-500 disabled:opacity-60"><Download className="h-3.5 w-3.5" /> {cfBusy === "export" ? "Exporting…" : "Export CSV → R2"}</button>
                  <button disabled={cfBusy === "cache"} onClick={async () => { setCfBusy("cache"); try { await fetch("/api/cloudflare", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "clear-cache" }) }); toast("KV cache cleared", "leads:list:v1", "success"); } catch {} finally { setCfBusy(""); } }} className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-xs font-bold text-slate-200 hover:text-white disabled:opacity-60">Clear KV cache</button>
                  <button onClick={loadCfStatus} className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-xs font-bold text-slate-200 hover:text-white">Refresh</button>
                </div>
                {cfStatus.exports?.length > 0 && (
                  <div className="rounded-xl border border-slate-800 bg-slate-950/60 px-3 py-2.5">
                    <p className="text-[11px] font-bold text-slate-300">R2 exports ({cfStatus.exports.length})</p>
                    {cfStatus.exports.slice(0, 3).map((e: any) => <p key={e.key} className="mt-1 truncate text-[11px] text-slate-500">{e.key} • {e.size} bytes</p>)}
                  </div>
                )}
                <details className="rounded-xl border border-slate-800 bg-slate-950/60 px-3 py-2.5">
                  <summary className="cursor-pointer text-[11px] font-bold text-slate-300">Deploy commands (wrangler)</summary>
                  <pre className="mt-2 overflow-x-auto text-[11px] leading-relaxed text-slate-400">{(cfStatus.deploy?.commands || []).join("\n")}</pre>
                  <p className="mt-1 text-[11px] text-slate-600">Full guide: <code className="rounded bg-slate-800 px-1">CLOUDFLARE.md</code> • Bindings in <code className="rounded bg-slate-800 px-1">wrangler.toml</code></p>
                </details>
              </div>
            ) : (
              <p className="mt-3 text-xs text-slate-500">Loading store status…</p>
            )}
          </div>

          <div className="rounded-2xl border border-rose-500/30 bg-rose-500/5 p-5">
            <h3 className="flex items-center gap-2 text-sm font-bold text-rose-300"><AlertTriangle className="h-4 w-4" /> Danger zone</h3>
            <div className="mt-3 flex flex-wrap gap-2">
              <button onClick={reseedLeads} className="flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-xs font-bold text-slate-200 hover:text-white"><RefreshCw className="h-3.5 w-3.5" /> Reseed demo data</button>
              <button onClick={clearAllLeads} className="flex items-center gap-1.5 rounded-xl bg-rose-600 px-3 py-2.5 text-xs font-bold text-white hover:bg-rose-500"><Trash2 className="h-3.5 w-3.5" /> Clear all leads</button>
            </div>
            <p className="mt-2 text-[11px] text-slate-500">Clear removes every lead from Postgres. Reseed restores the 10-lead demo set.</p>
          </div>
        </div>

        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
            <h3 className="flex items-center gap-2 text-sm font-bold text-white"><Bell className="h-4 w-4 text-amber-400" /> Notifications &amp; preferences</h3>
            <div className="mt-3 space-y-2.5">
              {([["emailNotifs", "Email notifications", "Lead accepted / follow-up reminders"], ["weeklyDigest", "Weekly digest", "Pipeline summary every Monday"], ["autoEnrich", "Auto-enrich new leads", "AISA enrichment on search results"], ["sound", "Sound effects", "Subtle toast sounds"]] as const).map(([k, label, sub]) => (
                <label key={k} className="flex cursor-pointer items-center gap-3 rounded-xl border border-slate-800 bg-slate-950/60 px-3 py-3">
                  <input type="checkbox" checked={prefs[k]} onChange={(e) => setPrefs({ ...prefs, [k]: e.target.checked })} className="h-4 w-4 rounded accent-indigo-500" />
                  <span className="flex-1"><span className="block text-sm font-semibold text-slate-100">{label}</span><span className="block text-[11px] text-slate-500">{sub}</span></span>
                </label>
              ))}
              <button onClick={savePrefs} className="flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-indigo-500"><Save className="h-4 w-4" /> Save preferences</button>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
            <h3 className="flex items-center gap-2 text-sm font-bold text-white"><Users className="h-4 w-4 text-emerald-400" /> Team ({team.length})</h3>
            <div className="mt-3 space-y-2">
              {team.map((m) => (
                <div key={m.email} className="flex items-center gap-3 rounded-xl border border-slate-800 bg-slate-950/60 px-3 py-2.5">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 text-[11px] font-bold text-white">{initials(m.name)}</span>
                  <span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold text-slate-100">{m.name}</span><span className="block truncate text-[11px] text-slate-500">{m.email}</span></span>
                  <span className="rounded-full bg-slate-800 px-2 py-1 text-[10px] font-bold text-slate-300">{m.role}</span>
                </div>
              ))}
            </div>
            <div className="mt-3 flex gap-2">
              <input value={invite} onChange={(e) => setInvite(e.target.value)} onKeyDown={(e) => e.key === "Enter" && addInvite()} placeholder="teammate@company.com" className="flex-1 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-indigo-500" aria-label="Invite email" />
              <button onClick={addInvite} className="flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2.5 text-xs font-bold text-white hover:bg-emerald-500"><UserPlus className="h-4 w-4" /> Invite</button>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
            <h3 className="flex items-center gap-2 text-sm font-bold text-white"><Globe className="h-4 w-4 text-indigo-400" /> Workspace</h3>
            <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
              {[{ l: "Plan", v: "PRO — 5 seats" }, { l: "Region", v: "EU (Frankfurt)" }, { l: "Timezone", v: "Europe/Berlin" }, { l: "Currency", v: "EUR (€)" }].map((x) => (
                <div key={x.l} className="rounded-xl border border-slate-800 bg-slate-950/60 px-3 py-2.5"><p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">{x.l}</p><p className="mt-0.5 font-semibold text-slate-100">{x.v}</p></div>
              ))}
            </div>
            <button onClick={() => goTo("Dashboard")} className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-xs font-bold text-slate-200 hover:text-white"><ArrowRight className="h-4 w-4" /> Back to Dashboard</button>
          </div>
        </div>
      </div>
    </section>
  );
}
