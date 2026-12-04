import { DeskHeader, DeskLink, DeskPanel } from "@/components/desk/desk-ui";
import { PlatformFeeForm } from "@/components/desk/sample-forms";
import { definePageMetadata } from "@/lib/seo";

export const generateMetadata = definePageMetadata({
  title: "Platform fee",
  description: "Configure the platform fee setting.",
});

export default function AdminFeesPage() {
  return (
    <main className="mx-auto max-w-lg px-4 py-12">
      <DeskHeader
        eyebrow="Administrator"
        title="Platform fee"
        description="The fee is taken from each ticket sale before the organizer balance increases."
        actions={<DeskLink href="/admin">Dashboard</DeskLink>}
      />
      <div className="mt-8">
        <DeskPanel>
          <PlatformFeeForm />
        </DeskPanel>
      </div>
    </main>
  );
}
