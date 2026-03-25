"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useApi } from "@/lib/api-client";
import { Card, CardContent, CardHeader, CardTitle, Button } from "@enso-ledger/ui";
import { Plus, Users, LogIn } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

export function GroupsContent() {
  const api = useApi();
  const queryClient = useQueryClient();
  const [joinCode, setJoinCode] = useState("");
  const [joinError, setJoinError] = useState<string | null>(null);

  const { data: groups, isLoading } = useQuery({
    queryKey: ["groups"],
    queryFn: () => api.groups.list(),
  });

  const joinGroup = useMutation({
    mutationFn: (code: string) => api.groups.join(code),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["groups"] });
      setJoinCode("");
      setJoinError(null);
    },
    onError: (err: Error) => {
      setJoinError(err.message || "Failed to join");
    },
  });

  const handleJoin = (e: React.FormEvent) => {
    e.preventDefault();
    const code = joinCode.trim();
    if (!code) return;
    joinGroup.mutate(code);
  };

  if (isLoading && groups === undefined) {
    return <div className="text-gray-500">Loading...</div>;
  }

  return (
    <div className="space-y-4">
      {/* Join by invite code (Phase 2.2) */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <LogIn className="h-5 w-5" />
            Join with invite code
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleJoin} className="flex gap-2">
            <input
              type="text"
              placeholder="Enter code"
              className="flex-1 rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2 text-sm"
              value={joinCode}
              onChange={(e) => setJoinCode(e.target.value)}
            />
            <Button type="submit" disabled={joinGroup.isPending}>
              Join
            </Button>
          </form>
          {joinError && (
            <p className="mt-2 text-sm text-red-600 dark:text-red-400">{joinError}</p>
          )}
        </CardContent>
      </Card>

      <Link href="/groups/new" className="block">
        <Button className="w-full">
          <Plus className="mr-2 h-4 w-4" />
          Create New Group
        </Button>
      </Link>

      {groups && groups.length > 0 ? (
        <div className="space-y-3">
          {groups.map((group: { id: string; name: string; description: string | null }) => (
            <Link key={group.id} href={`/groups/${group.id}`}>
              <Card className="transition hover:shadow-lg">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Users className="h-5 w-5" />
                    {group.name}
                  </CardTitle>
                </CardHeader>
                {group.description && (
                  <CardContent>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {group.description}
                    </p>
                  </CardContent>
                )}
              </Card>
            </Link>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="py-8 text-center">
            <p className="text-gray-500">No groups yet. Create one to get started!</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
