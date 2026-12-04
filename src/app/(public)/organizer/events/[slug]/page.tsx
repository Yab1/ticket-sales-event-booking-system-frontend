import Link from "next/link";
import { notFound } from "next/navigation";

import { DeskHeader, DeskLink, DeskPanel } from "@/components/desk/desk-ui";
import { ManageEventForm } from "@/components/desk/sample-forms";
import { eventBySlug } from "@/lib/catalog";
import { money, organizerEvents } from "@/lib/sample-desk";
import { createMetadata } from "@/lib/seo";

export function generateStaticParams() {
  return organizerEvents.map((event) => ({ slug: event.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const row = organizerEvents.find((item) => item.slug === slug);
  return createMetadata({
    title: row ? `Manage ${row.title}` : "Manage event",
  });
}

export default async function ManageOrganizerEventPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const row = organizerEvents.find((item) => item.slug === slug);
  const catalog = eventBySlug(slug);
  if (!row) {
    notFound();
  }

  return (
    <main className="mx-auto max-w-3xl px-4 py-12">
      <DeskHeader
        eyebrow="Organizer"
        title={row.title}
        description={`${row.dateLabel} · ${row.sold}/${row.capacity} sold · ${money(row.grossEtb)}`}
        actions={
          <>
            <DeskLink href="/organizer/events">All events</DeskLink>
            {catalog ? (
              <DeskLink href={`/events/${catalog.slug}`} tone="solid">
                Public page
              </DeskLink>
            ) : null}
          </>
        }
      />
      <div className="mt-8 grid gap-4">
        <DeskPanel title="Status">
          <ManageEventForm title={row.title} status={row.status} />
        </DeskPanel>
        <DeskPanel title="Ticket types">
          {catalog ? (
            <ul className="space-y-3 text-sm">
              {catalog.tickets.map((ticket) => (
                <li key={ticket.id} className="flex items-center justify-between gap-3">
                  <span>
                    {ticket.name}
                    <span className="block text-xs text-white/50">
                      {ticket.remaining} left · max {ticket.maxPerOrder}
                    </span>
                  </span>
                  <span>{money(ticket.priceEtb)}</span>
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
