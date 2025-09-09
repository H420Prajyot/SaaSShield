import {
  users,
  organizations,
  organizationMembers,
  projects,
  assets,
  findings,
  evidence,
  comments,
  retestRequests,
  type User,
  type UpsertUser,
  type Organization,
  type InsertOrganization,
  type OrganizationMember,
  type InsertOrganizationMember,
  type Project,
  type InsertProject,
  type Asset,
  type InsertAsset,
  type Finding,
  type InsertFinding,
  type Evidence,
  type InsertEvidence,
  type Comment,
  type InsertComment,
  type RetestRequest,
  type InsertRetestRequest,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, desc, count, sql, inArray } from "drizzle-orm";

export interface IStorage {
  // User operations (mandatory for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;

  // Organization operations
  createOrganization(org: InsertOrganization): Promise<Organization>;
  getOrganizationBySlug(slug: string): Promise<Organization | undefined>;
  getUserOrganizations(userId: string): Promise<(Organization & { role: string })[]>;
  addUserToOrganization(data: InsertOrganizationMember): Promise<OrganizationMember>;
  getUserRole(userId: string, organizationId: string): Promise<string | undefined>;

  // Project operations
  createProject(project: InsertProject): Promise<Project>;
  getProjectsByOrganization(organizationId: string): Promise<Project[]>;
  getProject(id: string, organizationId: string): Promise<Project | undefined>;

  // Asset operations
  createAsset(asset: InsertAsset): Promise<Asset>;
  getAssetsByProject(projectId: string, organizationId: string): Promise<Asset[]>;
  getAssetsByOrganization(organizationId: string): Promise<Asset[]>;
  getAsset(id: string, organizationId: string): Promise<Asset | undefined>;

  // Finding operations
  createFinding(finding: InsertFinding): Promise<Finding>;
  getFindingsByOrganization(organizationId: string, limit?: number): Promise<(Finding & { asset: Asset; assignedUser?: User; reporter: User })[]>;
  getFinding(id: string, organizationId: string): Promise<(Finding & { asset: Asset; assignedUser?: User; reporter: User }) | undefined>;
  updateFindingStatus(id: string, status: string, organizationId: string): Promise<Finding | undefined>;
  
  // Dashboard metrics
  getOrganizationMetrics(organizationId: string): Promise<{
    totalFindings: number;
    criticalFindings: number;
    remediatedFindings: number;
    assetsScanned: number;
    totalAssets: number;
    severityDistribution: { severity: string; count: number }[];
    statusDistribution: { status: string; count: number }[];
  }>;

  // Comment operations
  createComment(comment: InsertComment): Promise<Comment>;
  getCommentsByFinding(findingId: string): Promise<(Comment & { author: User })[]>;

  // Evidence operations
  createEvidence(evidence: InsertEvidence): Promise<Evidence>;
  getEvidenceByFinding(findingId: string): Promise<Evidence[]>;

  // Retest operations
  createRetestRequest(request: InsertRetestRequest): Promise<RetestRequest>;
  getRetestRequestsByFinding(findingId: string): Promise<RetestRequest[]>;
}

export class DatabaseStorage implements IStorage {
  // User operations (mandatory for Replit Auth)
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // Organization operations
  async createOrganization(org: InsertOrganization): Promise<Organization> {
    const [organization] = await db.insert(organizations).values(org).returning();
    return organization;
  }

  async getOrganizationBySlug(slug: string): Promise<Organization | undefined> {
    const [organization] = await db.select().from(organizations).where(eq(organizations.slug, slug));
    return organization;
  }

  async getUserOrganizations(userId: string): Promise<(Organization & { role: string })[]> {
    const results = await db
      .select({
        id: organizations.id,
        name: organizations.name,
        slug: organizations.slug,
        description: organizations.description,
        createdAt: organizations.createdAt,
        updatedAt: organizations.updatedAt,
        role: organizationMembers.role,
      })
      .from(organizations)
      .innerJoin(organizationMembers, eq(organizations.id, organizationMembers.organizationId))
      .where(eq(organizationMembers.userId, userId));
    
    return results;
  }

  async addUserToOrganization(data: InsertOrganizationMember): Promise<OrganizationMember> {
    const [member] = await db.insert(organizationMembers).values(data).returning();
    return member;
  }

  async getUserRole(userId: string, organizationId: string): Promise<string | undefined> {
    const [member] = await db
      .select({ role: organizationMembers.role })
      .from(organizationMembers)
      .where(
        and(
          eq(organizationMembers.userId, userId),
          eq(organizationMembers.organizationId, organizationId)
        )
      );
    
    return member?.role;
  }

  // Project operations
  async createProject(project: InsertProject): Promise<Project> {
    const [newProject] = await db.insert(projects).values(project).returning();
    return newProject;
  }

  async getProjectsByOrganization(organizationId: string): Promise<Project[]> {
    return await db.select().from(projects).where(eq(projects.organizationId, organizationId));
  }

  async getProject(id: string, organizationId: string): Promise<Project | undefined> {
    const [project] = await db
      .select()
      .from(projects)
      .where(and(eq(projects.id, id), eq(projects.organizationId, organizationId)));
    return project;
  }

  // Asset operations
  async createAsset(asset: InsertAsset): Promise<Asset> {
    const [newAsset] = await db.insert(assets).values(asset).returning();
    return newAsset;
  }

  async getAssetsByProject(projectId: string, organizationId: string): Promise<Asset[]> {
    return await db
      .select()
      .from(assets)
      .where(and(eq(assets.projectId, projectId), eq(assets.organizationId, organizationId)));
  }

  async getAssetsByOrganization(organizationId: string): Promise<Asset[]> {
    return await db.select().from(assets).where(eq(assets.organizationId, organizationId));
  }

  async getAsset(id: string, organizationId: string): Promise<Asset | undefined> {
    const [asset] = await db
      .select()
      .from(assets)
      .where(and(eq(assets.id, id), eq(assets.organizationId, organizationId)));
    return asset;
  }

  // Finding operations
  async createFinding(finding: InsertFinding): Promise<Finding> {
    const [newFinding] = await db.insert(findings).values(finding).returning();
    return newFinding;
  }

  async getFindingsByOrganization(organizationId: string, limit = 50): Promise<(Finding & { asset: Asset; assignedUser?: User; reporter: User })[]> {
    const results = await db
      .select({
        id: findings.id,
        title: findings.title,
        description: findings.description,
        severity: findings.severity,
        status: findings.status,
        cvssScore: findings.cvssScore,
        cweId: findings.cweId,
        owaspCategory: findings.owaspCategory,
        reproductionSteps: findings.reproductionSteps,
        remediation: findings.remediation,
        references: findings.references,
        assetId: findings.assetId,
        projectId: findings.projectId,
        organizationId: findings.organizationId,
        assignedTo: findings.assignedTo,
        reportedBy: findings.reportedBy,
        publishedAt: findings.publishedAt,
        dueDate: findings.dueDate,
        resolvedAt: findings.resolvedAt,
        createdAt: findings.createdAt,
        updatedAt: findings.updatedAt,
        asset: assets,
        assignedUser: {
          id: sql`assigned_user.id`,
          email: sql`assigned_user.email`,
          firstName: sql`assigned_user.first_name`,
          lastName: sql`assigned_user.last_name`,
          profileImageUrl: sql`assigned_user.profile_image_url`,
          createdAt: sql`assigned_user.created_at`,
          updatedAt: sql`assigned_user.updated_at`,
        },
        reporter: {
          id: sql`reporter.id`,
          email: sql`reporter.email`,
          firstName: sql`reporter.first_name`,
          lastName: sql`reporter.last_name`,
          profileImageUrl: sql`reporter.profile_image_url`,
          createdAt: sql`reporter.created_at`,
          updatedAt: sql`reporter.updated_at`,
        },
      })
      .from(findings)
      .innerJoin(assets, eq(findings.assetId, assets.id))
      .leftJoin(sql`users as assigned_user`, sql`findings.assigned_to = assigned_user.id`)
      .innerJoin(sql`users as reporter`, sql`findings.reported_by = reporter.id`)
      .where(eq(findings.organizationId, organizationId))
      .orderBy(desc(findings.createdAt))
      .limit(limit);

    return results.map(row => ({
      ...row,
      assignedUser: row.assignedUser.id ? row.assignedUser as User : undefined,
      reporter: row.reporter as User,
    }));
  }

  async getFinding(id: string, organizationId: string): Promise<(Finding & { asset: Asset; assignedUser?: User; reporter: User }) | undefined> {
    const results = await this.getFindingsByOrganization(organizationId, 1000);
    return results.find(f => f.id === id);
  }

  async updateFindingStatus(id: string, status: string, organizationId: string): Promise<Finding | undefined> {
    const [finding] = await db
      .update(findings)
      .set({ status: status as any, updatedAt: new Date() })
      .where(and(eq(findings.id, id), eq(findings.organizationId, organizationId)))
      .returning();
    return finding;
  }

  // Dashboard metrics
  async getOrganizationMetrics(organizationId: string): Promise<{
    totalFindings: number;
    criticalFindings: number;
    remediatedFindings: number;
    assetsScanned: number;
    totalAssets: number;
    severityDistribution: { severity: string; count: number }[];
    statusDistribution: { status: string; count: number }[];
  }> {
    // Get total findings
    const [totalFindingsResult] = await db
      .select({ count: count() })
      .from(findings)
      .where(eq(findings.organizationId, organizationId));

    // Get critical findings
    const [criticalFindingsResult] = await db
      .select({ count: count() })
      .from(findings)
      .where(and(eq(findings.organizationId, organizationId), eq(findings.severity, "critical")));

    // Get remediated findings
    const [remediatedFindingsResult] = await db
      .select({ count: count() })
      .from(findings)
      .where(and(eq(findings.organizationId, organizationId), inArray(findings.status, ["verified", "closed"])));

    // Get assets
    const [totalAssetsResult] = await db
      .select({ count: count() })
      .from(assets)
      .where(eq(assets.organizationId, organizationId));

    // Get assets with findings (scanned)
    const assetsWithFindings = await db
      .selectDistinct({ assetId: findings.assetId })
      .from(findings)
      .where(eq(findings.organizationId, organizationId));

    // Get severity distribution
    const severityDistribution = await db
      .select({ severity: findings.severity, count: count() })
      .from(findings)
      .where(eq(findings.organizationId, organizationId))
      .groupBy(findings.severity);

    // Get status distribution
    const statusDistribution = await db
      .select({ status: findings.status, count: count() })
      .from(findings)
      .where(eq(findings.organizationId, organizationId))
      .groupBy(findings.status);

    return {
      totalFindings: totalFindingsResult.count,
      criticalFindings: criticalFindingsResult.count,
      remediatedFindings: remediatedFindingsResult.count,
      assetsScanned: assetsWithFindings.length,
      totalAssets: totalAssetsResult.count,
      severityDistribution: severityDistribution.map(s => ({ severity: s.severity, count: s.count })),
      statusDistribution: statusDistribution.map(s => ({ status: s.status, count: s.count })),
    };
  }

  // Comment operations
  async createComment(comment: InsertComment): Promise<Comment> {
    const [newComment] = await db.insert(comments).values(comment).returning();
    return newComment;
  }

  async getCommentsByFinding(findingId: string): Promise<(Comment & { author: User })[]> {
    const results = await db
      .select({
        id: comments.id,
        content: comments.content,
        findingId: comments.findingId,
        authorId: comments.authorId,
        parentId: comments.parentId,
        isInternal: comments.isInternal,
        createdAt: comments.createdAt,
        updatedAt: comments.updatedAt,
        author: users,
      })
      .from(comments)
      .innerJoin(users, eq(comments.authorId, users.id))
      .where(eq(comments.findingId, findingId))
      .orderBy(desc(comments.createdAt));

    return results;
  }

  // Evidence operations
  async createEvidence(evidenceData: InsertEvidence): Promise<Evidence> {
    const [newEvidence] = await db.insert(evidence).values(evidenceData).returning();
    return newEvidence;
  }

  async getEvidenceByFinding(findingId: string): Promise<Evidence[]> {
    return await db.select().from(evidence).where(eq(evidence.findingId, findingId));
  }

  // Retest operations
  async createRetestRequest(request: InsertRetestRequest): Promise<RetestRequest> {
    const [newRequest] = await db.insert(retestRequests).values(request).returning();
    return newRequest;
  }

  async getRetestRequestsByFinding(findingId: string): Promise<RetestRequest[]> {
    return await db.select().from(retestRequests).where(eq(retestRequests.findingId, findingId));
  }
}

export const storage = new DatabaseStorage();
