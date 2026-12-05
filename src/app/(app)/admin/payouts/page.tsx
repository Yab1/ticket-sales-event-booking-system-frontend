"use client";

import { useQuery } from "@tanstack/react-query";

import { DeskHeader, DeskLink } from "@/components/desk/desk-ui";
import { PayoutTable } from "@/components/desk/sample-forms";
import { fetchPayouts } from "@/lib/api/loaders";
import { listResults } from "@/lib/api/ticketing";

export default function AdminPayoutsPage() {
  const payoutsQuery = useQuery({
    queryKey: ["payouts", "admin"],
    queryFn: () => fetchPayouts({ limit: 100, offset: 0 }),
  });
  const payouts = listResults(payoutsQuery.data ?? []);

  return (
    <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <DeskHeader
        eyebrow="Administrator"
        title="Payout requests"
        description="Approve or reject organizer withdrawals against their payable balance."
        actions={<DeskLink href="/admin">Dashboard</DeskLink>}
      />

      {payoutsQuery.isLoading ? (
        <p className="mt-10 text-sm text-white/55">Loading payouts...</p>
      ) : (
        <div className="mt-10">
          <PayoutTable initial={payouts} />
        </div>
      )}
    </main>
  );
}
