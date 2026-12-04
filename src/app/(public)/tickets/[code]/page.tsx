"use client";

import Link from "next/link";
import { use } from "react";
import { ArrowLeft, CalendarDays, MapPin, Receipt } from "lucide-react";

import { useQuery } from "@tanstack/react-query";

import { fetchEvent, fetchTickets } from "@/lib/api/loaders";
import { listResults } from "@/lib/api/ticketing";
import {
  eventPath,
  formatDateOnly,
  formatDateTime,
  formatTimeOnly,
  mediaUrl,
} from "@/lib/catalog";
import { cn } from "@/lib/utils";

function ticketTone(status: string) {
  if (status === "valid") return "good";
  if (status === "used") return "warn";
  return "bad";
}

export default function TicketDetailPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = use(params);
  const ticketsQuery = useQuery({
    queryKey: ["tickets"],
    queryFn: () => fetchTickets({ limit: 100, offset: 0 }),
  });
  const ticket = listResults(ticketsQuery.data ?? []).find(
    (item) => item.id === code || item.reference_id === code
  );

  const eventQuery = useQuery({
    queryKey: ["event", ticket?.event_id],
    queryFn: () => fetchEvent(ticket!.event_id),
    enabled: Boolean(ticket?.event_id),
  });

  if (ticketsQuery.isLoading || !ticket) {
    return (
      <main className="mx-auto max-w-md px-4 py-16">
        <p className="text-sm text-white/55">Loading ticket...</p>
      </main>
    );
  }

  const event = eventQuery.data;
  const cover = mediaUrl(event?.cover_image);
  const tone = ticketTone(ticket.status);

  return (
    <main className="mx-auto max-w-md px-4 py-10 sm:px-6 lg:py-14">
      <Link
        href="/tickets"
        className="inline-flex items-center gap-2 text-sm text-white/55 transition hover:text-amber-300"
      >
        <ArrowLeft className="h-4 w-4" />
        All tickets
      </Link>

      <section className="mt-6 overflow-hidden rounded-[1.75rem] border border-white/10 bg-[#1A1D24] shadow-[0_24px_60px_-24px_rgba(0,0,0,0.8)]">
        <div className="relative h-44 overflow-hidden">
          {cover ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={cover}
              alt={event?.title ?? "Event"}
              className="absolute inset-0 h-full w-full object-cover"
            />
          ) : (
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,#f59e0b33,#111827_70%)]" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#1A1D24] via-[#1A1D24]/40 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-5">
            <p className="text-[11px] font-medium tracking-[0.18em] text-amber-300/85 uppercase">
              {ticket.reference_id}
            </p>
            <h1 className="mt-2 text-2xl font-bold tracking-tight">
              {event?.title ?? "Event ticket"}
            </h1>
          </div>
        </div>

        <div className="space-y-5 p-5">
          <div className="flex flex-wrap items-center gap-3">
            <span
              className={cn(
                "inline-flex rounded-full px-3 py-1 text-xs font-medium capitalize",
                tone === "good" && "bg-amber-300 text-black",
                tone === "warn" && "border border-amber-300/40 text-amber-100",
                tone === "bad" && "border border-rose-300/40 text-rose-100"
              )}
            >
              {ticket.status}
            </span>
            <span className="text-sm text-white/50">
              Issued {formatDateTime(ticket.issued_at)}
            </span>
          </div>

          {event ? (
            <div className="space-y-2 text-sm text-white/75">
              <p className="inline-flex items-center gap-1.5">
                <CalendarDays className="h-4 w-4 text-amber-300/80" />
                {formatDateOnly(event.starts_at)} · {formatTimeOnly(event.starts_at)}
              </p>
              <p className="inline-flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-amber-300/80" />
                {event.venue}
              </p>
            </div>
          ) : null}

          <div className="rounded-[1.25rem] bg-white p-5 text-black">
            <div className="mx-auto grid w-fit grid-cols-8 gap-1">
              {Array.from({ length: 64 }, (_, index) => (
                <span
                  key={index}
                  className={`aspect-square h-3 w-3 ${
                    index % 3 === 0 ||
                    index % 7 === 0 ||
                    ticket.qr_token.length % (index + 1) === 0
                      ? "bg-black"
                      : "bg-white"
                  }`}
                />
              ))}
            </div>
            <p className="mt-4 text-center text-[10px] font-bold tracking-[0.22em] text-black/55 uppercase">
              Scan for entry
            </p>
            <p className="mt-2 break-all text-center font-mono text-xs tracking-wide text-black/80">
              {ticket.qr_token}
            </p>
          </div>

          <p className="text-sm text-white/60">
            {ticket.status === "valid"
              ? "Valid. Show this pass at the door."
              : ticket.status === "used"
                ? "Already checked in."
                : "This ticket is not valid for entry."}
          </p>

          <div className="flex flex-wrap gap-3">
            <Link
              href={`/bookings/${ticket.booking_id}`}
              className="inline-flex h-11 items-center gap-2 rounded-full bg-white px-5 text-sm font-semibold text-black transition hover:bg-amber-300"
            >
              <Receipt className="h-4 w-4" />
              View booking
            </Link>
            {event ? (
              <Link
                href={eventPath(event)}
                className="inline-flex h-11 items-center rounded-full border border-white/15 px-5 text-sm transition hover:border-amber-300/50 hover:bg-amber-300 hover:text-black"
              >
                View event
              </Link>
            ) : null}
          </div>
        </div>
      </section>
    </main>
  );
}
