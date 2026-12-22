import { pgTable, serial, varchar, integer, text, timestamp, jsonb } from "drizzle-orm/pg-core";

export const leads = pgTable("leads", {
  id: serial("id").primaryKey(),
  company: varchar("company", { length: 255 }).notNull(),
  contactName: varchar("contact_name", { length: 255 }).notNull(),
  role: varchar("role", { length: 120 }).notNull(),
  email: varchar("email", { length: 255 }).notNull(),
  whatsapp: varchar("whatsapp", { length: 60 }).notNull(),
  website: varchar("website", { length: 255 }).notNull(),
  linkedin: varchar("linkedin", { length: 255 }),
  twitter: varchar("twitter", { length: 255 }),
  facebook: varchar("facebook", { length: 255 }),
  instagram: varchar("instagram", { length: 255 }),
  country: varchar("country", { length: 120 }).notNull(),
  businessType: varchar("business_type", { length: 120 }).notNull(),
  revenue: varchar("revenue", { length: 120 }).notNull(),
  employees: varchar("employees", { length: 120 }).notNull(),
  leadScore: integer("lead_score").notNull(),
  status: varchar("status", { length: 30 }).notNull().default("unvalidated"), // unvalidated | accepted | rejected
  nextStep: varchar("next_step", { length: 255 }),
  insight: text("insight"),
  reason: varchar("reason", { length: 120 }),
  followUpAt: varchar("follow_up_at", { length: 60 }),
  archived: integer("archived").notNull().default(0),
  source: varchar("source", { length: 60 }).default("search"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const outreachMessages = pgTable("outreach_messages", {
  id: serial("id").primaryKey(),
  leadId: integer("lead_id").references(() => leads.id),
  tone: varchar("tone", { length: 40 }).notNull(),
  product: varchar("product", { length: 255 }).notNull(),
  variants: jsonb("variants").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const activityLog = pgTable("activity_log", {
  id: serial("id").primaryKey(),
  action: varchar("action", { length: 120 }).notNull(),
  leadId: integer("lead_id"),
  details: text("details"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
