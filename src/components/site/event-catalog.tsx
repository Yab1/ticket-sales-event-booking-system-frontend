"use client";

import { useMemo, useState } from "react";

import { EventCard } from "@/components/site/event-card";
import { type ApiEvent } from "@/lib/catalog";

type EventCatalogItem = {
  event: ApiEvent;
  fromPrice?: number | null;
  soldOut?: boolean;
};

export function EventCatalog({ events }: { events: EventCatalogItem[] }) {
  const [category, setCategory] = useState<string>("All");
  const [query, setQuery] = useState("");

  const categories = useMemo(
    () => [...new Set(events.map(({ event }) => event.category))].sort(),
    [events]
  );

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return events.filter(({ event }) => {
      const matchesCategory = category === "All" || event.category === category;
      const matchesQuery =
        needle.length === 0 ||
        event.title.toLowerCase().includes(needle) ||
        event.venue.toLowerCase().includes(needle);
      return matchesCategory && matchesQuery;
    });
  }, [category, events, query]);

  return (
    <section id="all" className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium tracking-[0.2em] text-amber-300/80 uppercase">
            Browse
          </p>
          <h2 className="mt-2 text-2xl font-bold md:text-3xl">All events</h2>
        </div>
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search events"
          className="h-10 w-full rounded-full border border-white/15 bg-white/5 px-4 text-sm outline-none placeholder:text-white/40 focus:border-amber-300/50 focus:ring-1 focus:ring-amber-300/40 sm:max-w-xs"
        />
      </div>
      <div className="mt-5 flex gap-2 overflow-x-auto pb-2">
        {["All", ...categories].map((item) => {
          const active = category === item;
          return (
            <button
              key={item}
              type="button"
              onClick={() => setCategory(item)}
              className={`h-8 shrink-0 rounded-full px-3 text-sm transition ${
                active
                  ? "bg-amber-300 font-medium text-black"
                  : "border border-white/15 text-white/75 hover:border-amber-300/40 hover:text-white"
              }`}
            >
              {item}
            </button>
          );
        })}
      </div>
      {visible.length === 0 ? (
        <p className="mt-10 text-sm text-white/60">
          No events match that search.
        </p>
      ) : (
        <div className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map(({ event, fromPrice, soldOut }) => (
            <EventCard
              key={event.id}
              event={event}
              fromPrice={fromPrice}
              isSoldOut={soldOut}
              variant="catalog"
            />
          ))}
        </div>
      )}
    </section>
  );
}
