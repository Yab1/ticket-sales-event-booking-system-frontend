"use client";

import { useQueries, useQuery } from "@tanstack/react-query";

import { EventCatalog } from "@/components/site/event-catalog";
import { fetchEvents, fetchTicketTypes } from "@/lib/api/loaders";
import { listResults } from "@/lib/api/ticketing";
import { fromPrice, soldOut } from "@/lib/catalog";

export default function EventsPage() {
  const eventsQuery = useQuery({
    queryKey: ["events", "published-catalog"],
    queryFn: () => fetchEvents({ status: "published", limit: 50, offset: 0 }),
  });
  const events = listResults(eventsQuery.data ?? []);
  const ticketQueries = useQueries({
    queries: events.map((event) => ({
      queryKey: ["ticket-types", event.id],
      queryFn: () => fetchTicketTypes(event.id),
      enabled: events.length > 0,
    })),
  });

  const items = events.map((event, index) => {
    const tickets = listResults(ticketQueries[index]?.data ?? []);
    return {
      event,
      fromPrice: fromPrice(tickets),
      soldOut: soldOut(tickets),
    };
  });

  return (
    <main className="pt-4">
      <EventCatalog events={items} />
    </main>
  );
}
