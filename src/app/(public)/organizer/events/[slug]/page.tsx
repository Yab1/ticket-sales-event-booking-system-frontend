"use client";

import Link from "next/link";
import { use } from "react";

import { useQuery } from "@tanstack/react-query";

import { DeskHeader, DeskLink, DeskPanel } from "@/components/desk/desk-ui";
import { ManageEventForm } from "@/components/desk/sample-forms";
import { fetchEvent, fetchTicketTypes } from "@/lib/api/loaders";
import { listResults } from "@/lib/api/ticketing";
import { eventPath, formatDateOnly, formatEtb, remainingTickets } from "@/lib/catalog";

export default function ManageOrganizerEventPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const eventQuery = useQuery({
    queryKey: ["event", slug],
    queryFn: () => fetchEvent(slug),
  });
  const ticketTypesQuery = useQuery({
    queryKey: ["ticket-types", slug],
    queryFn: () => fetchTicketTypes(slug),
  });
  const event = eventQuery.data;
  const tickets = listResults(ticketTypesQuery.data ?? []);

  if (!event) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-12">
        <p className="text-sm text-white/60">Loading event...</p>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-3xl px-4 py-12">
      <DeskHeader
        eyebrow="Organizer"
        title={event.title}
        description={`${formatDateOnly(event.starts_at)} · ${event.venue} · ${event.status}`}
        actions={
          <>
            <DeskLink href="/organizer/events">All events</DeskLink>
            <DeskLink href={eventPath(event)} tone="solid">
              Public page
            </DeskLink>
          </>
        }
      />
      <div className="mt-8 grid gap-4">
        <DeskPanel title="Status">
          <ManageEventForm eventId={event.id} title={event.title} status={event.status} />
        </DeskPanel>
        <DeskPanel title="Ticket types">
          {tickets.length > 0 ? (
            <ul className="space-y-3 text-sm">
              {tickets.map((ticket) => (
                <li key={ticket.id} className="flex items-center justify-between gap-3">
                  <span>
                    {ticket.name}
                    <span className="block text-xs text-white/50">
                      {remainingTickets(ticket)} left · max {ticket.max_per_purchase}
                    </span>
                  </span>
                  <span>{formatEtb(ticket.price)}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-white/70">No public ticket types for this draft.</p>
          )}
          <p className="mt-4 text-sm text-white/60">
            Ticket edits stay local until the API is wired.{" "}
            <Link href="/organizer/events/new" className="underline">
              Create another event
            </Link>
          </p>
        </DeskPanel>
      </div>
    </main>
  );
}
