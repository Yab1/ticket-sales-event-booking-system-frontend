import { DeskHeader, DeskLink } from "@/components/desk/desk-ui";
import { OrganizerApprovalTable } from "@/components/desk/sample-forms";
import { definePageMetadata } from "@/lib/seo";

export const generateMetadata = definePageMetadata({
  title: "Organizer approvals",
  description: "Approve or reject organizer registration requests.",
});

export default function AdminOrganizersPage() {
  return (
    <main className="mx-auto max-w-4xl px-4 py-12">
      <DeskHeader
        eyebrow="Administrator"
        title="Organizer requests"
        description="Approve a host before they can publish events or sell tickets."
        actions={<DeskLink href="/admin">Dashboard</DeskLink>}
      />
      <div className="mt-8 rounded-3xl border border-white/10 bg-white/5 p-5">
        <OrganizerApprovalTable />
      </div>
    </main>
  );
}
