"use client";

import { useQuery } from "@tanstack/react-query";
import { useApi } from "@/lib/api-client";
import { Card, CardContent } from "@enso-ledger/ui";
import { format } from "date-fns";

export function ActivityContent() {
  const api = useApi();
  const { data: expenses } = useQuery({
    queryKey: ["expenses"],
    queryFn: () => api.expenses.list(),
    refetchInterval: 30_000,
  });

  const { data: settlements } = useQuery({
    queryKey: ["settlements"],
    queryFn: () => api.settlements.list(),
    refetchInterval: 30_000,
  });

  // Combine and sort activities
  const activities = [
    ...(expenses || []).map((exp: any) => ({
      type: "expense",
      ...exp,
      date: new Date(exp.createdAt),
    })),
    ...(settlements || []).map((set: any) => ({
      type: "settlement",
      ...set,
      date: new Date(set.createdAt),
    })),
  ].sort((a, b) => b.date.getTime() - a.date.getTime());

  return (
    <div className="space-y-3">
      {activities.length > 0 ? (
        activities.map((activity, idx) => (
          <Card key={idx}>
            <CardContent className="py-4">
              {activity.type === "expense" ? (
                <div>
                  <p className="font-semibold">
                    Expense: {activity.description} - ${activity.amount}
                  </p>
                  <p className="text-sm text-gray-500">
                    {format(activity.date, "MMM d, yyyy 'at' h:mm a")}
                  </p>
                </div>
              ) : (
                <div>
                  <p className="font-semibold">
                    Settlement: ${activity.amount}
                  </p>
                  <p className="text-sm text-gray-500">
                    {format(activity.date, "MMM d, yyyy 'at' h:mm a")}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        ))
      ) : (
        <Card>
          <CardContent className="py-8 text-center">
            <p className="text-gray-500">No activity yet.</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
