import type { Expense, ExpenseSplit, Settlement } from "@enso-ledger/db";

export interface Balance {
  userId: string;
  amount: number; // positive = owed to user, negative = user owes
}

export interface SimplifiedSettlement {
  fromUserId: string;
  toUserId: string;
  amount: number;
}

/**
 * Calculate net balance per user from expenses and settlements
 */
export function calculateBalances(
  expenses: (Expense & { splits: ExpenseSplit[] })[],
  settlements: Settlement[]
): Balance[] {
  const balances = new Map<string, number>();

  // Process expenses
  for (const expense of expenses) {
    const paidBy = expense.paidBy;
    const amount = parseFloat(expense.amount);

    // Add to paid by user
    balances.set(paidBy, (balances.get(paidBy) || 0) + amount);

    // Subtract from each split
    for (const split of expense.splits) {
      const splitAmount = parseFloat(split.amountOwed);
      balances.set(split.userId, (balances.get(split.userId) || 0) - splitAmount);
    }
  }

  // Process settlements (reduce debt)
  for (const settlement of settlements) {
    const amount = parseFloat(settlement.amount);
    balances.set(
      settlement.fromUserId,
      (balances.get(settlement.fromUserId) || 0) + amount
    );
    balances.set(
      settlement.toUserId,
      (balances.get(settlement.toUserId) || 0) - amount
    );
  }

  return Array.from(balances.entries()).map(([userId, amount]) => ({
    userId,
    amount,
  }));
}

/**
 * Simplify debts using greedy algorithm to minimize transactions
 */
export function simplifyDebts(balances: Balance[]): SimplifiedSettlement[] {
  const creditors = balances
    .filter((b) => b.amount > 0.01)
    .sort((a, b) => b.amount - a.amount);
  const debtors = balances
    .filter((b) => b.amount < -0.01)
    .sort((a, b) => a.amount - b.amount)
    .map((d) => ({ ...d, amount: Math.abs(d.amount) }));

  const settlements: SimplifiedSettlement[] = [];
  let creditorIndex = 0;
  let debtorIndex = 0;

  while (creditorIndex < creditors.length && debtorIndex < debtors.length) {
    const creditor = creditors[creditorIndex];
    const debtor = debtors[debtorIndex];

    if (creditor.amount < 0.01) {
      creditorIndex++;
      continue;
    }
    if (debtor.amount < 0.01) {
      debtorIndex++;
      continue;
    }

    const amount = Math.min(creditor.amount, debtor.amount);

    settlements.push({
      fromUserId: debtor.userId,
      toUserId: creditor.userId,
      amount,
    });

    creditor.amount -= amount;
    debtor.amount -= amount;

    if (creditor.amount < 0.01) creditorIndex++;
    if (debtor.amount < 0.01) debtorIndex++;
  }

  return settlements;
}
