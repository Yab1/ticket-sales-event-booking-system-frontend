"use client";

import { useQuery } from "@tanstack/react-query";

import { DeskHeader, DeskLink, DeskTable, StatusPill } from "@/components/desk/desk-ui";
import { fetchCheckIns } from "@/lib/api/loaders";
import { listResults } from "@/lib/api/ticketing";

export default function AttendancePage() {
  const checkInsQuery = useQuery({
    queryKey: ["check-ins"],
    queryFn: fetchCheckIns,
  });
  const rows = listResults(checkInsQuery.data ?? []);

  return (
    <main className="mx-auto max-w-4xl px-4 py-12">
      <DeskHeader
        eyebrow="Scanner"
        title="Attendance"
        description="Recent validation results for events assigned to this scanner."
        actions={
          <DeskLink href="/scan" tone="solid">
            Scan ticket
          </DeskLink>
        }
      />
      <div className="mt-8 rounded-3xl border border-white/10 bg-white/5 p-5">
        <DeskTable
          headers={["When", "Code", "Event", "Ticket", "Result"]}
          rows={rows.map((row) => [
            row.checked_in_at,
            row.ticket_id,
            row.event_id,
            row.scanner_account_id,
            <StatusPill
              key={row.id}
              label="Accepted"
              tone="good"
            />,
          ])}
        />
      </div>
    </main>
  );
}
