"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useApi } from "@/lib/api-client";
import { Card, CardContent, CardHeader, CardTitle, Button } from "@enso-ledger/ui";
import { Users, DollarSign, TrendingUp, Settings, Copy, Share2, UserPlus } from "lucide-react";
import Link from "next/link";
import { format } from "date-fns";
import { useState } from "react";

function memberName(m: { name: string | null; email: string }) {
  return m.name || m.email || "Unknown";
}

export function GroupDetailContent({
  groupId,
  userId,
}: {
  groupId: string;
  userId: string;
}) {
  const api = useApi();
  const queryClient = useQueryClient();
  const [settlementFrom, setSettlementFrom] = useState("");
  const [settlementTo, setSettlementTo] = useState("");
  const [settlementAmount, setSettlementAmount] = useState("");

  const { data: group } = useQuery({
    queryKey: ["group", groupId],
    queryFn: () => api.groups.get(groupId),
  });

  const { data: expenses } = useQuery({
    queryKey: ["expenses", groupId],
    queryFn: () => api.expenses.list(groupId),
  });

  const { data: balances } = useQuery({
    queryKey: ["balances", groupId],
    queryFn: () => api.balances.get(groupId),
  });

  const { data: suggestions } = useQuery({
    queryKey: ["settlements", "suggest", groupId],
    queryFn: () => api.settlements.suggest(groupId),
    enabled: !!groupId,
  });

  const { data: settlementList } = useQuery({
    queryKey: ["settlements", groupId],
    queryFn: () => api.settlements.list(groupId),
    enabled: !!groupId,
  });

  const createSettlement = useMutation({
    mutationFn: (data: { fromUserId: string; toUserId: string; amount: number }) =>
      api.settlements.create({
        groupId,
        fromUserId: data.fromUserId,
        toUserId: data.toUserId,
        amount: data.amount,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["balances", groupId] });
      queryClient.invalidateQueries({ queryKey: ["settlements", groupId] });
      queryClient.invalidateQueries({ queryKey: ["settlements", "suggest", groupId] });
      setSettlementFrom("");
      setSettlementTo("");
      setSettlementAmount("");
    },
  });

  const members = group?.members ?? [];
  const membersById = Object.fromEntries(members.map((m: { userId: string; name: string | null; email: string }) => [m.userId, m]));
  const userBalance = balances?.find((b: { userId: string }) => b.userId === userId);

  const shareUrl = typeof window !== "undefined" ? `${window.location.origin}/join/${group?.inviteCode ?? ""}` : "";
  const copyLink = () => {
    if (shareUrl) navigator.clipboard.writeText(shareUrl);
  };

  const recordSuggestion = (from: string, to: string, amount: number) => {
    createSettlement.mutate({ fromUserId: from, toUserId: to, amount });
  };

  const submitSettlement = (e: React.FormEvent) => {
    e.preventDefault();
    const amount = Number.parseFloat(settlementAmount);
    if (!settlementFrom || !settlementTo || Number.isNaN(amount) || amount <= 0) return;
    createSettlement.mutate({
      fromUserId: settlementFrom,
      toUserId: settlementTo,
      amount,
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            {group?.name || "Loading..."}
          </h1>
          {group?.description && (
            <p className="mt-2 text-gray-600 dark:text-gray-400">{group.description}</p>
          )}
        </div>
        <Link href={`/groups/${groupId}/settings`}>
          <Button variant="outline" size="sm">
            <Settings className="h-4 w-4 mr-1" />
            Settings
          </Button>
        </Link>
      </div>

      {/* Members + Invite code & share */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Members
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {members.length > 0 && (
            <ul className="flex flex-wrap gap-2">
              {members.map((m: { userId: string; name: string | null; email: string }) => (
                <li
                  key={m.userId}
                  className="rounded-full bg-gray-100 px-3 py-1 text-sm dark:bg-gray-700"
                >
                  {memberName(m)}
                </li>
              ))}
            </ul>
          )}
          {group?.inviteCode && (
            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-gray-200 dark:border-gray-700">
              <span className="text-sm text-gray-600 dark:text-gray-400">Invite code:</span>
              <code className="rounded bg-gray-100 px-2 py-1 text-sm dark:bg-gray-700">
                {group.inviteCode}
              </code>
              <Button variant="outline" size="sm" onClick={copyLink}>
                <Copy className="h-3 w-3 mr-1" />
                Copy link
              </Button>
              <a
                href={`mailto:?subject=Join ${group?.name}&body=Join with this link: ${shareUrl}`}
                className="inline-flex items-center text-sm text-blue-600 dark:text-blue-400"
              >
                <Share2 className="h-3 w-3 mr-1" />
                Share by email
              </a>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Your balance */}
      {userBalance !== undefined && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <DollarSign className="h-5 w-5" />
              Your Balance
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div
              className={`text-2xl font-bold ${
                userBalance.amount < 0
                  ? "text-red-600"
                  : userBalance.amount > 0
                    ? "text-green-600"
                    : "text-gray-600"
              }`}
            >
              {userBalance.amount < 0
                ? `You owe $${Math.abs(userBalance.amount).toFixed(2)}`
                : userBalance.amount > 0
                  ? `You are owed $${userBalance.amount.toFixed(2)}`
                  : "Settled up!"}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Who owes whom */}
      {balances && balances.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Who owes whom</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-1 text-sm">
              {balances.map((b: { userId: string; amount: number }) => {
                const name = membersById[b.userId] ? memberName(membersById[b.userId]) : b.userId;
                if (b.amount === 0) return null;
                return (
                  <li key={b.userId}>
                    {b.amount > 0
                      ? `${name} is owed $${b.amount.toFixed(2)}`
                      : `${name} owes $${Math.abs(b.amount).toFixed(2)}`}
                  </li>
                );
              })}
            </ul>
          </CardContent>
        </Card>
      )}

      {/* Suggested settlements */}
      {suggestions && suggestions.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Suggested settlements</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {suggestions.map(
              (
                s: { fromUserId: string; toUserId: string; amount: number },
                i: number
              ) => {
                const fromName = membersById[s.fromUserId]
                  ? memberName(membersById[s.fromUserId])
                  : s.fromUserId;
                const toName = membersById[s.toUserId]
                  ? memberName(membersById[s.toUserId])
                  : s.toUserId;
                const isMe = s.fromUserId === userId;
                return (
                  <div
                    key={`${s.fromUserId}-${s.toUserId}-${i}`}
                    className="flex items-center justify-between rounded-lg border border-gray-200 p-2 dark:border-gray-700"
                  >
                    <span className="text-sm">
                      {fromName} → {toName}: ${s.amount.toFixed(2)}
                    </span>
                    {isMe && (
                      <Button
                        size="sm"
                        onClick={() =>
                          recordSuggestion(s.fromUserId, s.toUserId, s.amount)
                        }
                        disabled={createSettlement.isPending}
                      >
                        Record
                      </Button>
                    )}
                  </div>
                );
              }
            )}
          </CardContent>
        </Card>
      )}

      {/* Record settlement (manual) */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <UserPlus className="h-5 w-5" />
            Record settlement
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={submitSettlement} className="space-y-3">
            <div>
              <label htmlFor="settlement-from" className="block text-sm font-medium mb-1">From (payer)</label>
              <select
                id="settlement-from"
                className="w-full rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2"
                value={settlementFrom}
                onChange={(e) => setSettlementFrom(e.target.value)}
              >
                <option value="">Select</option>
                {members.map((m: { userId: string; name: string | null; email: string }) => (
                  <option key={m.userId} value={m.userId}>
                    {memberName(m)}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="settlement-to" className="block text-sm font-medium mb-1">To (receiver)</label>
              <select
                id="settlement-to"
                className="w-full rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2"
                value={settlementTo}
                onChange={(e) => setSettlementTo(e.target.value)}
              >
                <option value="">Select</option>
                {members.map((m: { userId: string; name: string | null; email: string }) => (
                  <option key={m.userId} value={m.userId}>
                    {memberName(m)}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="settlement-amount" className="block text-sm font-medium mb-1">Amount</label>
              <input
                id="settlement-amount"
                type="number"
                step="0.01"
                min="0"
                className="w-full rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2"
                value={settlementAmount}
                onChange={(e) => setSettlementAmount(e.target.value)}
              />
            </div>
            <Button type="submit" disabled={createSettlement.isPending}>
              Record settlement
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Settlement history */}
      {settlementList && settlementList.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Settlement history</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2 text-sm">
              {settlementList.map(
                (s: {
                  id: string;
                  fromUserId: string;
                  toUserId: string;
                  amount: string;
                  createdAt: string;
                }) => {
                  const fromName = membersById[s.fromUserId]
                    ? memberName(membersById[s.fromUserId])
                    : s.fromUserId;
                  const toName = membersById[s.toUserId]
                    ? memberName(membersById[s.toUserId])
                    : s.toUserId;
                  return (
                    <li key={s.id} className="flex justify-between">
                      <span>
                        {fromName} → {toName}: ${Number(s.amount).toFixed(2)}
                      </span>
                      <span className="text-gray-500">
                        {format(new Date(s.createdAt), "MMM d, yyyy")}
                      </span>
                    </li>
                  );
                }
              )}
            </ul>
          </CardContent>
        </Card>
      )}

      {/* Expenses List */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5" />
            Expenses
          </CardTitle>
          <Link href="/expenses/new">
            <Button size="sm">Add Expense</Button>
          </Link>
        </CardHeader>
        <CardContent>
          {expenses && expenses.length > 0 ? (
            <div className="space-y-3">
              {expenses.map((expense: { id: string; description: string; date: string; amount: number; category?: string }) => (
                <Link key={expense.id} href={`/expenses/${expense.id}`}>
                  <div className="rounded-lg border border-gray-200 p-4 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="font-semibold">{expense.description}</h3>
                        <p className="text-sm text-gray-500">
                          {format(new Date(expense.date), "MMM d, yyyy")}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold">${expense.amount.toFixed(2)}</p>
                        {expense.category && (
                          <p className="text-xs text-gray-500">{expense.category}</p>
                        )}
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <p className="text-gray-500">No expenses yet.</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
