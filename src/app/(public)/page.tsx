"use client";

import Link from "next/link";

import { useQueries, useQuery } from "@tanstack/react-query";
import { CalendarDays, Clock3, MapPin } from "lucide-react";

import { EventCard } from "@/components/site/event-card";
import { EventCatalog } from "@/components/site/event-catalog";
import { fetchEvents, fetchTicketTypes } from "@/lib/api/loaders";
import { listResults } from "@/lib/api/ticketing";
import {
  eventPath,
  formatDateOnly,
  formatEtb,
  formatTimeOnly,
  fromPrice,
  mediaUrl,
  soldOut,
} from "@/lib/catalog";

export default function HomePage() {
  const eventsQuery = useQuery({
    queryKey: ["events", "published-home"],
    queryFn: () => fetchEvents({ status: "published", limit: 12, offset: 0 }),
  });

  const events = listResults(eventsQuery.data ?? []);
  const ticketQueries = useQueries({
    queries: events.map((event) => ({
      queryKey: ["ticket-types", event.id],
      queryFn: () => fetchTicketTypes(event.id),
      enabled: events.length > 0,
    })),
  });

  const eventCards = events.map((event, index) => {
    const tickets = listResults(ticketQueries[index]?.data ?? []);
    return {
      event,
      fromPrice: fromPrice(tickets),
      soldOut: soldOut(tickets),
    };
  });

  const hero = eventCards[0];
  const featured = eventCards.slice(0, 4);
  const cover = hero ? mediaUrl(hero.event.cover_image) : null;

  if (eventsQuery.isLoading) {
    return (
      <main className="mx-auto max-w-7xl px-4 py-16">
        <p className="text-sm text-white/60">Loading events...</p>
      </main>
    );
  }

  return (
    <main>
      {hero ? (
        <section className="relative bg-[#0A0A0A]">
          <div className="relative h-[56vh] w-full overflow-hidden md:h-[68vh]">
            {cover ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={cover}
                alt={hero.event.title}
                className="absolute inset-0 h-full w-full object-cover object-top"
              />
            ) : (
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,#f59e0b33,#111827_70%)]" />
            )}
            <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#0A0A0A]/35 to-[#0A0A0A]" />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#0A0A0A] to-transparent" />

            <div className="absolute inset-x-0 bottom-0 z-10 mx-auto max-w-7xl px-5 pb-10 md:px-10 md:pb-14 lg:px-16">
              <div className="max-w-4xl">
                <p className="text-xs font-medium tracking-[0.22em] text-amber-300/85 uppercase">
                  {hero.event.category}
                </p>
                <h1 className="mt-3 text-4xl leading-tight font-bold tracking-tight sm:text-5xl md:text-6xl">
                  {hero.event.title}
                </h1>
                <p className="mt-4 max-w-2xl text-sm leading-relaxed text-white/70 md:text-base">
                  {hero.event.description}
                </p>
                <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3 text-sm text-white/85">
                  <span className="inline-flex items-center gap-1.5">
                    <CalendarDays className="h-4 w-4 shrink-0 text-amber-300/80" />
                    {formatDateOnly(hero.event.starts_at)}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Clock3 className="h-4 w-4 shrink-0 text-amber-300/80" />
                    {formatTimeOnly(hero.event.starts_at)} –{" "}
                    {formatTimeOnly(hero.event.ends_at)}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="h-4 w-4 shrink-0 text-amber-300/80" />
                    {hero.event.venue}
                  </span>
                </div>
                <div className="mt-8">
                  <p className="text-[11px] tracking-[0.2em] text-white/45 uppercase">
                    From
                  </p>
                  <div className="mt-1 flex flex-wrap items-center gap-5">
                    <p className="text-3xl font-bold tracking-tight text-amber-300 md:text-4xl">
                      {hero.fromPrice !== null
                        ? formatEtb(hero.fromPrice)
                        : "Soon"}
                    </p>
                    <Link
                      href={eventPath(hero.event)}
                      className="inline-flex h-12 items-center rounded-full bg-white px-7 text-sm font-semibold text-black transition hover:bg-amber-300"
                    >
                      Get tickets
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      ) : (
        <section className="mx-auto max-w-7xl px-4 py-16">
          <p className="text-sm text-white/60">No published events yet.</p>
        </section>
      )}

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-medium tracking-[0.2em] text-amber-300/80 uppercase">
              Featured
            </p>
            <h2 className="mt-2 text-2xl font-bold md:text-3xl">
              Don&apos;t miss out
            </h2>
          </div>
          <Link
            href="/events"
            className="text-sm text-white/55 transition hover:text-amber-300"
          >
            View all
          </Link>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {featured.map(({ event, fromPrice: price, soldOut: isSoldOut }) => (
            <EventCard
              key={event.id}
              event={event}
              fromPrice={price}
              isSoldOut={isSoldOut}
            />
          ))}
        </div>
      </section>

      <EventCatalog events={eventCards} />
    </main>
  );
}
