"use client";

import Link from "next/link";

import { useQuery } from "@tanstack/react-query";

import { DeskHeader, DeskLink, DeskTable, StatusPill } from "@/components/desk/desk-ui";
import { fetchEvents } from "@/lib/api/loaders";
import { listResults } from "@/lib/api/ticketing";
import { eventPath, formatDateOnly } from "@/lib/catalog";

export default function OrganizerEventsPage() {
  const eventsQuery = useQuery({
    queryKey: ["events", "organizer-all"],
    queryFn: () => fetchEvents({ limit: 100, offset: 0 }),
  });
  const events = listResults(eventsQuery.data ?? []);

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
          headers={["Event", "Date", "Status", "Venue", "Reference", ""]}
          rows={events.map((event) => [
            event.title,
            formatDateOnly(event.starts_at),
            <StatusPill
              key={`${event.id}-status`}
              label={event.status}
              tone={
                event.status === "published"
                  ? "good"
                  : event.status === "cancelled"
                    ? "bad"
                    : "neutral"
              }
            />,
            event.venue,
            event.reference_id,
            <Link
              key={`${event.id}-link`}
              href={`/organizer/events/${event.id}`}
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
