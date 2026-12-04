import Link from "next/link";

import { Poster } from "@/components/site/site-frame";
import {
  type ApiEvent,
  eventPath,
  eventTone,
  formatDateOnly,
  formatEtb,
  mediaUrl,
} from "@/lib/catalog";

export function EventCard({
  event,
  fromPrice,
  isSoldOut,
}: {
  event: ApiEvent;
  fromPrice?: number | null;
  isSoldOut?: boolean;
}) {
  const href = eventPath(event);

  return (
    <article className="group flex flex-col">
      <Link href={href} className="block">
        <Poster
          tone={eventTone(event.id)}
          title={event.category}
          imageUrl={mediaUrl(event.cover_image)}
          className="aspect-[3/4] rounded-2xl"
        />
      </Link>
      <div className="flex items-start justify-between gap-3 pt-3">
        <div>
          <p className="text-xs tracking-wide text-white/50 uppercase">{event.category}</p>
          <Link href={href} className="mt-1 block text-base font-medium">
            {event.title}
          </Link>
          <p className="mt-1 text-sm text-white/60">
            {formatDateOnly(event.starts_at)} · {event.venue}
          </p>
        </div>
        {isSoldOut ? (
          <span className="rounded-full border border-white/20 px-2 py-1 text-xs">Sold out</span>
        ) : null}
      </div>
      <div className="mt-3 flex items-center justify-between">
        <p className="text-sm text-white/80">
          {fromPrice !== undefined && fromPrice !== null ? `From ${formatEtb(fromPrice)}` : "Tickets"}
        </p>
        <Link
          href={href}
          className="inline-flex h-8 items-center rounded-full bg-white px-3 text-xs font-medium text-black"
        >
          {isSoldOut ? "View" : "Get tickets"}
        </Link>
      </div>
    </article>
  );
}
