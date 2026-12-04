import Link from "next/link";

import { EventCard } from "@/components/site/event-card";
import { EventCatalog } from "@/components/site/event-catalog";
import { Poster } from "@/components/site/site-frame";
import { events, formatEtb, fromPrice } from "@/lib/catalog";
import { definePageMetadata } from "@/lib/seo";

export const generateMetadata = definePageMetadata({
  title: "Events",
  description: "Buy tickets for events in Addis Ababa.",
});

export default function HomePage() {
  const hero = events.find((event) => event.featured) ?? events[0];
  const featured = events.filter((event) => event.featured);

  return (
    <main>
      {hero ? (
        <section className="mx-auto grid max-w-6xl items-end gap-8 px-4 py-8 lg:grid-cols-[1.2fr_0.8fr] lg:py-12">
          <Poster tone={hero.tone} title={hero.category} className="min-h-[28rem] rounded-[2rem]" />
          <div className="pb-2">
            <p className="text-xs tracking-[0.2em] text-white/50 uppercase">{hero.category}</p>
            <h1 className="mt-3 text-5xl font-medium tracking-tight sm:text-6xl">{hero.title}</h1>
            <p className="mt-4 max-w-md text-white/70">{hero.summary}</p>
            <p className="mt-6 text-sm text-white/50">From</p>
            <p className="text-3xl">{formatEtb(fromPrice(hero))}</p>
            <dl className="mt-6 space-y-1 text-sm text-white/70">
              <div>{hero.dateLabel}</div>
              <div>{hero.timeLabel}</div>
              <div>{hero.venue}</div>
              <div className="uppercase">{hero.city}</div>
            </dl>
            <Link
              href={`/events/${hero.slug}`}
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
          {featured.map((event) => (
            <EventCard key={event.slug} event={event} />
          ))}
        </div>
      </section>

      <EventCatalog events={events} />
    </main>
  );
}
