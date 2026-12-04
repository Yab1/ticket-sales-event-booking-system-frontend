"use client";

import Link from "next/link";

import { useQuery } from "@tanstack/react-query";

import { DeskHeader, DeskLink, DeskTable, StatusPill } from "@/components/desk/desk-ui";
import { fetchBookings } from "@/lib/api/loaders";
import { listResults } from "@/lib/api/ticketing";
import { formatEtb } from "@/lib/catalog";

export default function BookingsPage() {
  const bookingsQuery = useQuery({
    queryKey: ["bookings"],
    queryFn: () => fetchBookings({ limit: 50, offset: 0 }),
  });
  const bookings = listResults(bookingsQuery.data ?? []);

  return (
    <main className="mx-auto max-w-4xl px-4 py-12">
      <DeskHeader
        eyebrow="Attendee"
        title="Bookings"
        description="Confirmed, pending, and failed sample bookings for this demo account."
        actions={<DeskLink href="/tickets">My tickets</DeskLink>}
      />
      <div className="mt-8 rounded-3xl border border-white/10 bg-white/5 p-5">
        <DeskTable
          headers={["Reference", "Event", "Tickets", "Total", "Status", ""]}
          rows={bookings.map((booking) => [
            booking.reference_id,
            <div key={`${booking.id}-event`}>
              <div>{booking.event_id}</div>
              <div className="text-xs text-white/50">{booking.channel}</div>
            </div>,
            booking.items.map((item) => `${item.quantity} × ${item.ticket_type_id}`).join(", "),
            formatEtb(booking.gross),
            <StatusPill
              key={`${booking.id}-status`}
              label={booking.status}
              tone={
                booking.status === "Confirmed"
                  ? "good"
                  : booking.status === "Failed"
                    ? "bad"
                    : "warn"
              }
            />,
            <Link
              key={`${booking.id}-link`}
              href={`/bookings/${booking.id}`}
              className="text-white/70 underline"
            >
              View
            </Link>,
          ])}
        />
      </div>
    </main>
  );
}
