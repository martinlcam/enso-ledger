"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { useRouter } from "next/navigation";
import { useApi } from "@/lib/api-client";
import { Card, CardContent, CardHeader, CardTitle } from "@enso-ledger/ui";
import { Input } from "@enso-ledger/ui";
import { Button } from "@enso-ledger/ui";

export interface CreateGroupFormValues {
  name: string;
  description?: string;
  currency: string;
}

export function CreateGroupForm() {
  const api = useApi();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { register, handleSubmit, formState: { errors } } = useForm<CreateGroupFormValues>({
    defaultValues: { currency: "USD" },
  });

  const mutation = useMutation({
    mutationFn: (data: CreateGroupFormValues) => api.groups.create(data),
    onSuccess: (createdGroup: { id?: string }) => {
      queryClient.invalidateQueries({ queryKey: ["groups"] });
      if (createdGroup?.id) {
        router.push(`/groups/${createdGroup.id}`);
      }
    },
  });

  return (
    <Card className="max-w-lg">
      <CardHeader>
        <CardTitle>Create New Group</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit((data) => mutation.mutate(data))} className="space-y-4">
          {mutation.isError && (
            <p className="text-sm text-red-600 dark:text-red-400">
              {mutation.error instanceof Error ? mutation.error.message : "Failed to create group"}
            </p>
          )}
          <div>
            <label htmlFor="create-group-name" className="mb-2 block text-sm font-medium">
              Group Name
            </label>
            <Input
              id="create-group-name"
              {...register("name", { required: "Name is required" })}
              placeholder="e.g., Roommates"
            />
            {errors.name && (
              <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.name.message}</p>
            )}
          </div>
          <div>
            <label htmlFor="create-group-desc" className="mb-2 block text-sm font-medium">
              Description (optional)
            </label>
            <Input
              id="create-group-desc"
              {...register("description")}
              placeholder="e.g., Apartment expenses"
            />
          </div>
          <div>
            <label htmlFor="create-group-currency" className="mb-2 block text-sm font-medium">
              Currency
            </label>
            <Input
              id="create-group-currency"
              {...register("currency")}
              placeholder="USD"
            />
          </div>
          <div className="flex gap-2 pt-2">
            <Button type="submit" disabled={mutation.isPending}>
              {mutation.isPending ? "Creating..." : "Create Group"}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => router.back()}
            >
              Cancel
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
