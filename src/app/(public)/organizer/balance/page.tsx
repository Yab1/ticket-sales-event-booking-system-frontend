"use client";

import { useQuery } from "@tanstack/react-query";

import {
  DeskHeader,
  DeskLink,
  DeskPanel,
  DeskTable,
  StatGrid,
  StatusPill,
} from "@/components/desk/desk-ui";
import {
  PayoutAccountsEditor,
  PayoutRequestForm,
} from "@/components/desk/sample-forms";
import {
  fetchBalance,
  fetchPayoutAccounts,
  fetchPayouts,
} from "@/lib/api/loaders";
import { listResults } from "@/lib/api/ticketing";
import { formatDateTime, formatEtb } from "@/lib/catalog";

export default function OrganizerBalancePage() {
  const balanceQuery = useQuery({
    queryKey: ["balance"],
    queryFn: fetchBalance,
  });
  const payoutsQuery = useQuery({
    queryKey: ["payouts", "organizer"],
    queryFn: () => fetchPayouts({ limit: 100, offset: 0 }),
  });
  const accountsQuery = useQuery({
    queryKey: ["payout-accounts"],
    queryFn: fetchPayoutAccounts,
  });
  const payouts = listResults(payoutsQuery.data ?? []);
  const accounts = listResults(accountsQuery.data ?? []);

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <DeskHeader
        eyebrow="Organizer"
        title="Balance"
        description="Available balance is what you can request. Rejected payouts never reduce it."
        actions={<DeskLink href="/organizer">Dashboard</DeskLink>}
      />

      <div className="mt-10">
        <StatGrid
          items={[
            {
              label: "Ledger",
              value: formatEtb(balanceQuery.data?.ledger ?? "0.00"),
            },
            {
              label: "Available",
              value: formatEtb(balanceQuery.data?.available ?? "0.00"),
            },
            { label: "Payouts", value: String(payouts.length) },
            {
              label: "Pending",
              value: String(
                payouts.filter((row) => row.status === "pending").length
              ),
            },
          ]}
        />
      </div>

      <div className="mt-8 grid gap-4 lg:grid-cols-[0.9fr_1.1fr]">
        <DeskPanel title="Request payout">
          <PayoutRequestForm
            available={balanceQuery.data?.available ?? "0.00"}
          />
        </DeskPanel>
        <DeskPanel title="Payout history">
          {payoutsQuery.isLoading ? (
            <p className="text-sm text-white/55">Loading payouts...</p>
          ) : (
            <DeskTable
              empty="No payout requests yet."
              headers={["Reference", "Amount", "Requested", "Status"]}
              rows={payouts.map((row) => [
                <span
                  key={`${row.id}-ref`}
                  className="font-medium text-amber-300/90"
                >
                  {row.reference_id}
                </span>,
                <span
                  key={`${row.id}-amount`}
                  className="font-semibold text-amber-300"
                >
                  {formatEtb(row.amount)}
                </span>,
                formatDateTime(row.created_at),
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
          )}
        </DeskPanel>
      </div>

      <div className="mt-6">
        <DeskPanel title="Payout accounts">
          {accountsQuery.isLoading ? (
            <p className="text-sm text-white/55">Loading accounts...</p>
          ) : (
            <PayoutAccountsEditor accounts={accounts} />
          )}
        </DeskPanel>
      </div>
    </main>
  );
}
