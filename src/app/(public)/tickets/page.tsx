"use client";

import Link from "next/link";

import { useQuery } from "@tanstack/react-query";

import { DeskHeader, DeskLink, StatusPill } from "@/components/desk/desk-ui";
import { fetchTickets } from "@/lib/api/loaders";
import { listResults } from "@/lib/api/ticketing";

export default function TicketsPage() {
  const ticketsQuery = useQuery({
    queryKey: ["tickets"],
    queryFn: () => fetchTickets({ limit: 100, offset: 0 }),
  });
  const tickets = listResults(ticketsQuery.data ?? []);

  return (
    <main className="mx-auto max-w-3xl px-4 py-12">
      <DeskHeader
        eyebrow="Attendee"
        title="My tickets"
        description="Each ticket has its own code. Show the valid one at the door."
        actions={<DeskLink href="/bookings">Bookings</DeskLink>}
      />
      <div className="mt-8 grid gap-4">
        {tickets.map((ticket) => (
          <Link
            key={ticket.id}
            href={`/tickets/${ticket.id}`}
            className="rounded-3xl border border-white/10 bg-white/5 p-5 transition hover:bg-white/10"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs tracking-[0.16em] text-white/50 uppercase">
                  {ticket.reference_id}
                </p>
                <h2 className="mt-2 text-2xl font-medium">{ticket.event_id}</h2>
                <p className="mt-2 text-sm text-white/70">
                  Issued {ticket.issued_at}
                </p>
                <p className="mt-3 text-xs tracking-[0.18em] text-white/50">{ticket.qr_token}</p>
              </div>
              <StatusPill
                label={ticket.status}
                tone={
                  ticket.status === "valid"
                    ? "good"
                    : ticket.status === "used"
                      ? "warn"
                      : "bad"
                }
              />
            </div>
          </Link>
        ))}
      </div>
    </main>
  );
}
