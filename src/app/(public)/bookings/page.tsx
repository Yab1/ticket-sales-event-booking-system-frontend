"use client";

import Link from "next/link";

import { useQueries, useQuery } from "@tanstack/react-query";
import { ArrowUpRight, Ticket } from "lucide-react";

import { ApiError } from "@/lib/api/client";
import { fetchBookings, fetchEvent, fetchTicketTypes } from "@/lib/api/loaders";
import { type Booking, bookingPath, listResults } from "@/lib/api/ticketing";
import { formatDateOnly, formatEtb, mediaUrl } from "@/lib/catalog";
import { cn } from "@/lib/utils";

function bookingTone(status: string) {
  if (status === "confirmed") return "good";
  if (status === "failed" || status === "expired" || status === "cancelled")
    return "bad";
  return "warn";
}

function BookingStatus({ status }: { status: string }) {
  const tone = bookingTone(status);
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

function ticketCount(booking: Booking) {
  return booking.items.reduce((total, item) => total + item.quantity, 0);
}

export default function BookingsPage() {
  const bookingsQuery = useQuery({
    queryKey: ["bookings", "mine"],
    queryFn: () => fetchBookings({ scope: "mine", limit: 50, offset: 0 }),
  });
  const bookings = listResults(bookingsQuery.data ?? []);

  const eventIds = [...new Set(bookings.map((booking) => booking.event_id))];
  const eventQueries = useQueries({
    queries: eventIds.map((eventId) => ({
      queryKey: ["event", eventId],
      queryFn: () => fetchEvent(eventId),
      enabled: eventIds.length > 0,
    })),
  });
  const ticketTypeQueries = useQueries({
    queries: eventIds.map((eventId) => ({
      queryKey: ["ticket-types", eventId],
      queryFn: () => fetchTicketTypes(eventId),
      enabled: eventIds.length > 0,
    })),
  });

  const eventsById = Object.fromEntries(
    eventQueries
      .map((query) => query.data)
      .filter(Boolean)
      .map((event) => [event!.id, event!])
  );
  const ticketNamesById = Object.fromEntries(
    ticketTypeQueries.flatMap((query) =>
      listResults(query.data ?? []).map((ticket) => [ticket.id, ticket.name])
    )
  );

  return (
    <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium tracking-[0.2em] text-amber-300/80 uppercase">
            Attendee
          </p>
          <h1 className="mt-2 text-4xl font-bold tracking-tight md:text-5xl">
            Bookings
          </h1>
          <p className="mt-3 max-w-xl text-sm text-white/60 md:text-base">
            Your confirmed, pending, and failed ticket purchases in one place.
          </p>
        </div>
        <Link
          href="/tickets"
          className="inline-flex h-11 items-center gap-2 rounded-full border border-white/15 px-4 text-sm transition hover:border-amber-300/50 hover:bg-amber-300 hover:text-black"
        >
          <Ticket className="h-4 w-4" />
          My tickets
        </Link>
      </div>

      {bookingsQuery.isLoading ? (
        <p className="mt-12 text-sm text-white/55">Loading bookings...</p>
      ) : bookingsQuery.isError ? (
        <div className="mt-12 rounded-[1.5rem] border border-dashed border-rose-300/30 bg-[#1A1D24]/60 px-6 py-14 text-center">
          <p className="text-lg font-semibold">Could not load bookings</p>
          <p className="mt-2 text-sm text-white/55">
            {bookingsQuery.error instanceof ApiError &&
            bookingsQuery.error.status === 403
              ? "This account cannot view attendee bookings. Use Sales or POS history instead."
              : bookingsQuery.error instanceof Error
                ? bookingsQuery.error.message
                : "Something went wrong."}
          </p>
          <Link
            href="/events"
            className="mt-6 inline-flex h-11 items-center rounded-full bg-white px-5 text-sm font-semibold text-black transition hover:bg-amber-300"
          >
            Browse events
          </Link>
        </div>
      ) : bookings.length === 0 ? (
        <div className="mt-12 rounded-[1.5rem] border border-dashed border-white/15 bg-[#1A1D24]/60 px-6 py-14 text-center">
          <p className="text-lg font-semibold">No bookings yet</p>
          <p className="mt-2 text-sm text-white/55">
            Browse events and grab a ticket to see your bookings here.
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
          {bookings.map((booking) => {
            const event = eventsById[booking.event_id];
            const cover = mediaUrl(event?.cover_image);
            const itemLabel = booking.items
              .map(
                (item) =>
                  `${item.quantity} × ${ticketNamesById[item.ticket_type_id] ?? "Ticket"}`
              )
              .join(", ");

            return (
              <Link
                key={booking.id}
                href={bookingPath(booking)}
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
                        {booking.reference_id}
                      </p>
                      <h2 className="mt-2 text-xl font-bold tracking-tight md:text-2xl">
                        {event?.title ?? "Event booking"}
                      </h2>
                      <p className="mt-2 text-sm text-white/55">
                        {event
                          ? `${formatDateOnly(event.starts_at)} · ${event.venue}`
                          : booking.channel}
                      </p>
                      <p className="mt-3 text-sm text-white/70">{itemLabel}</p>
                    </div>
                    <BookingStatus status={booking.status} />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
                    <div>
                      <p className="text-[11px] tracking-[0.16em] text-white/40 uppercase">
                        Total
                      </p>
                      <p className="mt-1 text-lg font-semibold text-amber-300">
                        {formatEtb(booking.gross)}
                      </p>
                    </div>
                    <div className="flex items-center gap-3 text-sm text-white/55">
                      <span className="capitalize">{booking.channel}</span>
                      <span>·</span>
                      <span>
                        {ticketCount(booking)} ticket
                        {ticketCount(booking) === 1 ? "" : "s"}
                      </span>
                      <span className="ml-1 inline-flex items-center gap-1 rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-black transition group-hover:bg-amber-300">
                        View
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </span>
                    </div>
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
