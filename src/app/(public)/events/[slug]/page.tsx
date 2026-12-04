"use client";

import { use, useMemo } from "react";

import { useQuery } from "@tanstack/react-query";

import { TicketPicker } from "@/components/events/ticket-picker";
import { Poster } from "@/components/site/site-frame";
import { fetchEvent, fetchTicketTypes } from "@/lib/api/loaders";
import { listResults } from "@/lib/api/ticketing";
import { eventIdFromSlug, eventTone, formatDateOnly, formatTimeOnly } from "@/lib/catalog";

export default function EventPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const eventId = eventIdFromSlug(slug);
  const eventQuery = useQuery({
    queryKey: ["event", eventId],
    queryFn: () => fetchEvent(eventId),
  });
  const ticketTypesQuery = useQuery({
    queryKey: ["ticket-types", eventId],
    queryFn: () => fetchTicketTypes(eventId),
    enabled: Boolean(eventId),
  });

  const event = eventQuery.data;
  const ticketTypes = useMemo(
    () => listResults(ticketTypesQuery.data ?? []),
    [ticketTypesQuery.data]
  );

  if (!event) {
    return (
      <main className="mx-auto max-w-6xl px-4 py-12">
        <p className="text-sm text-white/60">Loading event...</p>
      </main>
    );
  }

  return (
    <main className="mx-auto grid max-w-6xl gap-10 px-4 py-10 lg:grid-cols-[1.1fr_0.9fr]">
      <div>
        <Poster tone={eventTone(event.id)} title={event.category} className="aspect-[4/5] rounded-[2rem]" />
        <p className="mt-8 text-xs tracking-[0.2em] text-white/50 uppercase">{event.category}</p>
        <h1 className="mt-2 text-4xl font-medium tracking-tight">{event.title}</h1>
        <p className="mt-3 text-white/70">
          {formatDateOnly(event.starts_at)} · {formatTimeOnly(event.starts_at)} -{" "}
          {formatTimeOnly(event.ends_at)}
        </p>
        <h2 className="mt-10 text-lg font-medium">About this event</h2>
        <p className="mt-2 max-w-xl text-white/70">{event.description}</p>
        <h2 className="mt-8 text-lg font-medium">Location</h2>
        <p className="mt-2 text-white/70">{event.venue}</p>
      </div>
      <TicketPicker event={event} tickets={ticketTypes} />
    </main>
  );
}
