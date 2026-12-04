import { DeskHeader, DeskLink } from "@/components/desk/desk-ui";
import { PayoutTable } from "@/components/desk/sample-forms";
import { definePageMetadata } from "@/lib/seo";

export const generateMetadata = definePageMetadata({
  title: "Admin payouts",
  description: "Approve or reject organizer payout requests.",
});

export default function AdminPayoutsPage() {
  return (
    <main className="mx-auto max-w-4xl px-4 py-12">
      <DeskHeader
        eyebrow="Administrator"
        title="Payout requests"
        description="Approve or reject a request. The ledger is not updated yet."
        actions={<DeskLink href="/admin">Dashboard</DeskLink>}
      />
      <div className="mt-8 rounded-3xl border border-white/10 bg-white/5 p-5">
        <PayoutTable />
      </div>
    </main>
  );
}
