"use client";

import { useQuery } from "@tanstack/react-query";

import { DeskHeader, DeskLink } from "@/components/desk/desk-ui";
import { OrganizerApprovalTable } from "@/components/desk/sample-forms";
import { fetchOrganizers } from "@/lib/api/loaders";
import { listResults } from "@/lib/api/ticketing";

export default function AdminOrganizersPage() {
  const organizersQuery = useQuery({
    queryKey: ["organizers", "pending"],
    queryFn: () => fetchOrganizers({ status: "pending", limit: 100, offset: 0 }),
  });

  return (
    <main className="mx-auto max-w-4xl px-4 py-12">
      <DeskHeader
        eyebrow="Administrator"
        title="Organizer requests"
        description="Approve a host before they can publish events or sell tickets."
        actions={<DeskLink href="/admin">Dashboard</DeskLink>}
      />
      <div className="mt-8 rounded-3xl border border-white/10 bg-white/5 p-5">
        <OrganizerApprovalTable initial={listResults(organizersQuery.data ?? [])} />
      </div>
    </main>
  );
}
