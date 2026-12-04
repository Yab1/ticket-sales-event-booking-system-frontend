import Link from "next/link";
import { notFound } from "next/navigation";

import { DeskHeader, DeskLink, DeskPanel, StatusPill } from "@/components/desk/desk-ui";
import { money, sampleBookings } from "@/lib/sample-desk";
import { createMetadata } from "@/lib/seo";

export function generateStaticParams() {
  return sampleBookings.map((booking) => ({ id: booking.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const booking = sampleBookings.find((item) => item.id === id);
  return createMetadata({
    title: booking ? booking.reference : "Booking",
    description: booking?.eventTitle,
  });
}

export default async function BookingDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const booking = sampleBookings.find((item) => item.id === id);
  if (!booking) {
    notFound();
  }

  return (
    <main className="mx-auto max-w-lg px-4 py-12">
      <DeskHeader
        eyebrow="Booking"
        title={booking.reference}
        description={booking.eventTitle}
        actions={
          <>
            <DeskLink href="/bookings">All bookings</DeskLink>
            {booking.status === "Confirmed" ? (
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
                  booking.status === "Confirmed"
                    ? "good"
                    : booking.status === "Failed"
                      ? "bad"
                      : "warn"
                }
              />
            </Row>
            <Row label="Event">
              <Link href={`/events/${booking.eventSlug}`} className="underline">
                {booking.eventTitle}
              </Link>
            </Row>
            <Row label="Tickets">
              {booking.quantity} × {booking.ticketName}
            </Row>
            <Row label="Total">{money(booking.totalEtb)}</Row>
            <Row label="Paid">{booking.paidAt}</Row>
          </dl>
        </DeskPanel>
        {booking.status === "Pending payment" ? (
          <DeskPanel>
            <p className="text-sm text-white/70">
              This sample booking is waiting on payment.{" "}
              <Link
                href={`/checkout?event=${booking.eventSlug}&ticket=regular&qty=${booking.quantity}`}
                className="underline"
              >
                Continue to checkout
              </Link>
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
