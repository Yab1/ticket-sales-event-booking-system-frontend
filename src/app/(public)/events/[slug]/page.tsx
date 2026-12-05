"use client";

import { use, useMemo } from "react";

import { useQuery } from "@tanstack/react-query";
import { CalendarDays, Clock3, MapPin, Share2, Users } from "lucide-react";
import { toast } from "sonner";

import { TicketPicker } from "@/components/events/ticket-picker";
import { fetchEvent, fetchTicketTypes } from "@/lib/api/loaders";
import { listResults } from "@/lib/api/ticketing";
import {
  eventIdFromSlug,
  formatDateOnly,
  formatTimeOnly,
  mediaUrl,
} from "@/lib/catalog";

function ageForCategory(category: string) {
  if (category === "concert") {
    return "Ages 18+";
  }
  if (category === "sports") {
    return "All ages";
  }
  return "All ages";
}

export default function EventPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = use(params);
  const eventKey = eventIdFromSlug(slug);
  const eventQuery = useQuery({
    queryKey: ["event", eventKey],
    queryFn: () => fetchEvent(eventKey),
    enabled: Boolean(eventKey),
  });
  const event = eventQuery.data;
  const ticketTypesQuery = useQuery({
    queryKey: ["ticket-types", event?.id],
    queryFn: () => fetchTicketTypes(event!.id),
    enabled: Boolean(event?.id),
  });
  const ticketTypes = useMemo(
    () => listResults(ticketTypesQuery.data ?? []),
    [ticketTypesQuery.data]
  );

  async function shareEvent() {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title: event?.title, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      toast.success("Event link copied");
    } catch {
      toast.error("Could not share this event");
    }
  }

  if (eventQuery.isError) {
    return (
      <main className="mx-auto max-w-7xl px-4 py-16">
        <p className="text-sm text-white/60">This event could not be loaded.</p>
      </main>
    );
  }

  if (!event) {
    return (
      <main className="mx-auto max-w-7xl px-4 py-16">
        <p className="text-sm text-white/60">Loading event...</p>
      </main>
    );
  }

  const cover = mediaUrl(event.cover_image);

  return (
    <main>
      <section className="relative bg-[#0A0A0A]">
        <div className="relative h-[58vh] w-full overflow-hidden md:h-[75vh]">
          {cover ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={cover}
              alt={`${event.title} - Event banner`}
              className="absolute inset-0 h-full w-full object-cover object-top"
            />
          ) : (
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,#f59e0b33,#111827_70%)]" />
          )}

          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#0A0A0A]/35 to-[#0A0A0A]" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#0A0A0A] to-transparent md:h-40" />

          <div className="absolute top-4 right-4 z-10 flex items-center gap-2 md:top-8 md:right-10">
            <button
              type="button"
              onClick={() => void shareEvent()}
              aria-label="Share event"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-black/30 text-white backdrop-blur-sm transition hover:bg-black/50"
            >
              <Share2 className="h-4 w-4" />
            </button>
          </div>

          <div className="absolute right-0 bottom-0 left-0 z-10 px-5 pb-8 md:px-10 md:pb-12 lg:px-16 lg:pb-14">
            <p className="mb-3 text-xs font-medium tracking-[0.22em] text-amber-300/85 uppercase">
              {event.category}
            </p>
            <h1 className="max-w-5xl text-3xl leading-tight font-bold text-white sm:text-4xl md:text-5xl lg:text-6xl">
              {event.title}
            </h1>
            <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3 text-sm text-white/90">
              <span className="inline-flex items-center gap-1.5">
                <CalendarDays className="h-4 w-4 shrink-0 text-amber-300/80" />
                {formatDateOnly(event.starts_at)}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock3 className="h-4 w-4 shrink-0 text-amber-300/80" />
                {formatTimeOnly(event.starts_at)} –{" "}
                {formatTimeOnly(event.ends_at)}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-4 w-4 shrink-0 text-amber-300/80" />
                {event.venue}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Users className="h-4 w-4 shrink-0 text-amber-300/80" />
                {ageForCategory(event.category)}
              </span>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 md:py-16 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-3 lg:gap-14">
          <div className="space-y-12 lg:col-span-2">
            <div>
              <h2 className="mb-4 text-2xl font-bold">About This Event</h2>
              <div className="space-y-4 leading-relaxed whitespace-pre-line text-white/65">
                <p>{event.description}</p>
              </div>
            </div>

            <div>
              <h2 className="mb-4 text-2xl font-bold">Location</h2>
              <div className="flex items-start gap-4 rounded-2xl border border-white/10 bg-[#1A1D24] p-5 shadow-sm">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white/10">
                  <MapPin className="h-5 w-5 text-amber-300" />
                </span>
                <div>
                  <p className="font-semibold">{event.venue}</p>
                  <p className="mt-1 text-sm text-white/50">
                    Arrive a little early so entry stays smooth.
                  </p>
                </div>
              </div>
            </div>

            <div>
              <h2 className="mb-4 text-2xl font-bold">Organizer</h2>
              <div className="flex items-center gap-4 rounded-2xl border border-white/10 bg-[#1A1D24] p-5 shadow-sm">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-amber-300 text-lg font-bold text-black">
                  E
                </div>
                <div>
                  <p className="font-semibold">Event Organizer</p>
                  <p className="text-sm text-white/50">
                    Verified host on this platform
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-1">
            <TicketPicker event={event} tickets={ticketTypes} />
          </div>
        </div>
      </section>
    </main>
  );
}
