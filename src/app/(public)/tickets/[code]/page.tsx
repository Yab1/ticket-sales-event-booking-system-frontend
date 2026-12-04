import Link from "next/link";
import { notFound } from "next/navigation";

import { DeskHeader, DeskLink, StatusPill } from "@/components/desk/desk-ui";
import { sampleTickets } from "@/lib/sample-desk";
import { createMetadata } from "@/lib/seo";

export function generateStaticParams() {
  return sampleTickets.map((ticket) => ({ code: ticket.code }));
}

export async function generateMetadata({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const ticket = sampleTickets.find((item) => item.code === code);
  return createMetadata({
    title: ticket ? ticket.code : "Ticket",
    description: ticket?.eventTitle,
  });
}

export default async function TicketDetailPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  const ticket = sampleTickets.find((item) => item.code === code);
  if (!ticket) {
    notFound();
  }

  return (
    <main className="mx-auto max-w-md px-4 py-12">
      <DeskHeader
        eyebrow="Ticket"
        title={ticket.eventTitle}
        description={`${ticket.ticketName} · ${ticket.when} · ${ticket.venue}`}
        actions={<DeskLink href="/tickets">All tickets</DeskLink>}
      />
      <div className="mt-8 rounded-[2rem] border border-white/10 bg-white p-6 text-black">
        <div className="grid grid-cols-8 gap-1">
          {Array.from({ length: 64 }, (_, index) => (
            <span
              key={index}
              className={`aspect-square ${
                index % 3 === 0 || index % 7 === 0 || ticket.code.length % (index + 1) === 0
                  ? "bg-black"
                  : "bg-white"
              }`}
            />
          ))}
        </div>
        <p className="mt-4 text-center text-xs tracking-[0.2em]">{ticket.code}</p>
      </div>
      <div className="mt-4 flex items-center justify-between gap-3 text-sm">
        <StatusPill
          label={ticket.status}
          tone={
            ticket.status === "Valid" ? "good" : ticket.status === "Used" ? "warn" : "bad"
          }
        />
        <Link href={`/bookings`} className="text-white/60 underline">
          Booking {ticket.bookingRef}
        </Link>
      </div>
      <p className="mt-4 text-sm text-white/60">
        {ticket.status === "Valid"
          ? "Valid. Show this code at the door."
          : ticket.status === "Used"
            ? "Already checked in."
            : "This ticket is not valid for entry."}
      </p>
    </main>
  );
}
