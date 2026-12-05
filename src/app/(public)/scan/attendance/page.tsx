"use client";

import { useQuery } from "@tanstack/react-query";

import {
  DeskHeader,
  DeskLink,
  DeskTable,
  StatusPill,
} from "@/components/desk/desk-ui";
import { fetchCheckIns } from "@/lib/api/loaders";
import { listResults } from "@/lib/api/ticketing";
import { formatDateTime } from "@/lib/catalog";

export default function AttendancePage() {
  const checkInsQuery = useQuery({
    queryKey: ["check-ins"],
    queryFn: fetchCheckIns,
  });
  const rows = listResults(checkInsQuery.data ?? []);

  return (
    <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <DeskHeader
        eyebrow="Scanner"
        title="Attendance"
        description="Recent successful check-ins for events assigned to this scanner."
        actions={
          <DeskLink href="/scan" tone="solid">
            Scan ticket
          </DeskLink>
        }
      />

      <div className="mt-10">
        {checkInsQuery.isLoading ? (
          <p className="text-sm text-white/55">Loading attendance...</p>
        ) : (
          <DeskTable
            empty="No check-ins recorded yet."
            headers={["When", "Event", "Ticket", "Result"]}
            rows={rows.map((row) => [
              formatDateTime(row.checked_in_at),
              <div key={`${row.id}-event`}>
                <p className="font-medium">{row.event_title}</p>
                <p className="text-xs text-amber-300/80">
                  {row.event_reference_id}
                </p>
              </div>,
              <span
                key={`${row.id}-ticket`}
                className="font-medium text-amber-300/90"
              >
                {row.ticket_reference_id}
              </span>,
              <StatusPill
                key={`${row.id}-status`}
                label="Accepted"
                tone="good"
              />,
            ])}
          />
        )}
      </div>
    </main>
  );
}
