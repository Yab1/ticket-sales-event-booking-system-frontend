import { DeskHeader, DeskLink } from "@/components/desk/desk-ui";
import { PosSaleForm } from "@/components/desk/sample-forms";
import { definePageMetadata } from "@/lib/seo";

export const generateMetadata = definePageMetadata({ title: "Point of sale" });

export default function PosPage() {
  return (
    <main className="mx-auto max-w-lg px-4 py-12">
      <DeskHeader
        eyebrow="Point of sale"
        title="Cash sale"
        description="Pick the ticket, take the cash, and hand over the ticket."
        actions={<DeskLink href="/pos/sales">Sales history</DeskLink>}
      />
      <div className="mt-8">
        <PosSaleForm />
      </div>
    </main>
  );
}
