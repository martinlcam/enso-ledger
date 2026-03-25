"use client";

import React, { createContext, useContext, useMemo } from "react";
import { useSession } from "next-auth/react";
import { createGroupSchema, createExpenseSchema, createSettlementSchema } from "@enso-ledger/api-types";

// All API routes live in apps/api controllers (TSOA codegen). Web calls API with x-user-id.
const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3002";
const API_PREFIX = API_BASE;

function createApi(getUserId: () => string | null) {
  async function fetchWithAuth(url: string, options: RequestInit = {}) {
    const userId = getUserId();
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      ...(options.headers as Record<string, string>),
    };
    if (API_BASE && userId) {
      headers["x-user-id"] = userId;
    }

    const response = await fetch(url, {
      ...options,
      headers,
      credentials: API_BASE ? "include" : "include",
    });

    if (!response.ok) {
      const text = await response.text();
      throw new Error(text || response.statusText);
    }

    return response.json();
  }

  return {
    friends: {
      list: () => fetchWithAuth(`${API_PREFIX}/friends`),
    },
    groups: {
      list: () => fetchWithAuth(`${API_PREFIX}/groups`),
      get: (id: string) => fetchWithAuth(`${API_PREFIX}/groups/${id}`),
      create: (data: unknown) =>
        fetchWithAuth(`${API_PREFIX}/groups`, {
          method: "POST",
          body: JSON.stringify(createGroupSchema.parse(data)),
        }),
      join: (inviteCode: string) =>
        fetchWithAuth(`${API_PREFIX}/groups/join`, {
          method: "POST",
          body: JSON.stringify({ inviteCode }),
        }),
      invite: (groupId: string, email: string) =>
        fetchWithAuth(`${API_PREFIX}/groups/${groupId}/invite`, {
          method: "POST",
          body: JSON.stringify({ email }),
        }),
      update: (id: string, data: { name?: string; description?: string; currency?: string }) =>
        fetchWithAuth(`${API_PREFIX}/groups/${id}`, {
          method: "PATCH",
          body: JSON.stringify(data),
        }),
    },
    expenses: {
      list: (groupId?: string) => {
        const url = groupId ? `${API_PREFIX}/expenses?groupId=${groupId}` : `${API_PREFIX}/expenses`;
        return fetchWithAuth(url);
      },
      get: (id: string) => fetchWithAuth(`${API_PREFIX}/expenses/${id}`),
      create: (data: unknown) =>
        fetchWithAuth(`${API_PREFIX}/expenses`, {
          method: "POST",
          body: JSON.stringify(createExpenseSchema.parse(data)),
        }),
    },
    settlements: {
      list: (groupId?: string) => {
        const url = groupId ? `${API_PREFIX}/settlements?groupId=${groupId}` : `${API_PREFIX}/settlements`;
        return fetchWithAuth(url);
      },
      create: (data: unknown) =>
        fetchWithAuth(`${API_PREFIX}/settlements`, {
          method: "POST",
          body: JSON.stringify(createSettlementSchema.parse(data)),
        }),
      suggest: (groupId: string) =>
        fetchWithAuth(`${API_PREFIX}/settlements/suggest?groupId=${groupId}`),
    },
    balances: {
      get: (groupId?: string) => {
        const url = groupId ? `${API_PREFIX}/balances?groupId=${groupId}` : `${API_PREFIX}/balances`;
        return fetchWithAuth(url);
      },
    },
  };
}

export type Api = ReturnType<typeof createApi>;

const ApiContext = createContext<Api | null>(null);

export function ApiProvider({ children }: { children: React.ReactNode }) {
  const { data: session } = useSession();
  const api = useMemo(
    () => createApi(() => session?.user?.id ?? null),
    [session?.user?.id]
  );
  return React.createElement(ApiContext.Provider, { value: api }, children);
}

export function useApi(): Api {
  const api = useContext(ApiContext);
  if (!api) throw new Error("useApi must be used within ApiProvider");
  return api;
}

/** For use only when API is same-origin (Next.js route handlers) and no session on client; prefer useApi() */
export const api = createApi(() => null);
