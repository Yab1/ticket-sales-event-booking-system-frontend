"use client";

import Link from "next/link";
import { ArrowUpRight, CalendarDays, Receipt } from "lucide-react";

import { useQueries, useQuery } from "@tanstack/react-query";

import { fetchEvent, fetchTickets } from "@/lib/api/loaders";
import { listResults } from "@/lib/api/ticketing";
import { formatDateOnly, formatDateTime, formatTimeOnly, mediaUrl } from "@/lib/catalog";
import { cn } from "@/lib/utils";

function ticketTone(status: string) {
  if (status === "valid") return "good";
  if (status === "used") return "warn";
  return "bad";
}

function TicketStatus({ status }: { status: string }) {
  const tone = ticketTone(status);
  return (
    <span
      className={cn(
        "inline-flex rounded-full px-2.5 py-1 text-xs font-medium capitalize",
        tone === "good" && "bg-amber-300 text-black",
        tone === "warn" && "border border-amber-300/40 text-amber-100",
        tone === "bad" && "border border-rose-300/40 text-rose-100"
      )}
    >
      {status}
    </span>
  );
}

export default function TicketsPage() {
  const ticketsQuery = useQuery({
    queryKey: ["tickets"],
    queryFn: () => fetchTickets({ limit: 100, offset: 0 }),
  });
  const tickets = listResults(ticketsQuery.data ?? []);

  const eventIds = [...new Set(tickets.map((ticket) => ticket.event_id))];
  const eventQueries = useQueries({
    queries: eventIds.map((eventId) => ({
      queryKey: ["event", eventId],
      queryFn: () => fetchEvent(eventId),
      enabled: eventIds.length > 0,
    })),
  });
  const eventsById = Object.fromEntries(
    eventQueries
      .map((query) => query.data)
      .filter(Boolean)
      .map((event) => [event!.id, event!])
  );

  return (
    <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium tracking-[0.2em] text-amber-300/80 uppercase">
            Attendee
          </p>
          <h1 className="mt-2 text-4xl font-bold tracking-tight md:text-5xl">My tickets</h1>
          <p className="mt-3 max-w-xl text-sm text-white/60 md:text-base">
            Each pass has its own code. Open the valid one at the door.
          </p>
        </div>
        <Link
          href="/bookings"
          className="inline-flex h-11 items-center gap-2 rounded-full border border-white/15 px-4 text-sm transition hover:border-amber-300/50 hover:bg-amber-300 hover:text-black"
        >
          <Receipt className="h-4 w-4" />
          Bookings
        </Link>
      </div>

      {ticketsQuery.isLoading ? (
        <p className="mt-12 text-sm text-white/55">Loading tickets...</p>
      ) : tickets.length === 0 ? (
        <div className="mt-12 rounded-[1.5rem] border border-dashed border-white/15 bg-[#1A1D24]/60 px-6 py-14 text-center">
          <p className="text-lg font-semibold">No tickets yet</p>
          <p className="mt-2 text-sm text-white/55">
            After a successful booking, your entry passes will show up here.
          </p>
          <Link
            href="/events"
            className="mt-6 inline-flex h-11 items-center rounded-full bg-white px-5 text-sm font-semibold text-black transition hover:bg-amber-300"
          >
            Browse events
          </Link>
        </div>
      ) : (
        <div className="mt-10 grid gap-4">
          {tickets.map((ticket) => {
            const event = eventsById[ticket.event_id];
            const cover = mediaUrl(event?.cover_image);

            return (
              <Link
                key={ticket.id}
                href={`/tickets/${ticket.id}`}
                className="group grid overflow-hidden rounded-[1.5rem] border border-white/10 bg-[#1A1D24] transition hover:border-amber-300/35 hover:bg-[#1f232c] md:grid-cols-[11rem_1fr]"
              >
                <div className="relative min-h-36 overflow-hidden bg-black/30 md:min-h-full">
                  {cover ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={cover}
                      alt={event?.title ?? "Event"}
                      className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,#f59e0b33,#111827_70%)]" />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#1A1D24] via-transparent to-transparent md:bg-gradient-to-r" />
                </div>

                <div className="flex flex-col justify-between gap-5 p-5 md:p-6">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-[11px] font-medium tracking-[0.18em] text-amber-300/80 uppercase">
                        {ticket.reference_id}
                      </p>
                      <h2 className="mt-2 text-xl font-bold tracking-tight md:text-2xl">
                        {event?.title ?? "Event ticket"}
                      </h2>
                      {event ? (
                        <p className="mt-2 inline-flex items-center gap-1.5 text-sm text-white/55">
                          <CalendarDays className="h-4 w-4 text-amber-300/80" />
                          {formatDateOnly(event.starts_at)} · {formatTimeOnly(event.starts_at)}
                        </p>
                      ) : (
                        <p className="mt-2 text-sm text-white/55">
                          Issued {formatDateTime(ticket.issued_at)}
                        </p>
                      )}
                    </div>
                    <TicketStatus status={ticket.status} />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
                    <div>
                      <p className="text-[11px] tracking-[0.16em] text-white/40 uppercase">
                        Entry code
                      </p>
                      <p className="mt-1 font-mono text-sm tracking-wide text-white/75">
                        {ticket.qr_token.slice(0, 18)}…
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-black transition group-hover:bg-amber-300">
                      Open pass
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </main>
  );
}
