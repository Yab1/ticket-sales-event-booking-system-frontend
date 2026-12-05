"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

import { useQuery } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";

import {
  DeskHeader,
  DeskLink,
  DeskPanel,
  DeskTable,
  StatusPill,
} from "@/components/desk/desk-ui";
import { fetchBookings, fetchEvents } from "@/lib/api/loaders";
import { type Booking, listResults } from "@/lib/api/ticketing";
import { formatDateTime, formatEtb } from "@/lib/catalog";

const PAGE_SIZE = 20;

function bookingTone(status: string) {
  if (status === "confirmed") return "good" as const;
  if (status === "failed" || status === "expired" || status === "cancelled")
    return "bad" as const;
  return "warn" as const;
}

function ticketCount(booking: Booking) {
  return booking.items.reduce((total, item) => total + item.quantity, 0);
}

export default function OrganizerSalesPage() {
  const [q, setQ] = useState("");
  const [search, setSearch] = useState("");
  const [eventId, setEventId] = useState("");
  const [status, setStatus] = useState("");
  const [offset, setOffset] = useState(0);

  const eventsQuery = useQuery({
    queryKey: ["events", "organizer-sales-filter"],
    queryFn: () => fetchEvents({ limit: 100, offset: 0 }),
  });
  const events = listResults(eventsQuery.data ?? []);

  const bookingsQuery = useQuery({
    queryKey: ["bookings", "hosted", search, eventId, status, offset],
    queryFn: () =>
      fetchBookings({
        scope: "hosted",
        q: search || undefined,
        event_id: eventId || undefined,
        status: status || undefined,
        order_by: "-created_at",
        limit: PAGE_SIZE,
        offset,
      }),
  });

  const payload = bookingsQuery.data;
  const bookings = listResults(payload ?? []);
  const total = useMemo(() => {
    if (
      payload &&
      !Array.isArray(payload) &&
      typeof payload.count === "number"
    ) {
      return payload.count;
    }
    return bookings.length;
  }, [bookings.length, payload]);
  const page = Math.floor(offset / PAGE_SIZE) + 1;
  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const canPrev = offset > 0;
  const canNext = offset + PAGE_SIZE < total;

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <Link
        href="/organizer"
        className="inline-flex items-center gap-2 text-sm text-white/55 transition hover:text-amber-300"
      >
        <ArrowLeft className="h-4 w-4" />
        Dashboard
      </Link>

      <div className="mt-6">
        <DeskHeader
          eyebrow="Organizer"
          title="Sales"
          description="Bookings and POS sales across your events. Search by reference, buyer, or phone."
          actions={
            <>
              <DeskLink href="/organizer/events">Events</DeskLink>
              <DeskLink href="/organizer/balance" tone="solid">
                Balance
              </DeskLink>
            </>
          }
        />
      </div>

      <div className="mt-8">
        <DeskPanel>
          <form
            className="grid gap-3 md:grid-cols-[1.4fr_1fr_0.8fr_auto]"
            onSubmit={(event) => {
              event.preventDefault();
              setOffset(0);
              setSearch(q.trim());
            }}
          >
            <label className="block text-sm">
              <span className="text-white/55">Search</span>
              <input
                value={q}
                onChange={(change) => setQ(change.target.value)}
                placeholder="Reference, buyer, phone"
                className="mt-2 h-11 w-full rounded-2xl border border-white/15 bg-black px-3 transition outline-none focus:border-amber-300/50"
              />
            </label>
            <label className="block text-sm">
              <span className="text-white/55">Event</span>
              <select
                value={eventId}
                onChange={(change) => {
                  setEventId(change.target.value);
                  setOffset(0);
                }}
                className="mt-2 h-11 w-full rounded-2xl border border-white/15 bg-black px-3"
              >
                <option value="">All events</option>
                {events.map((event) => (
                  <option key={event.id} value={event.id}>
                    {event.title}
                  </option>
                ))}
              </select>
            </label>
            <label className="block text-sm">
              <span className="text-white/55">Status</span>
              <select
                value={status}
                onChange={(change) => {
                  setStatus(change.target.value);
                  setOffset(0);
                }}
                className="mt-2 h-11 w-full rounded-2xl border border-white/15 bg-black px-3"
              >
                <option value="">All</option>
                <option value="confirmed">Confirmed</option>
                <option value="pending">Pending</option>
                <option value="cancelled">Cancelled</option>
                <option value="expired">Expired</option>
                <option value="failed">Failed</option>
              </select>
            </label>
            <div className="flex items-end">
              <button
                type="submit"
                className="inline-flex h-11 w-full items-center justify-center rounded-full bg-amber-300 px-5 text-sm font-semibold text-black transition hover:bg-white"
              >
                Search
              </button>
            </div>
          </form>

          <div className="mt-6">
            {bookingsQuery.isLoading ? (
              <p className="text-sm text-white/55">Loading sales...</p>
            ) : (
              <DeskTable
                empty="No bookings match these filters."
                headers={[
                  "Reference",
                  "Event",
                  "Buyer",
                  "Tickets",
                  "Total",
                  "When",
                  "Status",
                ]}
                rows={bookings.map((booking) => [
                  <div key={`${booking.id}-ref`}>
                    <p className="font-medium text-amber-300/90">
                      {booking.reference_id}
                    </p>
                    <p className="text-xs text-white/45 capitalize">
                      {booking.channel}
                    </p>
                  </div>,
                  <div key={`${booking.id}-event`}>
                    <p className="font-medium">{booking.event_title}</p>
                    <p className="text-xs text-amber-300/80">
                      {booking.event_reference_id}
                    </p>
                  </div>,
                  <div key={`${booking.id}-buyer`}>
                    <p className="font-medium">{booking.buyer_name || "—"}</p>
                    <p className="text-xs text-white/45">
                      {booking.buyer_phone || "No phone"}
                    </p>
                  </div>,
                  String(ticketCount(booking)),
                  <span
                    key={`${booking.id}-gross`}
                    className="font-semibold text-amber-300"
                  >
                    {formatEtb(booking.gross)}
                  </span>,
                  formatDateTime(booking.created_at),
                  <StatusPill
                    key={`${booking.id}-status`}
                    label={booking.status}
                    tone={bookingTone(booking.status)}
                  />,
                ])}
              />
            )}
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
            <p className="text-sm text-white/50">
              {total} result{total === 1 ? "" : "s"} · page {page} of{" "}
              {pageCount}
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={!canPrev || bookingsQuery.isFetching}
                onClick={() =>
                  setOffset((current) => Math.max(0, current - PAGE_SIZE))
                }
                className="inline-flex h-10 items-center justify-center rounded-full border border-white/15 px-4 text-sm font-semibold disabled:opacity-40"
              >
                Previous
              </button>
              <button
                type="button"
                disabled={!canNext || bookingsQuery.isFetching}
                onClick={() => setOffset((current) => current + PAGE_SIZE)}
                className="inline-flex h-10 items-center justify-center rounded-full border border-white/15 px-4 text-sm font-semibold disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        </DeskPanel>
      </div>
    </main>
  );
}
