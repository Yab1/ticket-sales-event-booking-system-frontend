import { DeskHeader, DeskLink, DeskPanel, DeskTable } from "@/components/desk/desk-ui";
import { TeamAccountForm } from "@/components/desk/sample-forms";
import { posAccounts, scannerAccounts } from "@/lib/sample-desk";
import { definePageMetadata } from "@/lib/seo";

export const generateMetadata = definePageMetadata({
  title: "Team",
  description: "POS and scanner accounts.",
});

export default function OrganizerTeamPage() {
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
              account.name,
              account.email,
              account.assigned.join(", "),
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
              account.name,
              account.email,
              account.assigned.join(", "),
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
