"use client";

import Link from "next/link";
import { use } from "react";

import { useQuery } from "@tanstack/react-query";

import { DeskHeader, DeskLink, StatusPill } from "@/components/desk/desk-ui";
import { fetchTickets } from "@/lib/api/loaders";
import { listResults } from "@/lib/api/ticketing";

export default function TicketDetailPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = use(params);
  const ticketsQuery = useQuery({
    queryKey: ["tickets", code],
    queryFn: () => fetchTickets({ limit: 100, offset: 0 }),
  });
  const ticket = listResults(ticketsQuery.data ?? []).find((item) => item.id === code);

  if (!ticket) {
    return (
      <main className="mx-auto max-w-md px-4 py-12">
        <p className="text-sm text-white/60">Loading ticket...</p>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-md px-4 py-12">
      <DeskHeader
        eyebrow="Ticket"
        title={ticket.reference_id}
        description={`Ticket ${ticket.id}`}
        actions={<DeskLink href="/tickets">All tickets</DeskLink>}
      />
      <div className="mt-8 rounded-[2rem] border border-white/10 bg-white p-6 text-black">
        <div className="grid grid-cols-8 gap-1">
          {Array.from({ length: 64 }, (_, index) => (
            <span
              key={index}
              className={`aspect-square ${
                index % 3 === 0 || index % 7 === 0 || ticket.qr_token.length % (index + 1) === 0
                  ? "bg-black"
                  : "bg-white"
              }`}
            />
          ))}
        </div>
        <p className="mt-4 text-center text-xs tracking-[0.2em]">{ticket.qr_token}</p>
      </div>
      <div className="mt-4 flex items-center justify-between gap-3 text-sm">
        <StatusPill
          label={ticket.status}
          tone={
            ticket.status === "valid" ? "good" : ticket.status === "used" ? "warn" : "bad"
          }
        />
        <Link href={`/bookings`} className="text-white/60 underline">
          Booking {ticket.booking_id}
        </Link>
      </div>
      <p className="mt-4 text-sm text-white/60">
        {ticket.status === "valid"
          ? "Valid. Show this code at the door."
          : ticket.status === "used"
            ? "Already checked in."
            : "This ticket is not valid for entry."}
      </p>
    </main>
  );
}
