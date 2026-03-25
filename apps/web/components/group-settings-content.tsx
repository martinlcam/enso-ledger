"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useApi } from "@/lib/api-client";
import { Card, CardContent, CardHeader, CardTitle, Button } from "@enso-ledger/ui";

export function GroupSettingsContent({
  groupId,
}: {
  groupId: string;
}) {
  const api = useApi();
  const router = useRouter();
  const queryClient = useQueryClient();

  const { data: group, isLoading } = useQuery({
    queryKey: ["group", groupId],
    queryFn: () => api.groups.get(groupId),
  });

  const updateGroup = useMutation({
    mutationFn: (data: { name?: string; description?: string; currency?: string }) =>
      api.groups.update(groupId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["group", groupId] });
      queryClient.invalidateQueries({ queryKey: ["groups"] });
      router.push(`/groups/${groupId}`);
    },
  });

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const name = (form.elements.namedItem("name") as HTMLInputElement)?.value?.trim();
    const description = (form.elements.namedItem("description") as HTMLInputElement)?.value?.trim() || undefined;
    const currency = (form.elements.namedItem("currency") as HTMLInputElement)?.value?.trim() || undefined;
    if (name !== undefined) {
      updateGroup.mutate({ name, description, currency });
    }
  };

  if (isLoading || !group) {
    return <div className="text-gray-500">Loading...</div>;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Group settings</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="name" className="block text-sm font-medium mb-1">
              Name
            </label>
            <input
              id="name"
              name="name"
              type="text"
              defaultValue={group.name}
              className="w-full rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2"
              required
            />
          </div>
          <div>
            <label htmlFor="description" className="block text-sm font-medium mb-1">
              Description (optional)
            </label>
            <textarea
              id="description"
              name="description"
              rows={2}
              defaultValue={group.description ?? ""}
              className="w-full rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2"
            />
          </div>
          <div>
            <label htmlFor="currency" className="block text-sm font-medium mb-1">
              Currency
            </label>
            <input
              id="currency"
              name="currency"
              type="text"
              defaultValue={group.currency ?? "USD"}
              placeholder="USD"
              className="w-full rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2"
            />
          </div>
          <div className="flex gap-2">
            <Button type="submit" disabled={updateGroup.isPending}>
              Save
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => router.push(`/groups/${groupId}`)}
            >
              Cancel
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
