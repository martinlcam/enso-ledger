"use client";

import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useApi } from "@/lib/api-client";
import { Card, CardContent, CardHeader, CardTitle, Button } from "@enso-ledger/ui";
import { useState } from "react";

export function JoinGroupContent({ inviteCode }: { inviteCode: string }) {
  const api = useApi();
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);

  const mutation = useMutation({
    mutationFn: () => api.groups.join(inviteCode),
    onSuccess: (data) => {
      router.push(`/groups/${data.group.id}`);
    },
    onError: (err: Error) => {
      setError(err.message || "Failed to join group");
    },
  });

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Join Group</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm text-gray-600 dark:text-gray-400">
          You've been invited to join a group with code: <strong>{inviteCode}</strong>
        </p>
        {error && <p className="text-sm text-red-600">{error}</p>}
        <Button
          onClick={() => mutation.mutate()}
          disabled={mutation.isPending}
          className="w-full"
        >
          {mutation.isPending ? "Joining..." : "Join Group"}
        </Button>
      </CardContent>
    </Card>
  );
}
