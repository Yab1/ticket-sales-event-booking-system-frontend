"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import { useQuery } from "@tanstack/react-query";

import { DeskHeader, DeskLink, StatusPill } from "@/components/desk/desk-ui";
import { fetchEvents } from "@/lib/api/loaders";
import { listResults } from "@/lib/api/ticketing";
import { formatDateOnly, organizerEventPath } from "@/lib/catalog";

export default function OrganizerEventsPage() {
  const eventsQuery = useQuery({
    queryKey: ["events", "organizer-all"],
    queryFn: () => fetchEvents({ limit: 100, offset: 0 }),
  });
  const events = listResults(eventsQuery.data ?? []);

  return (
    <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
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

      {eventsQuery.isLoading ? (
        <p className="mt-10 text-sm text-white/55">Loading events...</p>
      ) : events.length === 0 ? (
        <div className="mt-10 rounded-[1.5rem] border border-dashed border-white/15 bg-[#1A1D24]/60 px-6 py-14 text-center">
          <p className="text-lg font-semibold">No events yet</p>
          <p className="mt-2 text-sm text-white/55">Start with a draft and one ticket type.</p>
          <div className="mt-6">
            <DeskLink href="/organizer/events/new" tone="solid">
              Create event
            </DeskLink>
          </div>
        </div>
      ) : (
        <div className="mt-10 grid gap-3">
          {events.map((event) => (
            <Link
              key={event.id}
              href={organizerEventPath(event)}
              className="group flex flex-col gap-4 rounded-[1.5rem] border border-white/10 bg-[#1A1D24] px-5 py-5 transition hover:border-amber-300/35 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0">
                <p className="text-[11px] font-medium tracking-[0.18em] text-amber-300/80 uppercase">
                  {event.reference_id}
                </p>
                <h2 className="mt-2 truncate text-xl font-bold tracking-tight">{event.title}</h2>
                <p className="mt-2 text-sm text-white/55">
                  {formatDateOnly(event.starts_at)} · {event.venue}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-3">
                <StatusPill
                  label={event.status}
                  tone={
                    event.status === "published"
                      ? "good"
                      : event.status === "cancelled"
                        ? "bad"
                        : "neutral"
                  }
                />
                <span className="inline-flex items-center gap-1 text-sm text-white/45 group-hover:text-amber-300">
                  Manage
                  <ArrowUpRight className="h-4 w-4" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </main>
  );
}
