import Link from "next/link";
import { notFound } from "next/navigation";

import { DeskHeader, DeskPanel } from "@/components/desk/desk-ui";
import { CheckoutForm } from "@/components/desk/sample-forms";
import { eventBySlug } from "@/lib/catalog";
import { createMetadata } from "@/lib/seo";

export const metadata = createMetadata({
  title: "Checkout",
  description: "Review your booking and simulate payment.",
});

export default async function CheckoutPage({
  searchParams,
}: {
  searchParams: Promise<{ event?: string; ticket?: string; qty?: string }>;
}) {
  const params = await searchParams;
  const event = eventBySlug(params.event ?? "");
  const ticket = event?.tickets.find((item) => item.id === params.ticket);
  const quantity = Math.max(1, Number(params.qty) || 1);

  if (!event || !ticket) {
    notFound();
  }

  return (
    <main className="mx-auto max-w-lg px-4 py-12">
      <DeskHeader
        eyebrow="Checkout"
        title="Booking summary"
        description="Confirm the tickets, then simulate payment. Totals stay on this page until the API is connected."
        actions={
          <Link
            href={`/events/${event.slug}`}
            className="inline-flex h-10 items-center rounded-full border border-white/20 px-4 text-sm"
          >
            Edit selection
          </Link>
        }
      />
      <div className="mt-8">
        <DeskPanel>
          <CheckoutForm
            eventTitle={event.title}
            eventSlug={event.slug}
            ticketName={ticket.name}
            quantity={Math.min(quantity, ticket.maxPerOrder)}
            unitPrice={ticket.priceEtb}
          />
        </DeskPanel>
      </div>
    </main>
  );
}
