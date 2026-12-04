"use client";

import Link from "next/link";

import { useQueries, useQuery } from "@tanstack/react-query";

import { EventCard } from "@/components/site/event-card";
import { EventCatalog } from "@/components/site/event-catalog";
import { Poster } from "@/components/site/site-frame";
import { fetchEvents, fetchTicketTypes } from "@/lib/api/loaders";
import { listResults } from "@/lib/api/ticketing";
import {
  eventPath,
  eventTone,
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

  return (
    <main>
      {hero ? (
        <section className="mx-auto grid max-w-6xl items-end gap-8 px-4 py-8 lg:grid-cols-[1.2fr_0.8fr] lg:py-12">
          <Poster
            tone={eventTone(hero.event.id)}
            title={hero.event.category}
            imageUrl={mediaUrl(hero.event.cover_image)}
            className="min-h-[28rem] rounded-[2rem]"
          />
          <div className="pb-2">
            <p className="text-xs tracking-[0.2em] text-white/50 uppercase">{hero.event.category}</p>
            <h1 className="mt-3 text-5xl font-medium tracking-tight sm:text-6xl">{hero.event.title}</h1>
            <p className="mt-4 max-w-md text-white/70">{hero.event.description}</p>
            <p className="mt-6 text-sm text-white/50">From</p>
            <p className="text-3xl">
              {hero.fromPrice !== null ? formatEtb(hero.fromPrice) : "Tickets unavailable"}
            </p>
            <dl className="mt-6 space-y-1 text-sm text-white/70">
              <div>{formatDateOnly(hero.event.starts_at)}</div>
              <div>{`${formatTimeOnly(hero.event.starts_at)} - ${formatTimeOnly(hero.event.ends_at)}`}</div>
              <div>{hero.event.venue}</div>
              <div className="uppercase">{hero.event.status}</div>
            </dl>
            <Link
              href={eventPath(hero.event)}
              className="mt-8 inline-flex h-12 items-center rounded-full bg-white px-6 text-sm font-medium text-black"
            >
              Get tickets
            </Link>
          </div>
        </section>
      ) : null}

      <section className="mx-auto max-w-6xl px-4 py-8">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-2xl font-medium">Don&apos;t miss out</h2>
          <Link href="/events" className="text-sm text-white/60">
            View all
          </Link>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {featured.map(({ event, fromPrice: price, soldOut: isSoldOut }) => (
            <EventCard key={event.id} event={event} fromPrice={price} isSoldOut={isSoldOut} />
          ))}
        </div>
      </section>

      <EventCatalog events={eventCards} />
    </main>
  );
}
