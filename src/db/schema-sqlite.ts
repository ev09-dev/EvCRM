import { sqliteTable, integer, text } from "drizzle-orm/sqlite-core";

// Cloudflare D1 (SQLite) schema — mirrors src/db/schema.ts (Postgres) 1:1
// Tables: leads, outreach_messages, activity_log
// Deploy: wrangler d1 execute evcrm-db --file=migrations/0001_init.sql

export const leads = sqliteTable("leads", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  company: text("company").notNull(),
  contactName: text("contact_name").notNull(),
  role: text("role").notNull(),
  email: text("email").notNull(),
  whatsapp: text("whatsapp").notNull(),
  website: text("website").notNull(),
  linkedin: text("linkedin"),
  twitter: text("twitter"),
  facebook: text("facebook"),
  instagram: text("instagram"),
  country: text("country").notNull(),
  businessType: text("business_type").notNull(),
  revenue: text("revenue").notNull(),
  employees: text("employees").notNull(),
  leadScore: integer("lead_score").notNull(),
  status: text("status").notNull().default("unvalidated"), // unvalidated | accepted | rejected
  nextStep: text("next_step"),
  insight: text("insight"),
  reason: text("reason"),
  followUpAt: text("follow_up_at"),
  archived: integer("archived").notNull().default(0),
  source: text("source").default("search"),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp" }).notNull(),
});

export const outreachMessages = sqliteTable("outreach_messages", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  leadId: integer("lead_id").references(() => leads.id),
  tone: text("tone").notNull(),
  product: text("product").notNull(),
  variants: text("variants", { mode: "json" }).notNull(),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
});

export const activityLog = sqliteTable("activity_log", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  action: text("action").notNull(),
  leadId: integer("lead_id"),
  details: text("details"),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
});
