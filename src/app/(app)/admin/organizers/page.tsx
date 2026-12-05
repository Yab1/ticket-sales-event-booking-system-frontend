"use client";

import { useQuery } from "@tanstack/react-query";

import { DeskHeader, DeskLink } from "@/components/desk/desk-ui";
import { OrganizerApprovalTable } from "@/components/desk/sample-forms";
import { fetchOrganizers } from "@/lib/api/loaders";
import { listResults } from "@/lib/api/ticketing";

export default function AdminOrganizersPage() {
  const organizersQuery = useQuery({
    queryKey: ["organizers", "pending"],
    queryFn: () =>
      fetchOrganizers({ status: "pending", limit: 100, offset: 0 }),
  });
  const organizers = listResults(organizersQuery.data ?? []);

  return (
    <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <DeskHeader
        eyebrow="Administrator"
        title="Organizer requests"
        description="Approve a host before they can publish events or sell tickets."
        actions={<DeskLink href="/admin">Dashboard</DeskLink>}
      />

      {organizersQuery.isLoading ? (
        <p className="mt-10 text-sm text-white/55">Loading requests...</p>
      ) : (
        <div className="mt-10">
          <OrganizerApprovalTable initial={organizers} />
        </div>
      )}
    </main>
  );
}
