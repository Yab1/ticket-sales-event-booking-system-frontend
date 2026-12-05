import { DeskHeader, DeskLink, DeskPanel } from "@/components/desk/desk-ui";
import { OrganizerRegisterForm } from "@/components/desk/sample-forms";
import { definePageMetadata } from "@/lib/seo";

export const generateMetadata = definePageMetadata({ title: "Host an event" });

export default function OrganizerRegisterPage() {
  return (
    <main className="mx-auto max-w-lg px-4 py-10 sm:px-6 lg:py-14">
      <DeskHeader
        eyebrow="Organizers"
        title="Host an event"
        description="Tell us who is selling. The administrator approves the organizer before events go live."
        actions={<DeskLink href="/login">Sign in</DeskLink>}
      />
      <div className="mt-10">
        <DeskPanel>
          <OrganizerRegisterForm />
        </DeskPanel>
      </div>
    </main>
  );
}
