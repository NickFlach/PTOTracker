import { pgTable, text, serial, integer, boolean, timestamp, date } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  firstName: text("first_name").notNull(),
  lastName: text("last_name").notNull(),
  email: text("email").notNull().unique(),
  annualPtoHours: integer("annual_pto_hours").notNull().default(160),
  resetDate: date("reset_date").notNull().default("2024-01-01"),
  autoReset: boolean("auto_reset").notNull().default(true),
  emailNotifications: boolean("email_notifications").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const ptoRequests = pgTable("pto_requests", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  type: text("type").notNull(), // vacation, sick, personal, family_emergency
  startDate: date("start_date").notNull(),
  endDate: date("end_date").notNull(),
  hours: integer("hours").notNull(),
  reason: text("reason"),
  status: text("status").notNull().default("pending"), // pending, approved, denied
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const usersRelations = relations(users, ({ many }) => ({
  ptoRequests: many(ptoRequests),
}));

export const ptoRequestsRelations = relations(ptoRequests, ({ one }) => ({
  user: one(users, {
    fields: [ptoRequests.userId],
    references: [users.id],
  }),
}));

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
  firstName: true,
  lastName: true,
  email: true,
  annualPtoHours: true,
});

export const insertPtoRequestSchema = createInsertSchema(ptoRequests).pick({
  type: true,
  startDate: true,
  endDate: true,
  hours: true,
  reason: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertPtoRequest = z.infer<typeof insertPtoRequestSchema>;
export type PtoRequest = typeof ptoRequests.$inferSelect;
