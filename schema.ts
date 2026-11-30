// db/schema.ts
// Neon (Postgres) holds NON-CONTENT data only. Lesson text, plans, student
// records and prompts live in the client's Google Drive, never here.
import {
  pgTable, pgEnum, uuid, text, timestamp, integer, bigint, jsonb, boolean, index, uniqueIndex,
} from "drizzle-orm/pg-core";

export const itemType = pgEnum("item_type", [
  "lesson", "digest", "template", "plan", "image", "video", "game", "exam", "slides", "class",
]);
export const itemStatus = pgEnum("item_status", ["draft", "needs_review", "approved", "missing"]);
export const jobType = pgEnum("job_type", ["digest", "plan", "image", "video", "game", "exam", "slides"]);
export const jobStatus = pgEnum("job_status", [
  "queued", "awaiting_approval", "running", "succeeded", "failed", "cancelled",
]);
export const connectionKind = pgEnum("connection_kind", ["google_drive", "ai_provider"]);
export const connectionStatus = pgEnum("connection_status", ["connected", "needs_reconnect", "revoked"]);

const id = () => uuid("id").primaryKey().defaultRandom();
const createdAt = () => timestamp("created_at", { withTimezone: true }).notNull().defaultNow();

// One row per deployment today; kept so a shared multi-client setup stays possible.
export const workspaces = pgTable("workspaces", {
  id: id(),
  name: text("name").notNull(),
  createdAt: createdAt(),
});

export const appUsers = pgTable("app_users", {
  id: id(),
  workspaceId: uuid("workspace_id").notNull().references(() => workspaces.id),
  email: text("email").notNull(),
  displayName: text("display_name"),
  role: text("role").notNull().default("teacher"), // "teacher" | "admin"
  createdAt: createdAt(),
}, (t) => [uniqueIndex("app_users_email_uq").on(t.workspaceId, t.email)]);

// Branding, enabled modules, spending cap. No secrets here.
export const appSettings = pgTable("app_settings", {
  workspaceId: uuid("workspace_id").primaryKey().references(() => workspaces.id),
  locale: text("locale").notNull().default("ar"),
  brand: jsonb("brand").notNull().default({}),            // name, logo URL, colors
  enabledModules: jsonb("enabled_modules").notNull().default([]),
  monthlyCapMicros: bigint("monthly_cap_micros", { mode: "number" }), // spending cap, micro-USD
  setupCompleted: boolean("setup_completed").notNull().default(false),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

// Encrypted secrets (AES-256-GCM). Never log or return these values.
export const connections = pgTable("connections", {
  id: id(),
  workspaceId: uuid("workspace_id").notNull().references(() => workspaces.id),
  userId: uuid("user_id").references(() => appUsers.id),
  kind: connectionKind("kind").notNull(),
  provider: text("provider").notNull(),                    // "google" | "gemini"
  secretCiphertext: text("secret_ciphertext").notNull(),   // base64: iv + tag + data
  secretHint: text("secret_hint"),                         // masked, e.g. "••••x9f2"
  status: connectionStatus("status").notNull().default("connected"),
  lastCheckedAt: timestamp("last_checked_at", { withTimezone: true }),
  createdAt: createdAt(),
}, (t) => [uniqueIndex("connections_kind_uq").on(t.workspaceId, t.kind, t.provider)]);

// Pointers to files in the client's Drive. No file content.
export const driveItems = pgTable("drive_items", {
  id: id(),
  workspaceId: uuid("workspace_id").notNull().references(() => workspaces.id),
  parentId: uuid("parent_id"),                             // e.g. digest -> lesson
  type: itemType("type").notNull(),
  status: itemStatus("status").notNull().default("draft"),
  driveFileId: text("drive_file_id").notNull(),
  title: text("title").notNull(),
  tags: jsonb("tags").notNull().default([]),
  grade: text("grade"),
  subject: text("subject"),
  createdAt: createdAt(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [
  uniqueIndex("drive_items_file_uq").on(t.workspaceId, t.driveFileId),
  index("drive_items_type_idx").on(t.workspaceId, t.type),
]);

// Background work and cost tracking. No prompts, no text, only IDs and codes.
export const jobs = pgTable("jobs", {
  id: id(),
  workspaceId: uuid("workspace_id").notNull().references(() => workspaces.id),
  itemId: uuid("item_id").references(() => driveItems.id),
  type: jobType("type").notNull(),
  status: jobStatus("status").notNull().default("queued"),
  provider: text("provider"),
  model: text("model"),
  idempotencyKey: text("idempotency_key").notNull(),
  estimatedCostMicros: bigint("estimated_cost_micros", { mode: "number" }),
  actualCostMicros: bigint("actual_cost_micros", { mode: "number" }),
  attempts: integer("attempts").notNull().default(0),
  errorCode: text("error_code"),
  createdAt: createdAt(),
  finishedAt: timestamp("finished_at", { withTimezone: true }),
}, (t) => [
  uniqueIndex("jobs_idem_uq").on(t.workspaceId, t.idempotencyKey),
  index("jobs_status_idx").on(t.workspaceId, t.status),
]);

// Who did what and when. meta must never contain content.
export const auditLog = pgTable("audit_log", {
  id: id(),
  workspaceId: uuid("workspace_id").notNull().references(() => workspaces.id),
  userId: uuid("user_id").references(() => appUsers.id),
  action: text("action").notNull(),                        // "item.approved", "connection.revoked"
  entity: text("entity"),
  entityId: text("entity_id"),
  meta: jsonb("meta").notNull().default({}),
  createdAt: createdAt(),
}, (t) => [index("audit_ws_time_idx").on(t.workspaceId, t.createdAt)]);
