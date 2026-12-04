"use client";

import Link from "next/link";
import { use } from "react";

import { useQuery } from "@tanstack/react-query";

import { DeskHeader, DeskLink, DeskPanel, StatusPill } from "@/components/desk/desk-ui";
import { fetchBooking } from "@/lib/api/loaders";
import { formatEtb } from "@/lib/catalog";

export default function BookingDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const bookingQuery = useQuery({
    queryKey: ["booking", id],
    queryFn: () => fetchBooking(id),
  });
  const booking = bookingQuery.data;

  if (!booking) {
    return (
      <main className="mx-auto max-w-lg px-4 py-12">
        <p className="text-sm text-white/60">Loading booking...</p>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-lg px-4 py-12">
      <DeskHeader
        eyebrow="Booking"
        title={booking.reference_id}
        description={booking.event_id}
        actions={
          <>
            <DeskLink href="/bookings">All bookings</DeskLink>
            {booking.status === "confirmed" ? (
              <DeskLink href="/tickets" tone="solid">
                Open tickets
              </DeskLink>
            ) : null}
          </>
        }
      />
      <div className="mt-8 space-y-4">
        <DeskPanel title="Summary">
          <dl className="space-y-3 text-sm">
            <Row label="Status">
              <StatusPill
                label={booking.status}
                tone={
                  booking.status === "confirmed"
                    ? "good"
                    : booking.status === "failed"
                      ? "bad"
                      : "warn"
                }
              />
            </Row>
            <Row label="Tickets">
              {booking.items.map((item) => `${item.quantity} × ${item.ticket_type_id}`).join(", ")}
            </Row>
            <Row label="Total">{formatEtb(booking.gross)}</Row>
            <Row label="Payment">{booking.payment?.status ?? "Not started"}</Row>
          </dl>
        </DeskPanel>
        {booking.status === "pending" ? (
          <DeskPanel>
            <p className="text-sm text-white/70">
              This booking is waiting on payment. Start the payment again from the event page.
            </p>
          </DeskPanel>
        ) : null}
      </div>
    </main>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4">
      <dt className="text-white/60">{label}</dt>
      <dd className="text-right">{children}</dd>
    </div>
  );
}
