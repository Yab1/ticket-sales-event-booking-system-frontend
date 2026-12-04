import { DeskHeader, DeskLink } from "@/components/desk/desk-ui";
import { ScanForm } from "@/components/desk/sample-forms";
import { definePageMetadata } from "@/lib/seo";

export const generateMetadata = definePageMetadata({ title: "Check in" });

export default function ScanPage() {
  return (
    <main className="mx-auto max-w-lg px-4 py-12">
      <DeskHeader
        eyebrow="Scanner"
        title="Check in"
        description="Use DEMO-VALID for a good ticket and DEMO-USED for one that was already scanned."
        actions={<DeskLink href="/scan/attendance">Attendance</DeskLink>}
      />
      <div className="mt-8">
        <ScanForm />
      </div>
    </main>
  );
}
