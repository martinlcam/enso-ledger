"use client";

import { useQuery } from "@tanstack/react-query";
import { useApi } from "@/lib/api-client";
import { Card, CardContent, CardHeader, CardTitle, Button } from "@enso-ledger/ui";
import { Users, UserCircle, TrendingUp, TrendingDown, Plus } from "lucide-react";
import Link from "next/link";

export function DashboardContent({ userId }: { userId: string }) {
  const api = useApi();
  const { data: friends } = useQuery({
    queryKey: ["friends"],
    queryFn: () => api.friends.list(),
  });
  const { data: balances } = useQuery({
    queryKey: ["balances"],
    queryFn: () => api.balances.get(),
  });

  const { data: groups } = useQuery({
    queryKey: ["groups"],
    queryFn: () => api.groups.list(),
  });

  const totalOwed = balances?.filter((b: { userId: string; amount: number }) => 
    b.userId === userId && b.amount < 0
  ).reduce((sum: number, b: { amount: number }) => sum + Math.abs(b.amount), 0) || 0;

  const totalOwedToMe = balances?.filter((b: { userId: string; amount: number }) => 
    b.userId === userId && b.amount > 0
  ).reduce((sum: number, b: { amount: number }) => sum + b.amount, 0) || 0;

  return (
    <div className="space-y-6">
      {/* Balance Cards */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-sm font-medium">You Owe</CardTitle>
            <TrendingDown className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              ${totalOwed.toFixed(2)}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-sm font-medium">Owed to You</CardTitle>
            <TrendingUp className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              ${totalOwedToMe.toFixed(2)}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Friends list (Phase 2.1) – people you share groups with */}
      {friends && friends.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <UserCircle className="h-5 w-5" />
              People you share with
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {friends.map((f: { userId: string; name: string | null; email: string }) => (
                <span
                  key={f.userId}
                  className="rounded-full bg-gray-100 px-3 py-1 text-sm dark:bg-gray-700"
                >
                  {f.name || f.email}
                </span>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Groups List */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0">
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Your Groups
          </CardTitle>
          <Link href="/groups?create=1">
            <Button size="sm" variant={groups && groups.length > 0 ? "outline" : "default"}>
              <Plus className="mr-1 h-4 w-4" />
              {groups && groups.length > 0 ? "New group" : "Create group"}
            </Button>
          </Link>
        </CardHeader>
        <CardContent>
          {groups && groups.length > 0 ? (
            <div className="space-y-2">
              {groups.map((group: { id: string; name: string }) => (
                <a
                  key={group.id}
                  href={`/groups/${group.id}`}
                  className="block rounded-lg border border-gray-200 p-4 transition hover:bg-gray-50 dark:border-gray-700 dark:hover:bg-gray-800"
                >
                  <h3 className="font-semibold">{group.name}</h3>
                </a>
              ))}
            </div>
          ) : (
            <div className="rounded-lg border border-dashed border-gray-300 p-6 text-center dark:border-gray-600">
              <p className="mb-4 text-gray-500">No groups yet. Create one to start sharing expenses.</p>
              <Link href="/groups?create=1">
                <Button>
                  <Plus className="mr-2 h-4 w-4" />
                  Create your first group
                </Button>
              </Link>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
