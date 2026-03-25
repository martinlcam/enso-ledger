"use client";

import { useQuery } from "@tanstack/react-query";
import { useApi } from "@/lib/api-client";
import { Card, CardContent, CardHeader, CardTitle, Button } from "@enso-ledger/ui";
import { ArrowLeft, DollarSign } from "lucide-react";
import Link from "next/link";
import { format } from "date-fns";

export function ExpenseDetailContent({
  expenseId,
  groupId,
}: {
  expenseId: string;
  groupId?: string | null;
}) {
  const api = useApi();

  const { data: expense, isLoading, error } = useQuery({
    queryKey: ["expense", expenseId],
    queryFn: () => api.expenses.get(expenseId),
  });

  if (isLoading) {
    return <div className="text-gray-500">Loading...</div>;
  }

  if (error || !expense) {
    return (
      <div className="text-red-600 dark:text-red-400">
        {error instanceof Error ? error.message : "Expense not found"}
      </div>
    );
  }

  const amount = Number(expense.amount);
  const backGroupId = groupId ?? expense.groupId;
  const backHref = backGroupId ? `/groups/${backGroupId}` : "/dashboard";

  return (
    <div className="space-y-6">
      <Link href={backHref}>
        <Button variant="ghost" size="sm" className="-ml-2">
          <ArrowLeft className="h-4 w-4 mr-1" />
          Back
        </Button>
      </Link>

      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
          {expense.description}
        </h1>
        <p className="mt-2 text-gray-600 dark:text-gray-400">
          {format(new Date(expense.date), "MMMM d, yyyy")}
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <DollarSign className="h-5 w-5" />
            Amount
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-2xl font-bold">
            {expense.currency} {amount.toFixed(2)}
          </p>
          {expense.category && (
            <p className="mt-1 text-sm text-gray-500">{expense.category}</p>
          )}
        </CardContent>
      </Card>

      {expense.splits && expense.splits.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Splits</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {expense.splits.map(
                (s: { userId: string; amountOwed: string }) => (
                  <li key={s.userId} className="flex justify-between text-sm">
                    <span className="text-gray-600 dark:text-gray-400">
                      {s.userId}
                    </span>
                    <span>{Number(s.amountOwed).toFixed(2)}</span>
                  </li>
                )
              )}
            </ul>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
