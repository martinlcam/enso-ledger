import {
  Controller,
  Get,
  Route,
  Tags,
  Query,
  Security,
  Request,
} from "@tsoa/runtime";
import { db } from "@enso-ledger/db";
import { expenses, expenseSplits, settlements, groupMembers } from "@enso-ledger/db";
import { eq, inArray } from "drizzle-orm";
import { calculateBalances } from "@enso-ledger/api-types";

interface Balance {
  userId: string;
  amount: number;
}

@Route("balances")
@Tags("Balances")
export class BalancesController extends Controller {
  /**
   * Get balances for all groups or a specific group
   */
  @Get()
  public async getBalances(
    @Query() groupId?: string,
    @Request() req?: any
  ): Promise<Balance[]> {
    const userId = req?.user?.id;

    // Get user's groups
    const userGroupMembers = await db
      .select({ groupId: groupMembers.groupId })
      .from(groupMembers)
      .where(eq(groupMembers.userId, userId));

    const userGroupIds = userGroupMembers.map((m) => m.groupId);
    const targetGroupIds = groupId ? [groupId] : userGroupIds;

    if (targetGroupIds.length === 0) {
      return [];
    }

    // Get all expenses with splits (single group or all user's groups)
    const allExpenses = await db
      .select()
      .from(expenses)
      .where(inArray(expenses.groupId, targetGroupIds));

    const expensesWithSplits = await Promise.all(
      allExpenses.map(async (expense) => {
        const splits = await db
          .select()
          .from(expenseSplits)
          .where(eq(expenseSplits.expenseId, expense.id));
        return { ...expense, splits };
      })
    );

    // Get settlements (same groups)
    const allSettlements = await db
      .select()
      .from(settlements)
      .where(inArray(settlements.groupId, targetGroupIds));

    // Calculate balances
    const balances = calculateBalances(expensesWithSplits, allSettlements);

    return balances;
  }
}
