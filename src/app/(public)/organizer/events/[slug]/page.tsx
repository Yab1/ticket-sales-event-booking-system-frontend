"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { use, useEffect } from "react";

import { useQuery } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";

import { DeskHeader, DeskLink, DeskPanel } from "@/components/desk/desk-ui";
import {
  CoverImageForm,
  EditEventForm,
  ManageEventStatus,
  TicketTypesEditor,
} from "@/components/desk/sample-forms";
import { fetchEvent, fetchTicketTypes } from "@/lib/api/loaders";
import { listResults } from "@/lib/api/ticketing";
import {
  eventPath,
  formatDateOnly,
  formatTimeOnly,
  mediaUrl,
  organizerEventPath,
} from "@/lib/catalog";

export default function ManageOrganizerEventPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = use(params);
  const router = useRouter();
  const eventQuery = useQuery({
    queryKey: ["event", slug],
    queryFn: () => fetchEvent(slug),
  });
  const event = eventQuery.data;

  useEffect(() => {
    if (!event) {
      return;
    }
    if (slug !== event.reference_id) {
      router.replace(organizerEventPath(event));
    }
  }, [event, router, slug]);

  const ticketTypesQuery = useQuery({
    queryKey: ["ticket-types", event?.id],
    queryFn: () => fetchTicketTypes(event!.id),
    enabled: Boolean(event?.id),
  });
  const tickets = listResults(ticketTypesQuery.data ?? []);

  if (eventQuery.isLoading || !event) {
    return (
      <main className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
        <p className="text-sm text-white/55">Loading event...</p>
      </main>
    );
  }

  const cover = mediaUrl(event.cover_image);

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <Link
        href="/organizer/events"
        className="inline-flex items-center gap-2 text-sm text-white/55 transition hover:text-amber-300"
      >
        <ArrowLeft className="h-4 w-4" />
        All events
      </Link>

      <div className="mt-6">
        <DeskHeader
          eyebrow={event.reference_id}
          title={event.title}
          description={`${formatDateOnly(event.starts_at)} · ${formatTimeOnly(event.starts_at)} · ${event.venue}`}
          actions={
            <DeskLink href={eventPath(event)} tone="solid">
              {event.status === "published" ? "Public view" : "Preview"}
            </DeskLink>
          }
        />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        <DeskPanel title="Cover image">
          <CoverImageForm event={event} coverUrl={cover} />
          <div className="mt-5">
            <ManageEventStatus
              eventId={event.id}
              referenceId={event.reference_id}
              status={event.status}
            />
          </div>
        </DeskPanel>
        <DeskPanel title="Event details">
          <EditEventForm event={event} />
        </DeskPanel>
      </div>

      <div className="mt-6">
        <DeskPanel title="Ticket types">
          {ticketTypesQuery.isLoading ? (
            <p className="text-sm text-white/55">Loading tickets...</p>
          ) : (
            <TicketTypesEditor event={event} tickets={tickets} />
          )}
        </DeskPanel>
      </div>
    </main>
  );
}
