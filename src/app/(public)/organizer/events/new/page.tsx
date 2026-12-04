import { DeskHeader, DeskLink } from "@/components/desk/desk-ui";
import { CreateEventForm } from "@/components/desk/sample-forms";
import { definePageMetadata } from "@/lib/seo";

export const generateMetadata = definePageMetadata({ title: "Create event" });

export default function CreateEventPage() {
  return (
    <main className="mx-auto max-w-lg px-4 py-12">
      <DeskHeader
        eyebrow="Organizer"
        title="Create event"
        description="Save a draft with one ticket type. Publishing waits for the API."
        actions={<DeskLink href="/organizer/events">All events</DeskLink>}
      />
      <div className="mt-8">
        <CreateEventForm />
      </div>
    </main>
  );
}
