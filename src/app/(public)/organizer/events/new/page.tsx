import Link from "next/link";

import { ArrowLeft } from "lucide-react";

import { DeskHeader, DeskLink } from "@/components/desk/desk-ui";
import { CreateEventForm } from "@/components/desk/sample-forms";
import { definePageMetadata } from "@/lib/seo";

export const generateMetadata = definePageMetadata({ title: "Create event" });

export default function CreateEventPage() {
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
          eyebrow="Organizer"
          title="Create event"
          description="Save a private draft with a cover, details, and one ticket type. Publish when the lineup is ready."
          actions={<DeskLink href="/organizer/events">All events</DeskLink>}
        />
      </div>

      <div className="mt-8">
        <CreateEventForm />
      </div>
    </main>
  );
}
