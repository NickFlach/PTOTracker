import type { Express } from "express";
import { createServer, type Server } from "http";
import { setupAuth } from "./auth";
import { storage } from "./storage";
import { insertPtoRequestSchema } from "@shared/schema";
import { z } from "zod";

export function registerRoutes(app: Express): Server {
  // sets up /api/register, /api/login, /api/logout, /api/user
  setupAuth(app);

  // PTO Request endpoints
  app.post("/api/pto-requests", async (req, res, next) => {
    try {
      if (!req.isAuthenticated()) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const validatedData = insertPtoRequestSchema.parse(req.body);
      const request = await storage.createPtoRequest({
        ...validatedData,
        userId: req.user!.id,
      });

      res.status(201).json(request);
    } catch (error) {
      next(error);
    }
  });

  app.get("/api/pto-requests", async (req, res, next) => {
    try {
      if (!req.isAuthenticated()) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const requests = await storage.getPtoRequestsByUser(req.user!.id);
      res.json(requests);
    } catch (error) {
      next(error);
    }
  });

  app.get("/api/pto-requests/calendar/:year/:month", async (req, res, next) => {
    try {
      if (!req.isAuthenticated()) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const { year, month } = req.params;
      const startDate = `${year}-${month.padStart(2, '0')}-01`;
      const endDate = `${year}-${month.padStart(2, '0')}-31`;

      const requests = await storage.getPtoRequestsByUserAndDateRange(
        req.user!.id,
        startDate,
        endDate
      );

      res.json(requests);
    } catch (error) {
      next(error);
    }
  });

  app.patch("/api/pto-requests/:id/status", async (req, res, next) => {
    try {
      if (!req.isAuthenticated()) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const { id } = req.params;
      const { status } = req.body;

      if (!["pending", "approved", "denied"].includes(status)) {
        return res.status(400).json({ message: "Invalid status" });
      }

      const request = await storage.updatePtoRequestStatus(Number(id), status);
      res.json(request);
    } catch (error) {
      next(error);
    }
  });

  // PTO Summary endpoint
  app.get("/api/pto-summary", async (req, res, next) => {
    try {
      if (!req.isAuthenticated()) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const summary = await storage.getUserPtoSummary(req.user!.id);
      res.json(summary);
    } catch (error) {
      next(error);
    }
  });

  // PTO Settings endpoint
  app.patch("/api/pto-settings", async (req, res, next) => {
    try {
      if (!req.isAuthenticated()) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const settingsSchema = z.object({
        annualPtoHours: z.number().optional(),
        resetDate: z.string().optional(),
        autoReset: z.boolean().optional(),
        emailNotifications: z.boolean().optional(),
      });

      const validatedSettings = settingsSchema.parse(req.body);
      const user = await storage.updateUserPtoSettings(req.user!.id, validatedSettings);
      
      res.json(user);
    } catch (error) {
      next(error);
    }
  });

  // Profile Settings endpoints
  app.patch("/api/profile", async (req, res, next) => {
    try {
      if (!req.isAuthenticated()) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const profileSchema = z.object({
        firstName: z.string().min(1, "First name is required"),
        lastName: z.string().min(1, "Last name is required"),
        email: z.string().email("Please enter a valid email address"),
        username: z.string().min(3, "Username must be at least 3 characters"),
      });

      const validatedData = profileSchema.parse(req.body);
      
      // Check if username or email already exists (excluding current user)
      const existingUsername = await storage.getUserByUsername(validatedData.username);
      if (existingUsername && existingUsername.id !== req.user!.id) {
        return res.status(400).json({ message: "Username already exists" });
      }

      const existingEmail = await storage.getUserByEmail(validatedData.email);
      if (existingEmail && existingEmail.id !== req.user!.id) {
        return res.status(400).json({ message: "Email already exists" });
      }

      const user = await storage.updateUserProfile(req.user!.id, validatedData);
      res.json(user);
    } catch (error) {
      next(error);
    }
  });

  app.patch("/api/change-password", async (req, res, next) => {
    try {
      if (!req.isAuthenticated()) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const passwordSchema = z.object({
        currentPassword: z.string().min(1, "Current password is required"),
        newPassword: z.string().min(6, "Password must be at least 6 characters"),
      });

      const { currentPassword, newPassword } = passwordSchema.parse(req.body);
      
      const success = await storage.changeUserPassword(req.user!.id, currentPassword, newPassword);
      if (!success) {
        return res.status(400).json({ message: "Current password is incorrect" });
      }

      res.json({ message: "Password changed successfully" });
    } catch (error) {
      next(error);
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
