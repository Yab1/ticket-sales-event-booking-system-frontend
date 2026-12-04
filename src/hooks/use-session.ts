"use client";

import { useQuery } from "@tanstack/react-query";

import { endpoints } from "@/lib/api/endpoints";
import type { Session } from "@/lib/auth/types";

async function loadSession(): Promise<Session | null> {
  const response = await fetch(endpoints.session, {
    credentials: "include",
    cache: "no-store",
  });

  if (response.status === 401) {
    return null;
  }

  if (!response.ok) {
    throw new Error("Failed to load session");
  }

  return (await response.json()) as Session;
}

export function useSession() {
  return useQuery({
    queryKey: ["session"],
    queryFn: loadSession,
    staleTime: 60_000,
    retry: false,
  });
}
