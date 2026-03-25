import {
  Controller,
  Get,
  Post,
  Route,
  Tags,
  Body,
  Path,
  Query,
  Security,
  Request,
} from "@tsoa/runtime";
import { db } from "@enso-ledger/db";
import { settlements, groupMembers, expenses, expenseSplits } from "@enso-ledger/db";
import { eq, and } from "drizzle-orm";
import type { CreateSettlement } from "@enso-ledger/api-types";

// Explicit response interface for TSOA
interface SettlementResponse {
  id: string;
  groupId: string;
  fromUserId: string;
  toUserId: string;
  amount: string;
  createdAt: Date;
}
import { calculateBalances, simplifyDebts } from "@enso-ledger/api-types";

interface CreateSettlementRequest {
  groupId: string;
  fromUserId: string;
  toUserId: string;
  amount: number;
}

@Route("settlements")
@Tags("Settlements")
export class SettlementsController extends Controller {
  /**
   * Get all settlements, optionally filtered by group
   */
  @Get()
  public async getSettlements(
    @Query() groupId?: string,
    @Request() req?: any
  ): Promise<SettlementResponse[]> {
    const userId = req?.user?.id;

    let query = db.select().from(settlements);

    if (groupId) {
      // Verify user is member
      const [member] = await db
        .select()
        .from(groupMembers)
        .where(and(eq(groupMembers.groupId, groupId), eq(groupMembers.userId, userId)))
        .limit(1);

      if (!member) {
        this.setStatus(403);
        throw new Error("Unauthorized");
      }

      query = query.where(eq(settlements.groupId, groupId));
    }

    const allSettlements = await query;
    return allSettlements;
  }

  /**
   * Create a new settlement
   */
  @Post()
  public async createSettlement(
    @Body() body: CreateSettlementRequest,
    @Request() req: any
  ): Promise<SettlementResponse> {
    const userId = req.user.id;
    const { groupId, fromUserId, toUserId, amount } = body;

    // Verify user is member and is the from user
    if (fromUserId !== userId) {
      this.setStatus(403);
      throw new Error("Unauthorized");
    }

    const [member] = await db
      .select()
      .from(groupMembers)
      .where(and(eq(groupMembers.groupId, groupId), eq(groupMembers.userId, userId)))
      .limit(1);

    if (!member) {
      this.setStatus(403);
      throw new Error("Unauthorized");
    }

    const [newSettlement] = await db
      .insert(settlements)
      .values({
        groupId,
        fromUserId,
        toUserId,
        amount: amount.toString(),
      })
      .returning();

    this.setStatus(201);
    return newSettlement;
  }

  /**
   * Get suggested optimal settlements for a group
   */
  @Get("suggest")
  public async suggestSettlements(
    @Query() groupId: string,
    @Request() req: any
  ): Promise<Array<{ fromUserId: string; toUserId: string; amount: number }>> {
    const userId = req.user.id;

    if (!groupId) {
      this.setStatus(400);
      throw new Error("groupId required");
    }

    // Verify user is member
    const [member] = await db
      .select()
      .from(groupMembers)
      .where(and(eq(groupMembers.groupId, groupId), eq(groupMembers.userId, userId)))
      .limit(1);

    if (!member) {
      this.setStatus(403);
      throw new Error("Unauthorized");
    }

    // Get expenses with splits
    const allExpenses = await db
      .select()
      .from(expenses)
      .where(eq(expenses.groupId, groupId));

    const expensesWithSplits = await Promise.all(
      allExpenses.map(async (expense) => {
        const splits = await db
          .select()
          .from(expenseSplits)
          .where(eq(expenseSplits.expenseId, expense.id));
        return { ...expense, splits };
      })
    );

    // Get settlements
    const allSettlements = await db
      .select()
      .from(settlements)
      .where(eq(settlements.groupId, groupId));

    // Calculate and simplify
    const balances = calculateBalances(expensesWithSplits, allSettlements);
    const suggestions = simplifyDebts(balances);

    return suggestions;
  }
}
