"use client";

import { useQuery } from "@tanstack/react-query";

import { DeskHeader, DeskLink, DeskPanel, DeskTable, StatusPill, StatGrid } from "@/components/desk/desk-ui";
import { PayoutRequestForm } from "@/components/desk/sample-forms";
import { fetchBalance, fetchPayouts } from "@/lib/api/loaders";
import { listResults } from "@/lib/api/ticketing";
import { formatEtb } from "@/lib/catalog";

export default function OrganizerBalancePage() {
  const balanceQuery = useQuery({
    queryKey: ["balance"],
    queryFn: fetchBalance,
  });
  const payoutsQuery = useQuery({
    queryKey: ["payouts", "organizer"],
    queryFn: () => fetchPayouts({ limit: 100, offset: 0 }),
  });
  const payouts = listResults(payoutsQuery.data ?? []);

  return (
    <main className="mx-auto max-w-4xl px-4 py-12">
      <DeskHeader
        eyebrow="Organizer"
        title="Balance"
        description="Available balance is what can be requested. Rejected payouts never reduce it."
        actions={<DeskLink href="/organizer">Dashboard</DeskLink>}
      />
      <div className="mt-8">
        <StatGrid
          items={[
            { label: "Ledger", value: formatEtb(balanceQuery.data?.ledger ?? "0.00") },
            { label: "Available", value: formatEtb(balanceQuery.data?.available ?? "0.00") },
            { label: "Payouts", value: String(payouts.length) },
            {
              label: "Pending",
              value: String(payouts.filter((row) => row.status === "pending").length),
            },
          ]}
        />
      </div>
      <div className="mt-8 grid gap-4 lg:grid-cols-[0.9fr_1.1fr]">
        <DeskPanel title="Request payout">
          <PayoutRequestForm available={balanceQuery.data?.available ?? "0.00"} />
        </DeskPanel>
        <DeskPanel title="Payout history">
          <DeskTable
            headers={["Amount", "Requested", "Status"]}
            rows={payouts.map((row) => [
              formatEtb(row.amount),
              row.created_at,
              <StatusPill
                key={row.id}
                label={row.status}
                tone={
                  row.status === "approved"
                    ? "good"
                    : row.status === "rejected"
                      ? "bad"
                      : "warn"
                }
              />,
            ])}
          />
        </DeskPanel>
      </div>
    </main>
  );
}
