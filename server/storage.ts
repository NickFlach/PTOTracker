import { users, ptoRequests, type User, type InsertUser, type PtoRequest, type InsertPtoRequest } from "@shared/schema";
import { db } from "./db";
import { eq, and, gte, lte, desc, sum } from "drizzle-orm";
import session from "express-session";
import connectPg from "connect-pg-simple";
import { pool } from "./db";

const PostgresSessionStore = connectPg(session);

export interface IStorage {
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUserPtoSettings(userId: number, settings: { annualPtoHours?: number; resetDate?: string; autoReset?: boolean; emailNotifications?: boolean }): Promise<User>;
  updateUserProfile(userId: number, data: { firstName: string; lastName: string; email: string; username: string }): Promise<User>;
  changeUserPassword(userId: number, currentPassword: string, newPassword: string): Promise<boolean>;
  
  createPtoRequest(request: InsertPtoRequest & { userId: number }): Promise<PtoRequest>;
  getPtoRequestsByUser(userId: number): Promise<PtoRequest[]>;
  getPtoRequestsByUserAndDateRange(userId: number, startDate: string, endDate: string): Promise<PtoRequest[]>;
  updatePtoRequestStatus(requestId: number, status: string): Promise<PtoRequest>;
  
  getUserPtoSummary(userId: number): Promise<{
    totalAnnual: number;
    used: number;
    pending: number;
    available: number;
  }>;
  
  sessionStore: any;
}

export class DatabaseStorage implements IStorage {
  sessionStore: any;

  constructor() {
    this.sessionStore = new PostgresSessionStore({ 
      pool, 
      createTableIfMissing: true 
    });
  }

  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(insertUser)
      .returning();
    return user;
  }

  async updateUserPtoSettings(userId: number, settings: { annualPtoHours?: number; resetDate?: string; autoReset?: boolean; emailNotifications?: boolean }): Promise<User> {
    const [user] = await db
      .update(users)
      .set(settings)
      .where(eq(users.id, userId))
      .returning();
    return user;
  }

  async updateUserProfile(userId: number, data: { firstName: string; lastName: string; email: string; username: string }): Promise<User> {
    const [user] = await db
      .update(users)
      .set({
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        username: data.username,
      })
      .where(eq(users.id, userId))
      .returning();
    return user;
  }

  async changeUserPassword(userId: number, currentPassword: string, newPassword: string): Promise<boolean> {
    const user = await this.getUser(userId);
    if (!user) {
      return false;
    }

    // Import crypto functions for password verification
    const { scrypt, randomBytes, timingSafeEqual } = await import("crypto");
    const { promisify } = await import("util");
    const scryptAsync = promisify(scrypt);

    // Verify current password
    const [hashed, salt] = user.password.split(".");
    const hashedBuf = Buffer.from(hashed, "hex");
    const suppliedBuf = (await scryptAsync(currentPassword, salt, 64)) as Buffer;
    
    if (!timingSafeEqual(hashedBuf, suppliedBuf)) {
      return false;
    }

    // Hash new password
    const newSalt = randomBytes(16).toString("hex");
    const newHashedBuf = (await scryptAsync(newPassword, newSalt, 64)) as Buffer;
    const newHashedPassword = `${newHashedBuf.toString("hex")}.${newSalt}`;

    // Update password
    await db
      .update(users)
      .set({ password: newHashedPassword })
      .where(eq(users.id, userId));

    return true;
  }

  async createPtoRequest(request: InsertPtoRequest & { userId: number }): Promise<PtoRequest> {
    const [ptoRequest] = await db
      .insert(ptoRequests)
      .values(request)
      .returning();
    return ptoRequest;
  }

  async getPtoRequestsByUser(userId: number): Promise<PtoRequest[]> {
    return await db
      .select()
      .from(ptoRequests)
      .where(eq(ptoRequests.userId, userId))
      .orderBy(desc(ptoRequests.createdAt));
  }

  async getPtoRequestsByUserAndDateRange(userId: number, startDate: string, endDate: string): Promise<PtoRequest[]> {
    return await db
      .select()
      .from(ptoRequests)
      .where(
        and(
          eq(ptoRequests.userId, userId),
          gte(ptoRequests.startDate, startDate),
          lte(ptoRequests.endDate, endDate)
        )
      )
      .orderBy(ptoRequests.startDate);
  }

  async updatePtoRequestStatus(requestId: number, status: string): Promise<PtoRequest> {
    const [request] = await db
      .update(ptoRequests)
      .set({ status, updatedAt: new Date() })
      .where(eq(ptoRequests.id, requestId))
      .returning();
    return request;
  }

  async getUserPtoSummary(userId: number): Promise<{
    totalAnnual: number;
    used: number;
    pending: number;
    available: number;
  }> {
    const user = await this.getUser(userId);
    if (!user) {
      throw new Error("User not found");
    }

    const currentYear = new Date().getFullYear();
    const yearStart = `${currentYear}-01-01`;
    const yearEnd = `${currentYear}-12-31`;

    const approvedRequests = await db
      .select({ totalHours: sum(ptoRequests.hours) })
      .from(ptoRequests)
      .where(
        and(
          eq(ptoRequests.userId, userId),
          eq(ptoRequests.status, "approved"),
          gte(ptoRequests.startDate, yearStart),
          lte(ptoRequests.endDate, yearEnd)
        )
      );

    const pendingRequests = await db
      .select({ totalHours: sum(ptoRequests.hours) })
      .from(ptoRequests)
      .where(
        and(
          eq(ptoRequests.userId, userId),
          eq(ptoRequests.status, "pending"),
          gte(ptoRequests.startDate, yearStart),
          lte(ptoRequests.endDate, yearEnd)
        )
      );

    const used = Number(approvedRequests[0]?.totalHours) || 0;
    const pending = Number(pendingRequests[0]?.totalHours) || 0;
    const available = user.annualPtoHours - used - pending;

    return {
      totalAnnual: user.annualPtoHours,
      used,
      pending,
      available,
    };
  }
}

export const storage = new DatabaseStorage();
