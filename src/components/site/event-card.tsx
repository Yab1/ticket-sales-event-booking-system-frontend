import Link from "next/link";

import {
  type ApiEvent,
  eventPath,
  eventTone,
  formatDateOnly,
  formatEtb,
  mediaUrl,
} from "@/lib/catalog";
import { cn } from "@/lib/utils";

export function EventCard({
  event,
  fromPrice,
  isSoldOut,
  variant = "featured",
}: {
  event: ApiEvent;
  fromPrice?: number | null;
  isSoldOut?: boolean;
  variant?: "featured" | "catalog";
}) {
  const href = eventPath(event);
  const cover = mediaUrl(event.cover_image);
  const priceLabel =
    fromPrice !== undefined && fromPrice !== null
      ? `From ${formatEtb(fromPrice)}`
      : "Tickets";

  if (variant === "catalog") {
    return (
      <article className="group relative overflow-hidden rounded-[1.5rem] bg-[#1A1D24]">
        <Link href={href} className="block">
          <div
            className={cn(
              "relative aspect-[4/5] overflow-hidden",
              !cover && eventTone(event.id)
            )}
          >
            {cover ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={cover}
                alt={event.title}
                className="absolute inset-0 h-full w-full object-cover transition duration-500 ease-out group-hover:scale-110"
              />
            ) : null}
            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/45 to-black/10 transition duration-500 group-hover:from-black/95 group-hover:via-black/55" />
            <div className="absolute inset-0 opacity-0 transition duration-500 group-hover:opacity-100">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(251,191,36,0.18),transparent_55%)]" />
            </div>

            <div className="absolute inset-x-0 bottom-0 z-10 flex flex-col gap-3 p-5">
              <p className="text-[11px] font-medium tracking-[0.2em] text-amber-300/90 uppercase">
                {event.category}
              </p>
              <h3 className="text-xl leading-tight font-bold transition duration-300 group-hover:translate-y-[-2px]">
                {event.title}
              </h3>
              <p className="text-sm text-white/70">
                {formatDateOnly(event.starts_at)} · {event.venue}
              </p>
              <div className="flex items-center justify-between gap-3 pt-1">
                <p className="text-sm font-semibold text-amber-300">
                  {priceLabel}
                </p>
                <span className="inline-flex h-8 items-center rounded-full bg-white px-3 text-xs font-semibold text-black transition group-hover:bg-amber-300">
                  {isSoldOut ? "View" : "Get tickets"}
                </span>
              </div>
            </div>
          </div>
        </Link>
      </article>
    );
  }

  return (
    <article className="group flex flex-col">
      <Link href={href} className="block overflow-hidden rounded-2xl">
        <div
          className={cn(
            "relative aspect-[3/4] overflow-hidden",
            !cover && eventTone(event.id)
          )}
        >
          {cover ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={cover}
              alt={event.title}
              className="absolute inset-0 h-full w-full object-cover transition duration-500 ease-out group-hover:scale-110"
            />
          ) : null}
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent transition duration-500 group-hover:from-black/80" />
          <div className="absolute inset-0 opacity-0 transition duration-500 group-hover:opacity-100">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(251,191,36,0.16),transparent_50%)]" />
          </div>
          {isSoldOut ? (
            <span className="absolute top-3 right-3 rounded-full border border-white/20 bg-black/50 px-2 py-1 text-[11px] text-white/80 backdrop-blur-sm">
              Sold out
            </span>
          ) : null}
        </div>
      </Link>
      <div className="pt-3">
        <p className="text-[11px] font-medium tracking-[0.18em] text-amber-300/80 uppercase">
          {event.category}
        </p>
        <Link
          href={href}
          className="mt-1 block text-base font-semibold transition group-hover:text-amber-300"
        >
          {event.title}
        </Link>
        <p className="mt-1 text-sm text-white/55">
          {formatDateOnly(event.starts_at)} · {event.venue}
        </p>
        <div className="mt-3 flex items-center justify-between gap-3">
          <p className="text-sm font-semibold text-amber-300">{priceLabel}</p>
          <Link
            href={href}
            className="inline-flex h-8 items-center rounded-full border border-white/15 px-3 text-xs font-medium text-white/85 transition hover:border-amber-300/50 hover:bg-amber-300 hover:text-black"
          >
            {isSoldOut ? "View" : "Get tickets"}
          </Link>
        </div>
      </div>
    </article>
  );
}
