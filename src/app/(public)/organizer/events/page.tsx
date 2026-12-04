import Link from "next/link";

import { DeskHeader, DeskLink, DeskTable, StatusPill } from "@/components/desk/desk-ui";
import { money, organizerEvents } from "@/lib/sample-desk";
import { definePageMetadata } from "@/lib/seo";

export const generateMetadata = definePageMetadata({
  title: "Organizer events",
  description: "Manage your events.",
});

export default function OrganizerEventsPage() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-12">
      <DeskHeader
        eyebrow="Organizer"
        title="Events"
        description="Create drafts, publish nights, and cancel when a show cannot run."
        actions={
          <>
            <DeskLink href="/organizer">Dashboard</DeskLink>
            <DeskLink href="/organizer/events/new" tone="solid">
              Create event
            </DeskLink>
          </>
        }
      />
      <div className="mt-8 rounded-3xl border border-white/10 bg-white/5 p-5">
        <DeskTable
          headers={["Event", "Date", "Status", "Sold", "Gross", ""]}
          rows={organizerEvents.map((event) => [
            event.title,
            event.dateLabel,
            <StatusPill
              key={`${event.slug}-status`}
              label={event.status}
              tone={
                event.status === "Published"
                  ? "good"
                  : event.status === "Cancelled"
                    ? "bad"
                    : "neutral"
              }
            />,
            `${event.sold}/${event.capacity}`,
            money(event.grossEtb),
            <Link
              key={`${event.slug}-link`}
              href={`/organizer/events/${event.slug}`}
              className="underline"
            >
              Manage
            </Link>,
          ])}
        />
      </div>
    </main>
  );
}
