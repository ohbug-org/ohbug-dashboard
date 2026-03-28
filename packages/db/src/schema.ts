import { sql } from "drizzle-orm";
import {
  boolean,
  doublePrecision,
  foreignKey,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  primaryKey,
  serial,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";

// ─── Enums ──────────────────────────────────────────────────

export const alertLevelEnum = pgEnum("alert_level", ["serious", "warning", "default"]);
export const matchEnum = pgEnum("match", ["every", "all"]);

// ─── Auth (Better Auth) ─────────────────────────────────────

export const user = pgTable(
  "user",
  {
    id: text().primaryKey().notNull(),
    name: text().notNull(),
    email: text().notNull(),
    emailVerified: boolean().notNull().default(false),
    image: text(),
    createdAt: timestamp({ mode: "date" })
      .notNull()
      .default(sql`CURRENT_TIMESTAMP`),
    updatedAt: timestamp({ mode: "date" })
      .notNull()
      .default(sql`CURRENT_TIMESTAMP`),
  },
  (table) => [uniqueIndex("user_email_key").using("btree", table.email.asc().nullsLast())],
);

export const session = pgTable(
  "session",
  {
    id: text().primaryKey().notNull(),
    expiresAt: timestamp({ mode: "date" }).notNull(),
    token: text().notNull(),
    createdAt: timestamp({ mode: "date" })
      .notNull()
      .default(sql`CURRENT_TIMESTAMP`),
    updatedAt: timestamp({ mode: "date" })
      .notNull()
      .default(sql`CURRENT_TIMESTAMP`),
    ipAddress: text(),
    userAgent: text(),
    userId: text().notNull(),
  },
  (table) => [
    uniqueIndex("session_token_key").using("btree", table.token.asc().nullsLast()),
    foreignKey({
      columns: [table.userId],
      foreignColumns: [user.id],
      name: "session_user_id_fkey",
    })
      .onUpdate("cascade")
      .onDelete("cascade"),
  ],
);

export const account = pgTable(
  "account",
  {
    id: text().primaryKey().notNull(),
    accountId: text().notNull(),
    providerId: text().notNull(),
    userId: text().notNull(),
    accessToken: text(),
    refreshToken: text(),
    idToken: text(),
    accessTokenExpiresAt: timestamp({ mode: "date" }),
    refreshTokenExpiresAt: timestamp({ mode: "date" }),
    scope: text(),
    password: text(),
    createdAt: timestamp({ mode: "date" })
      .notNull()
      .default(sql`CURRENT_TIMESTAMP`),
    updatedAt: timestamp({ mode: "date" })
      .notNull()
      .default(sql`CURRENT_TIMESTAMP`),
  },
  (table) => [
    foreignKey({
      columns: [table.userId],
      foreignColumns: [user.id],
      name: "account_user_id_fkey",
    })
      .onUpdate("cascade")
      .onDelete("cascade"),
  ],
);

export const verification = pgTable("verification", {
  id: text().primaryKey().notNull(),
  identifier: text().notNull(),
  value: text().notNull(),
  expiresAt: timestamp({ mode: "date" }).notNull(),
  createdAt: timestamp({ mode: "date" }).default(sql`CURRENT_TIMESTAMP`),
  updatedAt: timestamp({ mode: "date" }).default(sql`CURRENT_TIMESTAMP`),
});

// ─── Project ────────────────────────────────────────────────

export const project = pgTable("project", {
  id: serial().primaryKey().notNull(),
  apiKey: text().notNull().unique("project_api_key_key"),
  name: text().notNull(),
  type: text().notNull(),
  createdAt: timestamp({ precision: 3, mode: "date" })
    .default(sql`CURRENT_TIMESTAMP`)
    .notNull(),
  updatedAt: timestamp({ precision: 3, mode: "date" }).notNull(),
  default: boolean().default(false).notNull(),
  image: text(),
});

export const usersOnProjects = pgTable(
  "users_on_projects",
  {
    userId: text().notNull(),
    projectId: integer().notNull(),
    assignedAt: timestamp({ precision: 3, mode: "date" })
      .default(sql`CURRENT_TIMESTAMP`)
      .notNull(),
  },
  (table) => [
    foreignKey({
      columns: [table.userId],
      foreignColumns: [user.id],
      name: "users_on_projects_user_id_fkey",
    })
      .onUpdate("cascade")
      .onDelete("restrict"),
    foreignKey({
      columns: [table.projectId],
      foreignColumns: [project.id],
      name: "users_on_projects_project_id_fkey",
    })
      .onUpdate("cascade")
      .onDelete("restrict"),
    primaryKey({
      columns: [table.userId, table.projectId],
      name: "users_on_projects_pkey",
    }),
  ],
);

// ─── Issue ──────────────────────────────────────────────────

export const issue = pgTable(
  "issue",
  {
    id: text().primaryKey().notNull(),
    apiKey: text().notNull(),
    appVersion: text(),
    appType: text(),
    releaseStage: text(),
    type: text().notNull(),
    metadata: text().notNull(),
    createdAt: timestamp({ precision: 3, mode: "date" })
      .default(sql`CURRENT_TIMESTAMP`)
      .notNull(),
    updatedAt: timestamp({ precision: 3, mode: "date" }).notNull(),
  },
  (table) => [
    index("issue_api_key_metadata_idx").using(
      "btree",
      table.apiKey.asc().nullsLast(),
      table.metadata.asc().nullsLast(),
    ),
  ],
);

// ─── Event ──────────────────────────────────────────────────

export const event = pgTable(
  "event",
  {
    id: text().primaryKey().notNull(),
    apiKey: text().notNull(),
    appVersion: text(),
    appType: text(),
    releaseStage: text(),
    timestamp: timestamp({ precision: 3, mode: "date" }).notNull(),
    category: text(),
    type: text().notNull(),
    sdk: jsonb().notNull(),
    detail: jsonb().notNull(),
    device: jsonb().notNull(),
    actions: jsonb(),
    metadata: text(),
    createdAt: timestamp({ mode: "date" })
      .default(sql`CURRENT_TIMESTAMP`)
      .notNull(),
    userId: text().notNull(),
    issueId: text().notNull(),
  },
  (table) => [
    index("event_api_key_idx").using("btree", table.apiKey.asc().nullsLast()),
    index("event_created_at_idx").using("brin", table.createdAt.asc().nullsLast()),
    foreignKey({
      columns: [table.userId],
      foreignColumns: [eventUser.id],
      name: "event_user_id_fkey",
    })
      .onUpdate("cascade")
      .onDelete("cascade"),
    foreignKey({
      columns: [table.issueId],
      foreignColumns: [issue.id],
      name: "event_issue_id_fkey",
    })
      .onUpdate("cascade")
      .onDelete("cascade"),
  ],
);

// ─── EventUser ──────────────────────────────────────────────

export const eventUser = pgTable(
  "event_user",
  {
    id: text().primaryKey().notNull(),
    ipAddress: text().notNull(),
    uuid: text(),
    email: text(),
    name: text(),
    metadata: text(),
    createdAt: timestamp({ precision: 3, mode: "date" })
      .default(sql`CURRENT_TIMESTAMP`)
      .notNull(),
    updatedAt: timestamp({ precision: 3, mode: "date" }).notNull(),
  },
  (table) => [
    index("event_user_ip_address_uuid_email_name_metadata_idx").using(
      "btree",
      table.ipAddress.asc().nullsLast(),
      table.uuid.asc().nullsLast(),
      table.email.asc().nullsLast(),
      table.name.asc().nullsLast(),
      table.metadata.asc().nullsLast(),
    ),
  ],
);

export const eventUsersOnIssues = pgTable(
  "event_users_on_issues",
  {
    issueId: text().notNull(),
    eventUserId: text().notNull(),
    assignedAt: timestamp({ precision: 3, mode: "date" })
      .default(sql`CURRENT_TIMESTAMP`)
      .notNull(),
  },
  (table) => [
    foreignKey({
      columns: [table.eventUserId],
      foreignColumns: [eventUser.id],
      name: "event_users_on_issues_event_user_id_fkey",
    })
      .onUpdate("cascade")
      .onDelete("cascade"),
    foreignKey({
      columns: [table.issueId],
      foreignColumns: [issue.id],
      name: "event_users_on_issues_issue_id_fkey",
    })
      .onUpdate("cascade")
      .onDelete("cascade"),
    primaryKey({
      columns: [table.issueId, table.eventUserId],
      name: "event_users_on_issues_pkey",
    }),
  ],
);

export const eventUsersOnProjects = pgTable(
  "event_users_on_projects",
  {
    eventUserId: text().notNull(),
    apiKey: text().notNull(),
    assignedAt: timestamp({ precision: 3, mode: "date" })
      .default(sql`CURRENT_TIMESTAMP`)
      .notNull(),
  },
  (table) => [
    foreignKey({
      columns: [table.eventUserId],
      foreignColumns: [eventUser.id],
      name: "event_users_on_projects_event_user_id_fkey",
    })
      .onUpdate("cascade")
      .onDelete("cascade"),
    foreignKey({
      columns: [table.apiKey],
      foreignColumns: [project.apiKey],
      name: "event_users_on_projects_api_key_fkey",
    })
      .onUpdate("cascade")
      .onDelete("cascade"),
    primaryKey({
      columns: [table.eventUserId, table.apiKey],
      name: "event_users_on_projects_pkey",
    }),
  ],
);

// ─── Metric ─────────────────────────────────────────────────

export const metric = pgTable(
  "metric",
  {
    id: text().primaryKey().notNull(),
    apiKey: text().notNull(),
    appVersion: text(),
    appType: text(),
    releaseStage: text(),
    timestamp: timestamp({ precision: 3, mode: "date" }).notNull(),
    category: text(),
    type: text().notNull(),
    sdk: jsonb().notNull(),
    device: jsonb().notNull(),
    cls: doublePrecision("CLS"),
    fcp: doublePrecision("FCP"),
    fid: doublePrecision("FID"),
    lcp: doublePrecision("LCP"),
    ttfb: doublePrecision("TTFB"),
    inp: doublePrecision("INP"),
    createdAt: timestamp({ mode: "date" })
      .default(sql`CURRENT_TIMESTAMP`)
      .notNull(),
    userId: text().notNull(),
  },
  (table) => [
    index("metric_api_key_idx").using("btree", table.apiKey.asc().nullsLast()),
    index("metric_created_at_idx").using("brin", table.createdAt.asc().nullsLast()),
    foreignKey({
      columns: [table.userId],
      foreignColumns: [eventUser.id],
      name: "metric_user_id_fkey",
    })
      .onUpdate("cascade")
      .onDelete("cascade"),
  ],
);

// ─── Feedback ───────────────────────────────────────────────

export const feedback = pgTable(
  "feedback",
  {
    id: text().primaryKey().notNull(),
    apiKey: text().notNull(),
    appVersion: text(),
    appType: text(),
    releaseStage: text(),
    timestamp: timestamp({ precision: 3, mode: "date" }).notNull(),
    category: text(),
    type: text().notNull(),
    sdk: jsonb().notNull(),
    detail: jsonb().notNull(),
    device: jsonb().notNull(),
    createdAt: timestamp({ mode: "date" })
      .default(sql`CURRENT_TIMESTAMP`)
      .notNull(),
    userId: text().notNull(),
  },
  (table) => [
    index("feedback_api_key_idx").using("btree", table.apiKey.asc().nullsLast()),
    index("feedback_created_at_idx").using("brin", table.createdAt.asc().nullsLast()),
    foreignKey({
      columns: [table.userId],
      foreignColumns: [eventUser.id],
      name: "feedback_user_id_fkey",
    })
      .onUpdate("cascade")
      .onDelete("cascade"),
  ],
);

// ─── Views ──────────────────────────────────────────────────

export const pageView = pgTable(
  "page_view",
  {
    id: serial().primaryKey().notNull(),
    apiKey: text().notNull(),
    appVersion: text(),
    appType: text(),
    releaseStage: text(),
    timestamp: timestamp({ precision: 3, mode: "date" }).notNull(),
    category: text(),
    type: text().notNull(),
    sdk: jsonb().notNull(),
    device: jsonb().notNull(),
    createdAt: timestamp({ mode: "date" })
      .default(sql`CURRENT_TIMESTAMP`)
      .notNull(),
    userId: text().notNull(),
  },
  (table) => [
    index("page_view_api_key_idx").using("btree", table.apiKey.asc().nullsLast()),
    index("page_view_created_at_idx").using("brin", table.createdAt.asc().nullsLast()),
    foreignKey({
      columns: [table.userId],
      foreignColumns: [eventUser.id],
      name: "page_view_user_id_fkey",
    })
      .onUpdate("cascade")
      .onDelete("cascade"),
  ],
);

export const userView = pgTable(
  "user_view",
  {
    id: serial().primaryKey().notNull(),
    apiKey: text().notNull(),
    appVersion: text(),
    appType: text(),
    releaseStage: text(),
    timestamp: timestamp({ precision: 3, mode: "date" }).notNull(),
    category: text(),
    type: text().notNull(),
    sdk: jsonb().notNull(),
    device: jsonb().notNull(),
    createdAt: timestamp({ mode: "date" })
      .default(sql`CURRENT_TIMESTAMP`)
      .notNull(),
    userId: text().notNull(),
  },
  (table) => [
    index("user_view_api_key_idx").using("btree", table.apiKey.asc().nullsLast()),
    index("user_view_created_at_idx").using("brin", table.createdAt.asc().nullsLast()),
    foreignKey({
      columns: [table.userId],
      foreignColumns: [eventUser.id],
      name: "user_view_user_id_fkey",
    })
      .onUpdate("cascade")
      .onDelete("cascade"),
  ],
);

// ─── Alert ──────────────────────────────────────────────────

export const alert = pgTable(
  "alert",
  {
    id: serial().primaryKey().notNull(),
    name: text().notNull(),
    releaseStage: text().default("production").notNull(),
    level: alertLevelEnum().notNull(),
    interval: text().notNull(),
    enabled: boolean().default(true).notNull(),
    actions: jsonb().notNull(),
    conditions: jsonb().notNull(),
    filters: jsonb().notNull(),
    conditionMatch: matchEnum().notNull(),
    filterMatch: matchEnum().notNull(),
    createdAt: timestamp({ precision: 3, mode: "date" })
      .default(sql`CURRENT_TIMESTAMP`)
      .notNull(),
    updatedAt: timestamp({ precision: 3, mode: "date" }).notNull(),
    recentlyAt: timestamp({ precision: 3, mode: "date" }),
    projectId: integer().notNull(),
  },
  (table) => [
    foreignKey({
      columns: [table.projectId],
      foreignColumns: [project.id],
      name: "alert_project_id_fkey",
    })
      .onUpdate("cascade")
      .onDelete("cascade"),
  ],
);

export const alertEvent = pgTable(
  "alert_event",
  {
    id: serial().primaryKey().notNull(),
    createdAt: timestamp({ mode: "date" })
      .default(sql`CURRENT_TIMESTAMP`)
      .notNull(),
    alertId: integer().notNull(),
    eventId: text().notNull(),
    issueId: text().notNull(),
  },
  (table) => [
    index("alert_event_created_at_idx").using("brin", table.createdAt.asc().nullsLast()),
    foreignKey({
      columns: [table.alertId],
      foreignColumns: [alert.id],
      name: "alert_event_alert_id_fkey",
    })
      .onUpdate("cascade")
      .onDelete("cascade"),
    foreignKey({
      columns: [table.eventId],
      foreignColumns: [event.id],
      name: "alert_event_event_id_fkey",
    })
      .onUpdate("cascade")
      .onDelete("cascade"),
    foreignKey({
      columns: [table.issueId],
      foreignColumns: [issue.id],
      name: "alert_event_issue_id_fkey",
    })
      .onUpdate("cascade")
      .onDelete("cascade"),
  ],
);

// ─── Release ────────────────────────────────────────────────

export const release = pgTable(
  "release",
  {
    id: serial().primaryKey().notNull(),
    appVersion: text().notNull(),
    appType: text(),
    sourceMaps: jsonb(),
    createdAt: timestamp({ precision: 3, mode: "date" })
      .default(sql`CURRENT_TIMESTAMP`)
      .notNull(),
    updatedAt: timestamp({ precision: 3, mode: "date" }).notNull(),
    projectId: integer().notNull(),
    apiKey: text().notNull(),
  },
  (table) => [
    foreignKey({
      columns: [table.projectId],
      foreignColumns: [project.id],
      name: "release_project_id_fkey",
    })
      .onUpdate("cascade")
      .onDelete("cascade"),
  ],
);
