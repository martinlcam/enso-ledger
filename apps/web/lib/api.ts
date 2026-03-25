"use server";

import { createGroupSchema, createExpenseSchema, createSettlementSchema } from "@enso-ledger/api-types";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3002";

async function fetchWithAuth(url: string, options: RequestInit = {}) {
  // Server-side: get session and pass user ID in header
  const { auth } = await import("@/lib/auth/config");
  const session = await auth();
  
  const headers = {
    "Content-Type": "application/json",
    ...(session?.user?.id && { "x-user-id": session.user.id }),
    ...options.headers,
  };

  const response = await fetch(url, {
    ...options,
    headers,
    credentials: "include",
  });

  if (!response.ok) {
    throw new Error(`API Error: ${response.statusText}`);
  }

  return response.json();
}

export const api = {
  groups: {
    list: () => fetchWithAuth(`${API_BASE}/groups`),
    get: (id: string) => fetchWithAuth(`${API_BASE}/groups/${id}`),
    create: (data: unknown) =>
      fetchWithAuth(`${API_BASE}/groups`, {
        method: "POST",
        body: JSON.stringify(createGroupSchema.parse(data)),
      }),
    join: (inviteCode: string) =>
      fetchWithAuth(`${API_BASE}/groups/join`, {
        method: "POST",
        body: JSON.stringify({ inviteCode }),
      }),
  },
  expenses: {
    list: (groupId?: string) => {
      const url = groupId ? `${API_BASE}/expenses?groupId=${groupId}` : `${API_BASE}/expenses`;
      return fetchWithAuth(url);
    },
    get: (id: string) => fetchWithAuth(`${API_BASE}/expenses/${id}`),
    create: (data: unknown) =>
      fetchWithAuth(`${API_BASE}/expenses`, {
        method: "POST",
        body: JSON.stringify(createExpenseSchema.parse(data)),
      }),
  },
  settlements: {
    list: (groupId?: string) => {
      const url = groupId ? `${API_BASE}/settlements?groupId=${groupId}` : `${API_BASE}/settlements`;
      return fetchWithAuth(url);
    },
    create: (data: unknown) =>
      fetchWithAuth(`${API_BASE}/settlements`, {
        method: "POST",
        body: JSON.stringify(createSettlementSchema.parse(data)),
      }),
    suggest: (groupId: string) =>
      fetchWithAuth(`${API_BASE}/settlements/suggest?groupId=${groupId}`),
  },
  balances: {
    get: (groupId?: string) => {
      const url = groupId ? `${API_BASE}/balances?groupId=${groupId}` : `${API_BASE}/balances`;
      return fetchWithAuth(url);
    },
  },
};
