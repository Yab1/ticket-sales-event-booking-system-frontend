"use client";

import { useState } from "react";
import { toast } from "sonner";

import { useQuery, useQueryClient } from "@tanstack/react-query";

import { DeskHeader, DeskLink, DeskPanel, StatusPill } from "@/components/desk/desk-ui";
import { TeamAccountForm } from "@/components/desk/sample-forms";
import { ApiError, api } from "@/lib/api/client";
import { endpoints } from "@/lib/api/endpoints";
import { fetchPosAccounts, fetchScannerAccounts } from "@/lib/api/loaders";
import { type StaffAccount, listResults } from "@/lib/api/ticketing";

function TeamTable({
  kind,
  rows,
}: {
  kind: "POS" | "Scanner";
  rows: StaffAccount[];
}) {
  const queryClient = useQueryClient();
  const [busyId, setBusyId] = useState<string | null>(null);

  async function toggleActive(account: StaffAccount) {
    setBusyId(account.id);
    try {
      await api(
        kind === "POS"
          ? endpoints.ticketing.posAccountUpdate(account.id)
          : endpoints.ticketing.scannerAccountUpdate(account.id),
        {
          method: "PATCH",
          body: { is_active: !account.is_active },
        }
      );
      toast.success(
        account.is_active
          ? `${kind} account deactivated`
          : `${kind} account activated`
      );
      await queryClient.invalidateQueries({
        queryKey: [kind === "POS" ? "pos-accounts" : "scanner-accounts"],
      });
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "Update failed");
    } finally {
      setBusyId(null);
    }
  }

  if (rows.length === 0) {
    return (
      <p className="text-sm text-white/55">
        No {kind === "POS" ? "point-of-sale" : "scanner"} accounts yet.
      </p>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="text-white/45">
          <tr>
            <th className="py-2 pr-4 text-[11px] font-medium tracking-[0.14em] uppercase">
              Account
            </th>
            <th className="py-2 pr-4 text-[11px] font-medium tracking-[0.14em] uppercase">
              Status
            </th>
            <th className="py-2 text-[11px] font-medium tracking-[0.14em] uppercase" />
          </tr>
        </thead>
        <tbody>
          {rows.map((account) => (
            <tr key={account.id} className="border-t border-white/10">
              <td className="py-3 pr-4">
                <p className="font-medium">{account.username}</p>
                <p className="text-xs text-white/50">{account.email}</p>
              </td>
              <td className="py-3 pr-4">
                <StatusPill
                  label={account.is_active ? "active" : "inactive"}
                  tone={account.is_active ? "good" : "bad"}
                />
              </td>
              <td className="py-3 text-right">
                <button
                  type="button"
                  disabled={busyId === account.id}
                  onClick={() => void toggleActive(account)}
                  className="rounded-full border border-white/15 px-3 py-1.5 text-xs transition hover:border-amber-300/50 hover:bg-amber-300 hover:text-black disabled:opacity-40"
                >
                  {busyId === account.id
                    ? "Saving..."
                    : account.is_active
                      ? "Deactivate"
                      : "Activate"}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function OrganizerTeamPage() {
  const posAccountsQuery = useQuery({
    queryKey: ["pos-accounts"],
    queryFn: fetchPosAccounts,
  });
  const scannerAccountsQuery = useQuery({
    queryKey: ["scanner-accounts"],
    queryFn: fetchScannerAccounts,
  });
  const posAccounts = listResults(posAccountsQuery.data ?? []);
  const scannerAccounts = listResults(scannerAccountsQuery.data ?? []);

  return (
    <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <DeskHeader
        eyebrow="Organizer"
        title="Team"
        description="Create POS and scanner accounts for your events. Deactivate someone to cut off access without deleting history."
        actions={<DeskLink href="/organizer">Dashboard</DeskLink>}
      />
      <div className="mt-10 grid gap-4 lg:grid-cols-2">
        <DeskPanel title={`Point of sale (${posAccounts.length})`}>
          {posAccountsQuery.isLoading ? (
            <p className="text-sm text-white/55">Loading...</p>
          ) : (
            <TeamTable kind="POS" rows={posAccounts} />
          )}
          <div className="mt-6 border-t border-white/10 pt-6">
            <TeamAccountForm kind="POS" />
          </div>
        </DeskPanel>
        <DeskPanel title={`Scanners (${scannerAccounts.length})`}>
          {scannerAccountsQuery.isLoading ? (
            <p className="text-sm text-white/55">Loading...</p>
          ) : (
            <TeamTable kind="Scanner" rows={scannerAccounts} />
          )}
          <div className="mt-6 border-t border-white/10 pt-6">
            <TeamAccountForm kind="Scanner" />
          </div>
        </DeskPanel>
      </div>
    </main>
  );
}
