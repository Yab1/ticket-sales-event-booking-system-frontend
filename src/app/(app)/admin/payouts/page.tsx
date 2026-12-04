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

  return (
    <main className="mx-auto max-w-4xl px-4 py-12">
      <DeskHeader
        eyebrow="Administrator"
        title="Payout requests"
        description="Approve or reject a request. The ledger is not updated yet."
        actions={<DeskLink href="/admin">Dashboard</DeskLink>}
      />
      <div className="mt-8 rounded-3xl border border-white/10 bg-white/5 p-5">
        <PayoutTable initial={listResults(payoutsQuery.data ?? [])} />
      </div>
    </main>
  );
}
