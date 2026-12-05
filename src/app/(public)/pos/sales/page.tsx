"use client";

import { useQueries, useQuery } from "@tanstack/react-query";

import { DeskHeader, DeskLink, DeskTable } from "@/components/desk/desk-ui";
import { fetchEvent, fetchPosSales, fetchTicketTypes } from "@/lib/api/loaders";
import { listResults } from "@/lib/api/ticketing";
import { formatDateTime, formatEtb } from "@/lib/catalog";

export default function PosSalesPage() {
  const salesQuery = useQuery({
    queryKey: ["pos-sales"],
    queryFn: fetchPosSales,
  });
  const sales = listResults(salesQuery.data ?? []);

  const eventIds = [...new Set(sales.map((sale) => sale.event_id))];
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
      <DeskHeader
        eyebrow="Point of sale"
        title="Sales history"
        description="Cash sales from this POS login only."
        actions={
          <DeskLink href="/pos" tone="solid">
            New sale
          </DeskLink>
        }
      />

      <div className="mt-10">
        {salesQuery.isLoading ? (
          <p className="text-sm text-white/55">Loading sales...</p>
        ) : (
          <DeskTable
            empty="No cash sales recorded yet."
            headers={["When", "Event", "Tickets", "Total", "Method"]}
            rows={sales.map((sale) => [
              sale.payment?.processed_at
                ? formatDateTime(sale.payment.processed_at)
                : "Pending",
              <div key={`${sale.id}-event`}>
                <p className="font-medium">
                  {eventsById[sale.event_id]?.title ?? "Event"}
                </p>
                {eventsById[sale.event_id]?.reference_id ? (
                  <p className="text-xs text-amber-300/80">
                    {eventsById[sale.event_id]!.reference_id}
                  </p>
                ) : null}
              </div>,
              sale.items
                .map(
                  (item) =>
                    `${item.quantity} × ${ticketNamesById[item.ticket_type_id] ?? "Ticket"}`
                )
                .join(", "),
              <span key={`${sale.id}-total`} className="font-semibold text-amber-300">
                {formatEtb(sale.gross)}
              </span>,
              <span key={`${sale.id}-method`} className="capitalize">
                {sale.payment?.method ?? sale.channel}
              </span>,
            ])}
          />
        )}
      </div>
    </main>
  );
}
