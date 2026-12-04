"use client";

import { useQuery } from "@tanstack/react-query";

import { DeskHeader, DeskLink, DeskPanel, DeskTable } from "@/components/desk/desk-ui";
import { TeamAccountForm } from "@/components/desk/sample-forms";
import { fetchPosAccounts, fetchScannerAccounts } from "@/lib/api/loaders";
import { listResults } from "@/lib/api/ticketing";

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
    <main className="mx-auto max-w-5xl px-4 py-12">
      <DeskHeader
        eyebrow="Organizer"
        title="Team"
        description="Create POS and scanner accounts, then assign them to events."
        actions={<DeskLink href="/organizer">Dashboard</DeskLink>}
      />
      <div className="mt-8 grid gap-4 lg:grid-cols-2">
        <DeskPanel title="Point of sale">
          <DeskTable
            headers={["Name", "Email", "Assigned"]}
            rows={posAccounts.map((account) => [
              account.username,
              account.email,
              String(account.is_active),
            ])}
          />
          <div className="mt-6">
            <TeamAccountForm kind="POS" />
          </div>
        </DeskPanel>
        <DeskPanel title="Scanners">
          <DeskTable
            headers={["Name", "Email", "Assigned"]}
            rows={scannerAccounts.map((account) => [
              account.username,
              account.email,
              String(account.is_active),
            ])}
          />
          <div className="mt-6">
            <TeamAccountForm kind="Scanner" />
          </div>
        </DeskPanel>
      </div>
    </main>
  );
}
