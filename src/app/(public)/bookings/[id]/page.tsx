"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { use, useEffect } from "react";

import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, CalendarDays, MapPin, Ticket } from "lucide-react";

import { TicketQr } from "@/components/tickets/ticket-qr";
import {
  fetchBooking,
  fetchEvent,
  fetchTicketTypes,
  fetchTickets,
} from "@/lib/api/loaders";
import { bookingPath, listResults, ticketPath } from "@/lib/api/ticketing";
import {
  eventPath,
  formatDateOnly,
  formatDateTime,
  formatEtb,
  formatTimeOnly,
  mediaUrl,
} from "@/lib/catalog";
import { cn } from "@/lib/utils";

function bookingTone(status: string) {
  if (status === "confirmed") return "good";
  if (status === "failed" || status === "expired" || status === "cancelled")
    return "bad";
  return "warn";
}

function ticketTone(status: string) {
  if (status === "valid") return "good";
  if (status === "used") return "warn";
  return "bad";
}

export default function BookingDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const bookingQuery = useQuery({
    queryKey: ["booking", id],
    queryFn: () => fetchBooking(id),
  });
  const booking = bookingQuery.data;

  useEffect(() => {
    if (!booking) {
      return;
    }
    if (id !== booking.reference_id) {
      router.replace(bookingPath(booking));
    }
  }, [booking, id, router]);

  const eventQuery = useQuery({
    queryKey: ["event", booking?.event_id],
    queryFn: () => fetchEvent(booking!.event_id),
    enabled: Boolean(booking?.event_id),
  });
  const ticketTypesQuery = useQuery({
    queryKey: ["ticket-types", booking?.event_id],
    queryFn: () => fetchTicketTypes(booking!.event_id),
    enabled: Boolean(booking?.event_id),
  });
  const ticketsQuery = useQuery({
    queryKey: ["tickets"],
    queryFn: () => fetchTickets({ limit: 100, offset: 0 }),
    enabled: Boolean(booking?.id),
  });

  if (bookingQuery.isLoading || !booking) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-16">
        <p className="text-sm text-white/55">Loading booking...</p>
      </main>
    );
  }

  const event = eventQuery.data;
  const cover = mediaUrl(event?.cover_image);
  const ticketNames = Object.fromEntries(
    listResults(ticketTypesQuery.data ?? []).map((ticket) => [
      ticket.id,
      ticket.name,
    ])
  );
  const issuedTickets = listResults(ticketsQuery.data ?? []).filter(
    (ticket) => ticket.booking_id === booking.id
  );
  const tone = bookingTone(booking.status);

  return (
    <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:py-14">
      <Link
        href="/bookings"
        className="inline-flex items-center gap-2 text-sm text-white/55 transition hover:text-amber-300"
      >
        <ArrowLeft className="h-4 w-4" />
        All bookings
      </Link>

      <section className="mt-6 overflow-hidden rounded-[1.75rem] border border-white/10 bg-[#1A1D24]">
        <div className="relative h-48 overflow-hidden md:h-56">
          {cover ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={cover}
              alt={event?.title ?? "Event"}
              className="absolute inset-0 h-full w-full object-cover object-top"
            />
          ) : (
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,#f59e0b33,#111827_70%)]" />
          )}
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#1A1D24]/35 to-[#1A1D24]" />
          <div className="absolute inset-x-0 bottom-0 p-5 md:p-6">
            <p className="text-[11px] font-medium tracking-[0.18em] text-amber-300/85 uppercase">
              {booking.reference_id}
            </p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight md:text-4xl">
              {event?.title ?? "Booking"}
            </h1>
          </div>
        </div>

        <div className="space-y-6 p-5 md:p-6">
          <div className="flex flex-wrap items-center gap-3">
            <span
              className={cn(
                "inline-flex rounded-full px-3 py-1 text-xs font-medium capitalize",
                tone === "good" && "bg-amber-300 text-black",
                tone === "warn" && "border border-amber-300/40 text-amber-100",
                tone === "bad" && "border border-rose-300/40 text-rose-100"
              )}
            >
              {booking.status}
            </span>
            <span className="text-sm text-white/50 capitalize">
              {booking.channel} purchase
            </span>
          </div>

          {event ? (
            <div className="flex flex-wrap gap-x-5 gap-y-3 text-sm text-white/75">
              <span className="inline-flex items-center gap-1.5">
                <CalendarDays className="h-4 w-4 text-amber-300/80" />
                {formatDateOnly(event.starts_at)} ·{" "}
                {formatTimeOnly(event.starts_at)}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-amber-300/80" />
                {event.venue}
              </span>
            </div>
          ) : null}

          <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
            <p className="text-[11px] tracking-[0.16em] text-white/40 uppercase">
              Order
            </p>
            <ul className="mt-3 space-y-3">
              {booking.items.map((item) => (
                <li
                  key={`${item.ticket_type_id}-${item.quantity}`}
                  className="flex items-center justify-between gap-4 text-sm"
                >
                  <span>
                    {item.quantity} ×{" "}
                    {ticketNames[item.ticket_type_id] ?? "Ticket"}
                  </span>
                  <span className="font-medium text-amber-300">
                    {formatEtb(item.line_total)}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {issuedTickets.length > 0 ? (
            <div>
              <p className="text-[11px] tracking-[0.16em] text-white/40 uppercase">
                Your tickets
              </p>
              <ul className="mt-3 space-y-4">
                {issuedTickets.map((ticket) => {
                  const passTone = ticketTone(ticket.status);
                  return (
                    <li
                      key={ticket.id}
                      className="overflow-hidden rounded-[1.5rem] border border-white/10 bg-black/20"
                    >
                      <div className="flex items-center justify-between gap-4 px-4 pt-4 pb-3">
                        <div className="min-w-0">
                          <p className="text-sm font-medium tracking-wide text-amber-300/90">
                            {ticket.reference_id}
                          </p>
                          <p className="mt-0.5 text-sm text-white/55">
                            Issued {formatDateTime(ticket.issued_at)}
                          </p>
                        </div>
                        <span
                          className={cn(
                            "inline-flex rounded-full px-2.5 py-1 text-xs font-medium capitalize",
                            passTone === "good" && "bg-amber-300 text-black",
                            passTone === "warn" &&
                              "border border-amber-300/40 text-amber-100",
                            passTone === "bad" &&
                              "border border-rose-300/40 text-rose-100"
                          )}
                        >
                          {ticket.status}
                        </span>
                      </div>
                      <div className="px-4 pb-4">
                        <TicketQr value={ticket.qr_token} />
                        <Link
                          href={ticketPath(ticket)}
                          className="mt-3 flex h-11 items-center justify-center rounded-full border border-white/15 text-sm transition hover:border-amber-300/50 hover:bg-amber-300 hover:text-black"
                        >
                          Open full pass
                        </Link>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          ) : null}

          <dl className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
              <dt className="text-[11px] tracking-[0.16em] text-white/40 uppercase">
                Total
              </dt>
              <dd className="mt-2 text-2xl font-bold text-amber-300">
                {formatEtb(booking.gross)}
              </dd>
            </div>
            <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
              <dt className="text-[11px] tracking-[0.16em] text-white/40 uppercase">
                Payment
              </dt>
              <dd className="mt-2 text-lg font-semibold capitalize">
                {booking.payment?.status ?? "Not started"}
              </dd>
              {booking.payment?.processed_at ? (
                <p className="mt-1 text-xs text-white/45">
                  {formatDateTime(booking.payment.processed_at)}
                </p>
              ) : null}
            </div>
          </dl>

          {booking.status === "pending" ? (
            <div className="rounded-2xl border border-amber-300/25 bg-amber-300/10 px-4 py-3 text-sm text-amber-50">
              This booking is still waiting on payment. Open the event page to
              continue checkout.
            </div>
          ) : null}

          <div className="flex flex-wrap gap-3">
            {event ? (
              <Link
                href={eventPath(event)}
                className="inline-flex h-11 items-center rounded-full border border-white/15 px-5 text-sm transition hover:border-amber-300/50 hover:bg-amber-300 hover:text-black"
              >
                View event
              </Link>
            ) : null}
            {issuedTickets.length === 0 && booking.status === "confirmed" ? (
              <Link
                href="/tickets"
                className="inline-flex h-11 items-center gap-2 rounded-full bg-white px-5 text-sm font-semibold text-black transition hover:bg-amber-300"
              >
                <Ticket className="h-4 w-4" />
                Open tickets
              </Link>
            ) : null}
          </div>
        </div>
      </section>
    </main>
  );
}
