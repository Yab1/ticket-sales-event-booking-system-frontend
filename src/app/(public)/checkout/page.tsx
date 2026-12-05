"use client";

import Link from "next/link";
import { use, useMemo } from "react";

import { useQuery } from "@tanstack/react-query";

import { DeskHeader, DeskPanel } from "@/components/desk/desk-ui";
import { CheckoutForm } from "@/components/desk/sample-forms";
import { fetchEvent, fetchTicketTypes } from "@/lib/api/loaders";
import { listResults } from "@/lib/api/ticketing";
import { eventIdFromSlug, eventPath } from "@/lib/catalog";

export default function CheckoutPage({
  searchParams,
}: {
  searchParams: Promise<{
    eventId?: string;
    ticketId?: string;
    qty?: string;
    next?: string;
  }>;
}) {
  const resolvedSearchParams = use(searchParams);
  const eventId =
    resolvedSearchParams.eventId ??
    eventIdFromSlug(resolvedSearchParams.next ?? "");
  const quantity = Math.max(1, Number(resolvedSearchParams.qty) || 1);
  const eventQuery = useQuery({
    queryKey: ["event", eventId],
    queryFn: () => fetchEvent(eventId),
    enabled: Boolean(eventId),
  });
  const ticketTypesQuery = useQuery({
    queryKey: ["ticket-types", eventId],
    queryFn: () => fetchTicketTypes(eventId),
    enabled: Boolean(eventId),
  });
  const ticket = useMemo(
    () =>
      listResults(ticketTypesQuery.data ?? []).find(
        (item) => item.id === resolvedSearchParams.ticketId
      ),
    [resolvedSearchParams.ticketId, ticketTypesQuery.data]
  );

  if (!eventQuery.data || !ticket) {
    return (
      <main className="mx-auto max-w-lg px-4 py-12">
        <p className="text-sm text-white/60">Loading checkout...</p>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-lg px-4 py-12">
      <DeskHeader
        eyebrow="Checkout"
        title="Booking summary"
        description="Confirm the tickets, then simulate payment. Totals stay on this page until the API is connected."
        actions={
          <Link
            href={resolvedSearchParams.next ?? eventPath(eventQuery.data)}
            className="inline-flex h-10 items-center rounded-full border border-white/20 px-4 text-sm"
          >
            Edit selection
          </Link>
        }
      />
      <div className="mt-8">
        <DeskPanel>
          <CheckoutForm
            eventId={eventQuery.data.id}
            eventTitle={eventQuery.data.title}
            ticketId={ticket.id}
            ticketName={ticket.name}
            quantity={Math.min(quantity, ticket.max_per_purchase)}
            unitPrice={ticket.price}
            nextPath={resolvedSearchParams.next ?? eventPath(eventQuery.data)}
          />
        </DeskPanel>
      </div>
    </main>
  );
}
