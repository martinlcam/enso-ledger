import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Route,
  Tags,
  Body,
  Path,
  Query,
  Security,
  Request,
} from "@tsoa/runtime";
import { db } from "@enso-ledger/db";
import { expenses, expenseSplits, groupMembers } from "@enso-ledger/db";
import { eq, and } from "drizzle-orm";
import type { CreateExpense } from "@enso-ledger/api-types";

interface CreateExpenseRequest {
  groupId: string;
  description: string;
  amount: number;
  currency?: string;
  category?: string;
  date: string;
  splitType?: "equal" | "exact" | "percentage" | "shares";
  receiptUrl?: string;
  splits: Array<{ userId: string; amountOwed: number }>;
}

// Explicit response interface for TSOA
interface ExpenseResponse {
  id: string;
  groupId: string;
  paidBy: string;
  amount: string;
  currency: string;
  description: string;
  category: string | null;
  date: string;
  splitType: "equal" | "exact" | "percentage" | "shares";
  receiptUrl: string | null;
  createdAt: Date;
  splits: Array<{
    id: string;
    expenseId: string;
    userId: string;
    amountOwed: string;
  }>;
}

@Route("expenses")
@Tags("Expenses")
export class ExpensesController extends Controller {
  /**
   * Get all expenses, optionally filtered by group
   */
  @Get()
  public async getExpenses(
    @Query() groupId?: string,
    @Request() req?: any
  ): Promise<ExpenseResponse[]> {
    const userId = req?.user?.id;

    let query = db.select().from(expenses);

    if (groupId) {
      // Verify user is member of group
      const [member] = await db
        .select()
        .from(groupMembers)
        .where(and(eq(groupMembers.groupId, groupId), eq(groupMembers.userId, userId)))
        .limit(1);

      if (!member) {
        this.setStatus(403);
        throw new Error("Unauthorized");
      }

      query = query.where(eq(expenses.groupId, groupId));
    }

    const allExpenses = await query;

    // Get splits for each expense
    const expensesWithSplits = await Promise.all(
      allExpenses.map(async (expense) => {
        const splits = await db
          .select()
          .from(expenseSplits)
          .where(eq(expenseSplits.expenseId, expense.id));
        return { ...expense, splits };
      })
    );

    return expensesWithSplits;
  }

  /**
   * Get a specific expense by ID
   */
  @Get("{id}")
  public async getExpense(@Path() id: string, @Request() req: any): Promise<ExpenseResponse> {
    const userId = req.user.id;
    const [expense] = await db.select().from(expenses).where(eq(expenses.id, id)).limit(1);

    if (!expense) {
      this.setStatus(404);
      throw new Error("Expense not found");
    }

    const [member] = await db
      .select()
      .from(groupMembers)
      .where(
        and(
          eq(groupMembers.groupId, expense.groupId),
          eq(groupMembers.userId, userId)
        )
      )
      .limit(1);

    if (!member) {
      this.setStatus(403);
      throw new Error("Unauthorized");
    }

    const splits = await db
      .select()
      .from(expenseSplits)
      .where(eq(expenseSplits.expenseId, expense.id));

    return { ...expense, splits };
  }

  /**
   * Create a new expense
   */
  @Post()
  public async createExpense(
    @Body() body: CreateExpenseRequest,
    @Request() req: any
  ): Promise<ExpenseResponse> {
    const userId = req.user.id;
    const { groupId, amount, splits, ...expenseData } = body;

    // Verify user is member of group
    const [member] = await db
      .select()
      .from(groupMembers)
      .where(and(eq(groupMembers.groupId, groupId), eq(groupMembers.userId, userId)))
      .limit(1);

    if (!member) {
      this.setStatus(403);
      throw new Error("Unauthorized");
    }

    // Create expense
    const [newExpense] = await db
      .insert(expenses)
      .values({
        ...expenseData,
        groupId,
        amount: amount.toString(),
        paidBy: userId,
        currency: expenseData.currency || "USD",
        splitType: expenseData.splitType || "equal",
      })
      .returning();

    // Create splits
    if (splits && Array.isArray(splits)) {
      await db.insert(expenseSplits).values(
        splits.map((split) => ({
          expenseId: newExpense.id,
          userId: split.userId,
          amountOwed: split.amountOwed.toString(),
        }))
      );
    }

    const expenseSplitsData = await db
      .select()
      .from(expenseSplits)
      .where(eq(expenseSplits.expenseId, newExpense.id));

    this.setStatus(201);
    return { ...newExpense, splits: expenseSplitsData };
  }

  /**
   * Delete an expense
   */
  @Delete("{id}")
  public async deleteExpense(@Path() id: string, @Request() req: any): Promise<void> {
    const userId = req.user.id;

    const [expense] = await db.select().from(expenses).where(eq(expenses.id, id)).limit(1);

    if (!expense) {
      this.setStatus(404);
      throw new Error("Expense not found");
    }

    // Verify user is the one who paid or is admin
    if (expense.paidBy !== userId) {
      this.setStatus(403);
      throw new Error("Unauthorized");
    }

    await db.delete(expenses).where(eq(expenses.id, id));
    this.setStatus(204);
  }
}
