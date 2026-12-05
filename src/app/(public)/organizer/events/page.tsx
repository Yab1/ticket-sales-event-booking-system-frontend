"use client";

import Link from "next/link";

import { useQuery } from "@tanstack/react-query";
import { ArrowUpRight } from "lucide-react";

import { DeskHeader, DeskLink, StatusPill } from "@/components/desk/desk-ui";
import { fetchEvents } from "@/lib/api/loaders";
import { listResults } from "@/lib/api/ticketing";
import { formatDateOnly, mediaUrl, organizerEventPath } from "@/lib/catalog";

export default function OrganizerEventsPage() {
  const eventsQuery = useQuery({
    queryKey: ["events", "organizer-all"],
    queryFn: () => fetchEvents({ limit: 100, offset: 0 }),
  });
  const events = listResults(eventsQuery.data ?? []);

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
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
          <p className="mt-2 text-sm text-white/55">
            Start with a draft and one ticket type.
          </p>
          <div className="mt-6">
            <DeskLink href="/organizer/events/new" tone="solid">
              Create event
            </DeskLink>
          </div>
        </div>
      ) : (
        <div className="mt-10 grid gap-4">
          {events.map((event) => {
            const cover = mediaUrl(event.cover_image);

            return (
              <Link
                key={event.id}
                href={organizerEventPath(event)}
                className="group grid overflow-hidden rounded-[1.5rem] border border-white/10 bg-[#1A1D24] transition hover:border-amber-300/35 hover:bg-[#1f232c] md:grid-cols-[12rem_1fr]"
              >
                <div className="relative min-h-36 overflow-hidden bg-black/30 md:min-h-full">
                  {cover ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={cover}
                      alt={event.title}
                      className="absolute inset-0 h-full w-full object-cover object-top transition duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,#f59e0b33,#111827_70%)]" />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#1A1D24] via-transparent to-transparent md:bg-gradient-to-l" />
                </div>

                <div className="flex flex-col justify-between gap-5 p-5 md:flex-row md:items-center md:p-6">
                  <div className="min-w-0">
                    <p className="text-[11px] font-medium tracking-[0.18em] text-amber-300/80 uppercase">
                      {event.reference_id}
                    </p>
                    <h2 className="mt-2 truncate text-xl font-bold tracking-tight md:text-2xl">
                      {event.title}
                    </h2>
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
                            : "warn"
                      }
                    />
                    <span className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-black transition group-hover:bg-amber-300">
                      Manage
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </main>
  );
}
