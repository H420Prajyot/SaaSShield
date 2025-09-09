import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { insertOrganizationSchema, insertProjectSchema, insertAssetSchema, insertFindingSchema, insertCommentSchema } from "@shared/schema";
import multer from "multer";
import path from "path";
import crypto from "crypto";
import fs from "fs";

// Configure multer for file uploads
const uploadDir = "uploads";
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const upload = multer({
  storage: multer.diskStorage({
    destination: uploadDir,
    filename: (req, file, cb) => {
      const uniqueName = crypto.randomUUID() + path.extname(file.originalname);
      cb(null, uniqueName);
    },
  }),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif|pdf|txt|csv|json|xml/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error("Invalid file type"));
    }
  },
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      
      // Get user organizations
      const organizations = await storage.getUserOrganizations(userId);
      
      res.json({ ...user, organizations });
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Organization routes
  app.post("/api/organizations", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const orgData = insertOrganizationSchema.parse(req.body);
      
      const organization = await storage.createOrganization(orgData);
      
      // Add creator as admin
      await storage.addUserToOrganization({
        userId,
        organizationId: organization.id,
        role: "client_admin",
      });
      
      res.json(organization);
    } catch (error) {
      console.error("Error creating organization:", error);
      res.status(500).json({ message: "Failed to create organization" });
    }
  });

  app.get("/api/organizations/:slug", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { slug } = req.params;
      
      const organization = await storage.getOrganizationBySlug(slug);
      if (!organization) {
        return res.status(404).json({ message: "Organization not found" });
      }
      
      const userRole = await storage.getUserRole(userId, organization.id);
      if (!userRole) {
        return res.status(403).json({ message: "Access denied" });
      }
      
      res.json({ ...organization, userRole });
    } catch (error) {
      console.error("Error fetching organization:", error);
      res.status(500).json({ message: "Failed to fetch organization" });
    }
  });

  // Dashboard metrics
  app.get("/api/organizations/:orgId/metrics", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { orgId } = req.params;
      
      const userRole = await storage.getUserRole(userId, orgId);
      if (!userRole) {
        return res.status(403).json({ message: "Access denied" });
      }
      
      const metrics = await storage.getOrganizationMetrics(orgId);
      res.json(metrics);
    } catch (error) {
      console.error("Error fetching metrics:", error);
      res.status(500).json({ message: "Failed to fetch metrics" });
    }
  });

  // Project routes
  app.post("/api/organizations/:orgId/projects", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { orgId } = req.params;
      
      const userRole = await storage.getUserRole(userId, orgId);
      if (!userRole || !["analyst", "client_admin"].includes(userRole)) {
        return res.status(403).json({ message: "Insufficient permissions" });
      }
      
      const projectData = insertProjectSchema.parse({ ...req.body, organizationId: orgId });
      const project = await storage.createProject(projectData);
      
      res.json(project);
    } catch (error) {
      console.error("Error creating project:", error);
      res.status(500).json({ message: "Failed to create project" });
    }
  });

  app.get("/api/organizations/:orgId/projects", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { orgId } = req.params;
      
      const userRole = await storage.getUserRole(userId, orgId);
      if (!userRole) {
        return res.status(403).json({ message: "Access denied" });
      }
      
      const projects = await storage.getProjectsByOrganization(orgId);
      res.json(projects);
    } catch (error) {
      console.error("Error fetching projects:", error);
      res.status(500).json({ message: "Failed to fetch projects" });
    }
  });

  // Asset routes
  app.post("/api/organizations/:orgId/assets", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { orgId } = req.params;
      
      const userRole = await storage.getUserRole(userId, orgId);
      if (!userRole || !["analyst", "client_admin"].includes(userRole)) {
        return res.status(403).json({ message: "Insufficient permissions" });
      }
      
      const assetData = insertAssetSchema.parse({ ...req.body, organizationId: orgId });
      const asset = await storage.createAsset(assetData);
      
      res.json(asset);
    } catch (error) {
      console.error("Error creating asset:", error);
      res.status(500).json({ message: "Failed to create asset" });
    }
  });

  app.get("/api/organizations/:orgId/assets", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { orgId } = req.params;
      
      const userRole = await storage.getUserRole(userId, orgId);
      if (!userRole) {
        return res.status(403).json({ message: "Access denied" });
      }
      
      const assets = await storage.getAssetsByOrganization(orgId);
      res.json(assets);
    } catch (error) {
      console.error("Error fetching assets:", error);
      res.status(500).json({ message: "Failed to fetch assets" });
    }
  });

  // Finding routes
  app.post("/api/organizations/:orgId/findings", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { orgId } = req.params;
      
      const userRole = await storage.getUserRole(userId, orgId);
      if (!userRole || !["analyst", "client_admin"].includes(userRole)) {
        return res.status(403).json({ message: "Insufficient permissions" });
      }
      
      const findingData = insertFindingSchema.parse({ 
        ...req.body, 
        organizationId: orgId,
        reportedBy: userId 
      });
      const finding = await storage.createFinding(findingData);
      
      res.json(finding);
    } catch (error) {
      console.error("Error creating finding:", error);
      res.status(500).json({ message: "Failed to create finding" });
    }
  });

  app.get("/api/organizations/:orgId/findings", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { orgId } = req.params;
      
      const userRole = await storage.getUserRole(userId, orgId);
      if (!userRole) {
        return res.status(403).json({ message: "Access denied" });
      }
      
      const findings = await storage.getFindingsByOrganization(orgId);
      res.json(findings);
    } catch (error) {
      console.error("Error fetching findings:", error);
      res.status(500).json({ message: "Failed to fetch findings" });
    }
  });

  app.get("/api/organizations/:orgId/findings/:findingId", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { orgId, findingId } = req.params;
      
      const userRole = await storage.getUserRole(userId, orgId);
      if (!userRole) {
        return res.status(403).json({ message: "Access denied" });
      }
      
      const finding = await storage.getFinding(findingId, orgId);
      if (!finding) {
        return res.status(404).json({ message: "Finding not found" });
      }
      
      res.json(finding);
    } catch (error) {
      console.error("Error fetching finding:", error);
      res.status(500).json({ message: "Failed to fetch finding" });
    }
  });

  app.patch("/api/organizations/:orgId/findings/:findingId/status", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { orgId, findingId } = req.params;
      const { status } = req.body;
      
      const userRole = await storage.getUserRole(userId, orgId);
      if (!userRole || userRole === "read_only") {
        return res.status(403).json({ message: "Insufficient permissions" });
      }
      
      const finding = await storage.updateFindingStatus(findingId, status, orgId);
      if (!finding) {
        return res.status(404).json({ message: "Finding not found" });
      }
      
      res.json(finding);
    } catch (error) {
      console.error("Error updating finding status:", error);
      res.status(500).json({ message: "Failed to update finding status" });
    }
  });

  // Comment routes
  app.post("/api/organizations/:orgId/findings/:findingId/comments", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { orgId, findingId } = req.params;
      
      const userRole = await storage.getUserRole(userId, orgId);
      if (!userRole) {
        return res.status(403).json({ message: "Access denied" });
      }
      
      const commentData = insertCommentSchema.parse({ 
        ...req.body, 
        findingId,
        authorId: userId 
      });
      const comment = await storage.createComment(commentData);
      
      res.json(comment);
    } catch (error) {
      console.error("Error creating comment:", error);
      res.status(500).json({ message: "Failed to create comment" });
    }
  });

  app.get("/api/organizations/:orgId/findings/:findingId/comments", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { orgId, findingId } = req.params;
      
      const userRole = await storage.getUserRole(userId, orgId);
      if (!userRole) {
        return res.status(403).json({ message: "Access denied" });
      }
      
      const comments = await storage.getCommentsByFinding(findingId);
      res.json(comments);
    } catch (error) {
      console.error("Error fetching comments:", error);
      res.status(500).json({ message: "Failed to fetch comments" });
    }
  });

  // Evidence upload
  app.post("/api/organizations/:orgId/findings/:findingId/evidence", 
    isAuthenticated, 
    upload.single("file"), 
    async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { orgId, findingId } = req.params;
      
      const userRole = await storage.getUserRole(userId, orgId);
      if (!userRole || userRole === "read_only") {
        return res.status(403).json({ message: "Insufficient permissions" });
      }
      
      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
      }
      
      // Calculate file hash
      const fileBuffer = fs.readFileSync(req.file.path);
      const hash = crypto.createHash("sha256").update(fileBuffer).digest("hex");
      
      const evidence = await storage.createEvidence({
        findingId,
        fileName: req.file.filename,
        originalName: req.file.originalname,
        mimeType: req.file.mimetype,
        fileSize: req.file.size,
        fileHash: hash,
        uploadedBy: userId,
      });
      
      res.json(evidence);
    } catch (error) {
      console.error("Error uploading evidence:", error);
      res.status(500).json({ message: "Failed to upload evidence" });
    }
  });

  app.get("/api/organizations/:orgId/findings/:findingId/evidence", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { orgId, findingId } = req.params;
      
      const userRole = await storage.getUserRole(userId, orgId);
      if (!userRole) {
        return res.status(403).json({ message: "Access denied" });
      }
      
      const evidence = await storage.getEvidenceByFinding(findingId);
      res.json(evidence);
    } catch (error) {
      console.error("Error fetching evidence:", error);
      res.status(500).json({ message: "Failed to fetch evidence" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
