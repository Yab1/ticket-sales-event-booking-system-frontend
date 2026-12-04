import Link from "next/link";

import { DeskHeader, DeskLink, StatusPill } from "@/components/desk/desk-ui";
import { sampleTickets } from "@/lib/sample-desk";
import { definePageMetadata } from "@/lib/seo";

export const generateMetadata = definePageMetadata({
  title: "Tickets",
  description: "Electronic tickets with QR codes.",
});

export default function TicketsPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-12">
      <DeskHeader
        eyebrow="Attendee"
        title="My tickets"
        description="Each ticket has its own code. Show the valid one at the door."
        actions={<DeskLink href="/bookings">Bookings</DeskLink>}
      />
      <div className="mt-8 grid gap-4">
        {sampleTickets.map((ticket) => (
          <Link
            key={ticket.code}
            href={`/tickets/${ticket.code}`}
            className="rounded-3xl border border-white/10 bg-white/5 p-5 transition hover:bg-white/10"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs tracking-[0.16em] text-white/50 uppercase">
                  {ticket.ticketName}
                </p>
                <h2 className="mt-2 text-2xl font-medium">{ticket.eventTitle}</h2>
                <p className="mt-2 text-sm text-white/70">
                  {ticket.when} · {ticket.venue}
                </p>
                <p className="mt-3 text-xs tracking-[0.18em] text-white/50">{ticket.code}</p>
              </div>
              <StatusPill
                label={ticket.status}
                tone={
                  ticket.status === "Valid"
                    ? "good"
                    : ticket.status === "Used"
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
