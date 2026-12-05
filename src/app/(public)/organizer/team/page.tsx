"use client";

import { useState } from "react";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import {
  DeskHeader,
  DeskLink,
  DeskPanel,
  DeskTable,
  StatusPill,
} from "@/components/desk/desk-ui";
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
        account.is_active ? "Account deactivated" : "Account activated"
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

  return (
    <DeskTable
      empty={`No ${kind === "POS" ? "POS" : "scanner"} accounts yet.`}
      headers={["Account", "Status", ""]}
      rows={rows.map((account) => [
        <div key={`${account.id}-meta`}>
          <p className="font-medium">{account.username}</p>
          <p className="text-xs text-white/50">{account.email}</p>
        </div>,
        <StatusPill
          key={`${account.id}-status`}
          label={account.is_active ? "active" : "inactive"}
          tone={account.is_active ? "good" : "bad"}
        />,
        <button
          key={`${account.id}-action`}
          type="button"
          disabled={busyId === account.id}
          onClick={() => void toggleActive(account)}
          className="rounded-full border border-white/15 px-3 py-1.5 text-xs font-medium transition hover:border-amber-300/50 hover:bg-amber-300 hover:text-black disabled:opacity-40"
        >
          {busyId === account.id
            ? "Saving..."
            : account.is_active
              ? "Deactivate"
              : "Activate"}
        </button>,
      ])}
    />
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
        description="Add one staff login at a time. Pick POS or scanner, then deactivate later if you need to cut access."
        actions={<DeskLink href="/organizer">Dashboard</DeskLink>}
      />

      <div className="mt-10 grid gap-4 lg:grid-cols-[1.05fr_0.95fr]">
        <DeskPanel title="Staff roster">
          <div className="space-y-8">
            <div>
              <p className="mb-3 text-[11px] tracking-[0.16em] text-white/40 uppercase">
                Point of sale · {posAccounts.length}
              </p>
              {posAccountsQuery.isLoading ? (
                <p className="text-sm text-white/55">Loading...</p>
              ) : (
                <TeamTable kind="POS" rows={posAccounts} />
              )}
            </div>
            <div>
              <p className="mb-3 text-[11px] tracking-[0.16em] text-white/40 uppercase">
                Scanners · {scannerAccounts.length}
              </p>
              {scannerAccountsQuery.isLoading ? (
                <p className="text-sm text-white/55">Loading...</p>
              ) : (
                <TeamTable kind="Scanner" rows={scannerAccounts} />
              )}
            </div>
          </div>
        </DeskPanel>

        <DeskPanel title="Add staff account">
          <TeamAccountForm />
        </DeskPanel>
      </div>
    </main>
  );
}
