import Link from "next/link";

import { DeskHeader, DeskLink, DeskTable, StatusPill } from "@/components/desk/desk-ui";
import { money, sampleBookings } from "@/lib/sample-desk";
import { definePageMetadata } from "@/lib/seo";

export const generateMetadata = definePageMetadata({
  title: "Bookings",
  description: "Your booking and payment history.",
});

export default function BookingsPage() {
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
          rows={sampleBookings.map((booking) => [
            booking.reference,
            <div key={`${booking.id}-event`}>
              <div>{booking.eventTitle}</div>
              <div className="text-xs text-white/50">{booking.paidAt}</div>
            </div>,
            `${booking.quantity} × ${booking.ticketName}`,
            money(booking.totalEtb),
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
