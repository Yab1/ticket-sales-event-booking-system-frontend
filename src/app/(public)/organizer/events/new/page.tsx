import { DeskHeader, DeskLink, DeskPanel } from "@/components/desk/desk-ui";
import { CreateEventForm } from "@/components/desk/sample-forms";
import { definePageMetadata } from "@/lib/seo";

export const generateMetadata = definePageMetadata({ title: "Create event" });

export default function CreateEventPage() {
  return (
    <main className="mx-auto max-w-2xl px-4 py-10 sm:px-6 lg:py-14">
      <DeskHeader
        eyebrow="Organizer"
        title="Create event"
        description="Save a draft with one ticket type, then publish when the lineup is ready."
        actions={<DeskLink href="/organizer/events">All events</DeskLink>}
      />
      <div className="mt-10">
        <DeskPanel>
          <CreateEventForm />
        </DeskPanel>
      </div>
    </main>
  );
}
