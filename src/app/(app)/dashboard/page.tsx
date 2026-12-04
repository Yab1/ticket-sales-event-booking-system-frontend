"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

import { useSession } from "@/hooks/use-session";

const roleTargets: Record<string, string> = {
  administrator: "/admin",
  admin: "/admin",
  organizer: "/organizer",
  attendee: "/bookings",
  pos: "/pos",
  scanner: "/scan",
};

export default function DashboardPage() {
  const router = useRouter();
  const { data, isLoading } = useSession();

  useEffect(() => {
    const role = data?.user.role;
    if (!role) {
      return;
    }

    router.replace(roleTargets[role] ?? "/events");
  }, [data?.user.role, router]);

  return (
    <main className="mx-auto max-w-3xl px-4 py-12">
      <p className="text-sm text-white/60">
        {isLoading ? "Opening your dashboard..." : "Redirecting..."}
      </p>
    </main>
  );
}
