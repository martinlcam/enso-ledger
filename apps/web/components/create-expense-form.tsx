"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { format } from "date-fns";
import { useApi } from "@/lib/api-client";
import { Card, CardContent, CardHeader, CardTitle, Button, Input } from "@enso-ledger/ui";

interface ExpenseForm {
  groupId: string;
  description: string;
  amount: number;
  date: string;
  category?: string;
  splitType: "equal" | "exact" | "percentage" | "shares";
}

export function CreateExpenseForm() {
  const api = useApi();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { register, handleSubmit, watch } = useForm<ExpenseForm>({
    defaultValues: {
      splitType: "equal",
      date: format(new Date(), "yyyy-MM-dd"),
    },
  });

  const groupId = watch("groupId");
  const splitType = watch("splitType");

  const { data: groups } = useQuery({
    queryKey: ["groups"],
    queryFn: () => api.groups.list(),
  });

  const { data: groupMembers } = useQuery({
    queryKey: ["groupMembers", groupId],
    queryFn: () => api.groups.get(groupId),
    enabled: !!groupId,
  });

  const mutation = useMutation({
    mutationFn: (data: ExpenseForm & { splits: Array<{ userId: string; amountOwed: number }> }) =>
      api.expenses.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["expenses"] });
      queryClient.invalidateQueries({ queryKey: ["balances"] });
      router.push("/dashboard");
    },
  });

  const onSubmit = (data: ExpenseForm) => {
    if (!groupId || !groupMembers) return;

    // For equal split, calculate splits for all members
    const amount = data.amount;
    const memberCount = groupMembers.members?.length || 1;
    const splitAmount = amount / memberCount;

    const splits = groupMembers.members?.map((member: { userId: string }) => ({
      userId: member.userId,
      amountOwed: splitAmount,
    })) || [];

    mutation.mutate({ ...data, splits });
  };

  const hasNoGroups = groups && groups.length === 0;

  if (hasNoGroups) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>New Expense</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="rounded-lg border border-dashed border-gray-300 p-6 text-center dark:border-gray-600">
            <p className="mb-4 text-gray-600 dark:text-gray-400">
              You need a group to add expenses. Create one first, then add expenses to split with your group.
            </p>
            <Button asChild>
              <Link href="/groups?create=1">Create a group</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>New Expense</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="mb-2 block text-sm font-medium">Group</label>
            <select
              {...register("groupId", { required: true })}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 dark:border-gray-600 dark:bg-gray-800"
            >
              <option value="">Select a group</option>
              {groups?.map((group: { id: string; name: string }) => (
                <option key={group.id} value={group.id}>
                  {group.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">Description</label>
            <Input
              {...register("description", { required: true })}
              placeholder="e.g., Dinner at restaurant"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">Amount</label>
            <Input
              type="number"
              step="0.01"
              {...register("amount", { required: true, min: 0.01 })}
              placeholder="0.00"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">Date</label>
            <Input type="date" {...register("date", { required: true })} />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">Category (Optional)</label>
            <Input {...register("category")} placeholder="e.g., Food, Travel" />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">Split Type</label>
            <select
              {...register("splitType")}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 dark:border-gray-600 dark:bg-gray-800"
            >
              <option value="equal">Equal</option>
              <option value="exact">Exact amounts</option>
              <option value="percentage">Percentage</option>
              <option value="shares">Shares</option>
            </select>
            {splitType !== "equal" && (
              <p className="mt-2 text-sm text-gray-500">
                Advanced split types coming soon. Using equal split for now.
              </p>
            )}
          </div>

          <Button type="submit" disabled={mutation.isPending} className="w-full">
            {mutation.isPending ? "Creating..." : "Create Expense"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
