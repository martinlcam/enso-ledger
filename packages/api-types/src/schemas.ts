import { z } from "zod";

// User schemas
export const userSchema = z.object({
  id: z.string().uuid(),
  email: z.string().email(),
  name: z.string().nullable(),
  avatarUrl: z.string().url().nullable(),
  createdAt: z.date(),
});

export const createUserSchema = z.object({
  email: z.string().email(),
  name: z.string().optional(),
});

// Group schemas
export const groupSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  description: z.string().nullable(),
  currency: z.string().length(3),
  createdBy: z.string().uuid(),
  inviteCode: z.string().length(8),
  createdAt: z.date(),
});

export const createGroupSchema = z.object({
  name: z.string().min(1).max(255),
  description: z.string().optional(),
  currency: z.string().length(3).default("USD"),
});

export const joinGroupSchema = z.object({
  inviteCode: z.string().length(8),
});

// Expense schemas
export const expenseSchema = z.object({
  id: z.string().uuid(),
  groupId: z.string().uuid(),
  paidBy: z.string().uuid(),
  amount: z.string(),
  currency: z.string().length(3),
  description: z.string(),
  category: z.string().nullable(),
  date: z.string(),
  splitType: z.enum(["equal", "exact", "percentage", "shares"]),
  receiptUrl: z.string().url().nullable(),
  createdAt: z.date(),
});

export const createExpenseSchema = z.object({
  groupId: z.string().uuid(),
  paidBy: z.string().uuid(),
  amount: z.number().positive(),
  currency: z.string().length(3).default("USD"),
  description: z.string().min(1).max(500),
  category: z.string().optional(),
  date: z.string(),
  splitType: z.enum(["equal", "exact", "percentage", "shares"]).default("equal"),
  receiptUrl: z.string().url().optional(),
  splits: z.array(
    z.object({
      userId: z.string().uuid(),
      amountOwed: z.number(),
    })
  ),
});

// Settlement schemas
export const settlementSchema = z.object({
  id: z.string().uuid(),
  groupId: z.string().uuid(),
  fromUserId: z.string().uuid(),
  toUserId: z.string().uuid(),
  amount: z.string(),
  createdAt: z.date(),
});

export const createSettlementSchema = z.object({
  groupId: z.string().uuid(),
  fromUserId: z.string().uuid(),
  toUserId: z.string().uuid(),
  amount: z.number().positive(),
});

// Type exports
export type User = z.infer<typeof userSchema>;
export type CreateUser = z.infer<typeof createUserSchema>;
export type Group = z.infer<typeof groupSchema>;
export type CreateGroup = z.infer<typeof createGroupSchema>;
export type JoinGroup = z.infer<typeof joinGroupSchema>;
export type Expense = z.infer<typeof expenseSchema>;
export type CreateExpense = z.infer<typeof createExpenseSchema>;
export type Settlement = z.infer<typeof settlementSchema>;
export type CreateSettlement = z.infer<typeof createSettlementSchema>;
