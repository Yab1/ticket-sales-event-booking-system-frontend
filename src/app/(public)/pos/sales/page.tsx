"use client";

import { useMemo, useState } from "react";

import { useQuery } from "@tanstack/react-query";

import {
  DeskHeader,
  DeskLink,
  DeskPanel,
  DeskTable,
  StatGrid,
  StatusPill,
} from "@/components/desk/desk-ui";
import { fetchEvents, fetchPosSales } from "@/lib/api/loaders";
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

export default function PosSalesPage() {
  const [q, setQ] = useState("");
  const [search, setSearch] = useState("");
  const [eventId, setEventId] = useState("");
  const [offset, setOffset] = useState(0);

  const eventsQuery = useQuery({
    queryKey: ["events", "pos-sales-filter"],
    queryFn: () => fetchEvents({ status: "published", limit: 100, offset: 0 }),
  });
  const events = listResults(eventsQuery.data ?? []);

  const salesQuery = useQuery({
    queryKey: ["pos-sales", search, eventId, offset],
    queryFn: () =>
      fetchPosSales({
        q: search || undefined,
        event_id: eventId || undefined,
        order_by: "-created_at",
        limit: PAGE_SIZE,
        offset,
      }),
  });

  const payload = salesQuery.data;
  const sales = listResults(payload ?? []);
  const total = useMemo(() => {
    if (
      payload &&
      !Array.isArray(payload) &&
      typeof payload.count === "number"
    ) {
      return payload.count;
    }
    return sales.length;
  }, [payload, sales.length]);
  const ticketsSold = useMemo(() => {
    if (
      payload &&
      !Array.isArray(payload) &&
      typeof payload.tickets_sold === "number"
    ) {
      return payload.tickets_sold;
    }
    return sales.reduce((sum, sale) => sum + ticketCount(sale), 0);
  }, [payload, sales]);
  const page = Math.floor(offset / PAGE_SIZE) + 1;
  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const canPrev = offset > 0;
  const canNext = offset + PAGE_SIZE < total;

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <DeskHeader
        eyebrow="Point of sale"
        title="Sales history"
        description="Cash sales from this POS login. Search by reference, buyer, or phone."
        actions={
          <DeskLink href="/pos" tone="solid">
            New sale
          </DeskLink>
        }
      />

      <div className="mt-8">
        <StatGrid
          items={[
            { label: "Sales", value: String(total) },
            { label: "Tickets sold", value: String(ticketsSold) },
          ]}
        />
      </div>

      <div className="mt-8">
        <DeskPanel>
          <form
            className="grid gap-3 md:grid-cols-[1.4fr_1fr_auto]"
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
            {salesQuery.isLoading ? (
              <p className="text-sm text-white/55">Loading sales...</p>
            ) : (
              <DeskTable
                empty="No cash sales match these filters."
                headers={[
                  "When",
                  "Reference",
                  "Event",
                  "Buyer",
                  "Tickets",
                  "Total",
                  "Status",
                ]}
                rows={sales.map((sale) => [
                  sale.payment?.processed_at
                    ? formatDateTime(sale.payment.processed_at)
                    : sale.created_at
                      ? formatDateTime(sale.created_at)
                      : "Pending",
                  <span
                    key={`${sale.id}-ref`}
                    className="font-medium text-amber-300/90"
                  >
                    {sale.reference_id}
                  </span>,
                  <div key={`${sale.id}-event`}>
                    <p className="font-medium">{sale.event_title || "Event"}</p>
                    {sale.event_reference_id ? (
                      <p className="text-xs text-amber-300/80">
                        {sale.event_reference_id}
                      </p>
                    ) : null}
                  </div>,
                  <div key={`${sale.id}-buyer`}>
                    <p className="font-medium">
                      {sale.buyer_name || "Walk-in"}
                    </p>
                    <p className="text-xs text-white/45">
                      {sale.buyer_phone || "No phone"}
                    </p>
                  </div>,
                  String(ticketCount(sale)),
                  <span
                    key={`${sale.id}-total`}
                    className="font-semibold text-amber-300"
                  >
                    {formatEtb(sale.gross)}
                  </span>,
                  <StatusPill
                    key={`${sale.id}-status`}
                    label={sale.status}
                    tone={bookingTone(sale.status)}
                  />,
                ])}
              />
            )}
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
            <p className="text-sm text-white/50">
              {total} sale{total === 1 ? "" : "s"} · {ticketsSold} ticket
              {ticketsSold === 1 ? "" : "s"} · page {page} of {pageCount}
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={!canPrev || salesQuery.isFetching}
                onClick={() =>
                  setOffset((current) => Math.max(0, current - PAGE_SIZE))
                }
                className="inline-flex h-10 items-center justify-center rounded-full border border-white/15 px-4 text-sm font-semibold disabled:opacity-40"
              >
                Previous
              </button>
              <button
                type="button"
                disabled={!canNext || salesQuery.isFetching}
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
