import { notFound } from "next/navigation";

import { TicketPicker } from "@/components/events/ticket-picker";
import { Poster } from "@/components/site/site-frame";
import { eventBySlug, events } from "@/lib/catalog";
import { createMetadata } from "@/lib/seo";

export function generateStaticParams() {
  return events.map((event) => ({ slug: event.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const event = eventBySlug(slug);
  return createMetadata({
    title: event?.title ?? "Event",
    description: event?.summary,
  });
}

export default async function EventPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const event = eventBySlug(slug);
  if (!event) {
    notFound();
  }

  return (
    <main className="mx-auto grid max-w-6xl gap-10 px-4 py-10 lg:grid-cols-[1.1fr_0.9fr]">
      <div>
        <Poster tone={event.tone} title={event.category} className="aspect-[4/5] rounded-[2rem]" />
        <p className="mt-8 text-xs tracking-[0.2em] text-white/50 uppercase">{event.category}</p>
        <h1 className="mt-2 text-4xl font-medium tracking-tight">{event.title}</h1>
        <p className="mt-3 text-white/70">
          {event.dateLabel} · {event.timeLabel}
        </p>
        <h2 className="mt-10 text-lg font-medium">About this event</h2>
        <p className="mt-2 max-w-xl text-white/70">{event.summary}</p>
        <h2 className="mt-8 text-lg font-medium">Location</h2>
        <p className="mt-2 text-white/70">
          {event.venue}, {event.city}
        </p>
        <h2 className="mt-8 text-lg font-medium">Organizer</h2>
        <p className="mt-2 text-white/70">{event.organizer}</p>
      </div>
      <TicketPicker event={event} />
    </main>
  );
}
