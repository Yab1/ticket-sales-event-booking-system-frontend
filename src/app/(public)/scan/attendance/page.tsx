import { DeskHeader, DeskLink, DeskTable, StatusPill } from "@/components/desk/desk-ui";
import { attendanceRows } from "@/lib/sample-desk";
import { definePageMetadata } from "@/lib/seo";

export const generateMetadata = definePageMetadata({
  title: "Attendance",
  description: "Check-in records for assigned events.",
});

export default function AttendancePage() {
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
          rows={attendanceRows.map((row) => [
            row.at,
            row.code,
            row.eventTitle,
            row.ticketName,
            <StatusPill
              key={row.id}
              label={row.result}
              tone={
                row.result === "Accepted"
                  ? "good"
                  : row.result === "Already used"
                    ? "warn"
                    : "bad"
              }
            />,
          ])}
        />
      </div>
    </main>
  );
}
