import Link from "next/link";

import { Poster } from "@/components/site/site-frame";
import { type CatalogEvent, formatEtb, fromPrice } from "@/lib/catalog";

export function EventCard({ event }: { event: CatalogEvent }) {
  return (
    <article className="group flex flex-col">
      <Link href={`/events/${event.slug}`} className="block">
        <Poster tone={event.tone} title={event.category} className="aspect-[3/4] rounded-2xl" />
      </Link>
      <div className="flex items-start justify-between gap-3 pt-3">
        <div>
          <p className="text-xs tracking-wide text-white/50 uppercase">{event.category}</p>
          <Link href={`/events/${event.slug}`} className="mt-1 block text-base font-medium">
            {event.title}
          </Link>
          <p className="mt-1 text-sm text-white/60">
            {event.dateLabel} · {event.city}
          </p>
        </div>
        {event.soldOut ? (
          <span className="rounded-full border border-white/20 px-2 py-1 text-xs">Sold out</span>
        ) : null}
      </div>
      <div className="mt-3 flex items-center justify-between">
        <p className="text-sm text-white/80">From {formatEtb(fromPrice(event))}</p>
        <Link
          href={`/events/${event.slug}`}
          className="inline-flex h-8 items-center rounded-full bg-white px-3 text-xs font-medium text-black"
        >
          {event.soldOut ? "View" : "Get tickets"}
        </Link>
      </div>
    </article>
  );
}
