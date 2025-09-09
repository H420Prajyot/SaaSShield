import { sql, relations } from 'drizzle-orm';
import {
  index,
  jsonb,
  pgTable,
  timestamp,
  varchar,
  text,
  pgEnum,
  integer,
  boolean,
  uuid,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table (mandatory for Replit Auth)
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table (mandatory for Replit Auth)
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Organizations for multi-tenancy
export const organizations = pgTable("organizations", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: varchar("name", { length: 255 }).notNull(),
  slug: varchar("slug", { length: 100 }).notNull().unique(),
  description: text("description"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// User roles within organizations
export const roleEnum = pgEnum("role", ["analyst", "client_admin", "remediator", "read_only"]);

export const organizationMembers = pgTable("organization_members", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  organizationId: uuid("organization_id").notNull().references(() => organizations.id, { onDelete: "cascade" }),
  role: roleEnum("role").notNull().default("read_only"),
  joinedAt: timestamp("joined_at").defaultNow(),
});

// Projects within organizations
export const projects = pgTable("projects", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  organizationId: uuid("organization_id").notNull().references(() => organizations.id, { onDelete: "cascade" }),
  status: varchar("status", { length: 50 }).notNull().default("active"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Asset types
export const assetTypeEnum = pgEnum("asset_type", ["web", "mobile", "infrastructure", "cloud"]);

// Assets within projects
export const assets = pgTable("assets", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: varchar("name", { length: 255 }).notNull(),
  type: assetTypeEnum("type").notNull(),
  url: varchar("url", { length: 500 }),
  description: text("description"),
  projectId: uuid("project_id").notNull().references(() => projects.id, { onDelete: "cascade" }),
  organizationId: uuid("organization_id").notNull().references(() => organizations.id, { onDelete: "cascade" }),
  tags: jsonb("tags").$type<string[]>().default([]),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Severity and status enums for findings
export const severityEnum = pgEnum("severity", ["critical", "high", "medium", "low", "info"]);
export const findingStatusEnum = pgEnum("finding_status", ["draft", "published", "in_progress", "mitigated", "verified", "closed"]);

// Vulnerability findings
export const findings = pgTable("findings", {
  id: uuid("id").primaryKey().defaultRandom(),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description").notNull(),
  severity: severityEnum("severity").notNull(),
  status: findingStatusEnum("status").notNull().default("draft"),
  cvssScore: varchar("cvss_score", { length: 10 }),
  cweId: varchar("cwe_id", { length: 20 }),
  owaspCategory: varchar("owasp_category", { length: 100 }),
  reproductionSteps: text("reproduction_steps"),
  remediation: text("remediation"),
  references: jsonb("references").$type<string[]>().default([]),
  
  // Relationships
  assetId: uuid("asset_id").notNull().references(() => assets.id, { onDelete: "cascade" }),
  projectId: uuid("project_id").notNull().references(() => projects.id, { onDelete: "cascade" }),
  organizationId: uuid("organization_id").notNull().references(() => organizations.id, { onDelete: "cascade" }),
  
  // Assignment and tracking
  assignedTo: varchar("assigned_to").references(() => users.id),
  reportedBy: varchar("reported_by").notNull().references(() => users.id),
  
  // Timestamps
  publishedAt: timestamp("published_at"),
  dueDate: timestamp("due_date"),
  resolvedAt: timestamp("resolved_at"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Evidence files
export const evidence = pgTable("evidence", {
  id: uuid("id").primaryKey().defaultRandom(),
  findingId: uuid("finding_id").notNull().references(() => findings.id, { onDelete: "cascade" }),
  fileName: varchar("file_name", { length: 255 }).notNull(),
  originalName: varchar("original_name", { length: 255 }).notNull(),
  mimeType: varchar("mime_type", { length: 100 }).notNull(),
  fileSize: integer("file_size").notNull(),
  fileHash: varchar("file_hash", { length: 64 }).notNull(),
  uploadedBy: varchar("uploaded_by").notNull().references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
});

// Comments for collaboration
export const comments = pgTable("comments", {
  id: uuid("id").primaryKey().defaultRandom(),
  content: text("content").notNull(),
  findingId: uuid("finding_id").notNull().references(() => findings.id, { onDelete: "cascade" }),
  authorId: varchar("author_id").notNull().references(() => users.id),
  parentId: uuid("parent_id"),
  isInternal: boolean("is_internal").notNull().default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Retest requests
export const retestRequests = pgTable("retest_requests", {
  id: uuid("id").primaryKey().defaultRandom(),
  findingId: uuid("finding_id").notNull().references(() => findings.id, { onDelete: "cascade" }),
  requestedBy: varchar("requested_by").notNull().references(() => users.id),
  assignedTo: varchar("assigned_to").references(() => users.id),
  status: varchar("status", { length: 50 }).notNull().default("pending"),
  notes: text("notes"),
  completedAt: timestamp("completed_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Define relations
export const organizationsRelations = relations(organizations, ({ many }) => ({
  members: many(organizationMembers),
  projects: many(projects),
  assets: many(assets),
  findings: many(findings),
}));

export const usersRelations = relations(users, ({ many }) => ({
  organizationMembers: many(organizationMembers),
  assignedFindings: many(findings, { relationName: "assignedFindings" }),
  reportedFindings: many(findings, { relationName: "reportedFindings" }),
  comments: many(comments),
  evidence: many(evidence),
  retestRequests: many(retestRequests),
}));

export const organizationMembersRelations = relations(organizationMembers, ({ one }) => ({
  user: one(users, {
    fields: [organizationMembers.userId],
    references: [users.id],
  }),
  organization: one(organizations, {
    fields: [organizationMembers.organizationId],
    references: [organizations.id],
  }),
}));

export const projectsRelations = relations(projects, ({ one, many }) => ({
  organization: one(organizations, {
    fields: [projects.organizationId],
    references: [organizations.id],
  }),
  assets: many(assets),
  findings: many(findings),
}));

export const assetsRelations = relations(assets, ({ one, many }) => ({
  project: one(projects, {
    fields: [assets.projectId],
    references: [projects.id],
  }),
  organization: one(organizations, {
    fields: [assets.organizationId],
    references: [organizations.id],
  }),
  findings: many(findings),
}));

export const findingsRelations = relations(findings, ({ one, many }) => ({
  asset: one(assets, {
    fields: [findings.assetId],
    references: [assets.id],
  }),
  project: one(projects, {
    fields: [findings.projectId],
    references: [projects.id],
  }),
  organization: one(organizations, {
    fields: [findings.organizationId],
    references: [organizations.id],
  }),
  assignedUser: one(users, {
    fields: [findings.assignedTo],
    references: [users.id],
    relationName: "assignedFindings",
  }),
  reporter: one(users, {
    fields: [findings.reportedBy],
    references: [users.id],
    relationName: "reportedFindings",
  }),
  evidence: many(evidence),
  comments: many(comments),
  retestRequests: many(retestRequests),
}));

export const evidenceRelations = relations(evidence, ({ one }) => ({
  finding: one(findings, {
    fields: [evidence.findingId],
    references: [findings.id],
  }),
  uploader: one(users, {
    fields: [evidence.uploadedBy],
    references: [users.id],
  }),
}));

export const commentsRelations = relations(comments, ({ one, many }) => ({
  finding: one(findings, {
    fields: [comments.findingId],
    references: [findings.id],
  }),
  author: one(users, {
    fields: [comments.authorId],
    references: [users.id],
  }),
  parent: one(comments, {
    fields: [comments.parentId],
    references: [comments.id],
    relationName: "parentComment",
  }),
  replies: many(comments),
}));

export const retestRequestsRelations = relations(retestRequests, ({ one }) => ({
  finding: one(findings, {
    fields: [retestRequests.findingId],
    references: [findings.id],
  }),
  requester: one(users, {
    fields: [retestRequests.requestedBy],
    references: [users.id],
  }),
  assignee: one(users, {
    fields: [retestRequests.assignedTo],
    references: [users.id],
  }),
}));

// Export types
export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;

export type Organization = typeof organizations.$inferSelect;
export type InsertOrganization = typeof organizations.$inferInsert;

export type OrganizationMember = typeof organizationMembers.$inferSelect;
export type InsertOrganizationMember = typeof organizationMembers.$inferInsert;

export type Project = typeof projects.$inferSelect;
export type InsertProject = typeof projects.$inferInsert;

export type Asset = typeof assets.$inferSelect;
export type InsertAsset = typeof assets.$inferInsert;

export type Finding = typeof findings.$inferSelect;
export type InsertFinding = typeof findings.$inferInsert;

export type Evidence = typeof evidence.$inferSelect;
export type InsertEvidence = typeof evidence.$inferInsert;

export type Comment = typeof comments.$inferSelect;
export type InsertComment = typeof comments.$inferInsert;

export type RetestRequest = typeof retestRequests.$inferSelect;
export type InsertRetestRequest = typeof retestRequests.$inferInsert;

// Extended user type with organizations
export type UserWithOrganizations = User & {
  organizations: (OrganizationMember & { organization: Organization })[];
};

// Insert schemas for validation
export const insertOrganizationSchema = createInsertSchema(organizations).omit({ id: true, createdAt: true, updatedAt: true });
export const insertProjectSchema = createInsertSchema(projects).omit({ id: true, createdAt: true, updatedAt: true });
export const insertAssetSchema = createInsertSchema(assets).omit({ id: true, createdAt: true, updatedAt: true });
export const insertFindingSchema = createInsertSchema(findings).omit({ id: true, createdAt: true, updatedAt: true });
export const insertCommentSchema = createInsertSchema(comments).omit({ id: true, createdAt: true, updatedAt: true });
export const insertEvidenceSchema = createInsertSchema(evidence).omit({ id: true, createdAt: true });
export const insertRetestRequestSchema = createInsertSchema(retestRequests).omit({ id: true, createdAt: true });
