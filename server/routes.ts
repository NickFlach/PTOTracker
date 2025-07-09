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

  const httpServer = createServer(app);
  return httpServer;
}
