-- EvCRM — Cloudflare D1 schema (SQLite)
-- Apply: npx wrangler d1 execute evcrm-db --file=migrations/0001_init.sql
-- Local: npx wrangler d1 execute evcrm-db --local --file=migrations/0001_init.sql

CREATE TABLE IF NOT EXISTS leads (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  company TEXT NOT NULL,
  contact_name TEXT NOT NULL,
  role TEXT NOT NULL,
  email TEXT NOT NULL,
  whatsapp TEXT NOT NULL,
  website TEXT NOT NULL,
  linkedin TEXT,
  twitter TEXT,
  facebook TEXT,
  instagram TEXT,
  country TEXT NOT NULL,
  business_type TEXT NOT NULL,
  revenue TEXT NOT NULL,
  employees TEXT NOT NULL,
  lead_score INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'unvalidated',
  next_step TEXT,
  insight TEXT,
  reason TEXT,
  follow_up_at TEXT,
  archived INTEGER NOT NULL DEFAULT 0,
  source TEXT DEFAULT 'search',
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS outreach_messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  lead_id INTEGER REFERENCES leads(id),
  tone TEXT NOT NULL,
  product TEXT NOT NULL,
  variants TEXT NOT NULL,
  created_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS activity_log (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  action TEXT NOT NULL,
  lead_id INTEGER,
  details TEXT,
  created_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_leads_status ON leads(status);
CREATE INDEX IF NOT EXISTS idx_leads_score ON leads(lead_score);
CREATE INDEX IF NOT EXISTS idx_leads_archived ON leads(archived);
CREATE INDEX IF NOT EXISTS idx_outreach_lead ON outreach_messages(lead_id);
CREATE INDEX IF NOT EXISTS idx_activity_lead ON activity_log(lead_id);
