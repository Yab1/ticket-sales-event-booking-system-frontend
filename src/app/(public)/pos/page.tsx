"use client";

import { DeskHeader, DeskLink, DeskPanel } from "@/components/desk/desk-ui";
import { PosSaleForm } from "@/components/desk/sample-forms";

export default function PosPage() {
  return (
    <main className="mx-auto max-w-xl px-4 py-10 sm:px-6 lg:py-14">
      <DeskHeader
        eyebrow="Point of sale"
        title="Cash sale"
        description="Pick the event and ticket, take the cash, and issue the pass."
        actions={<DeskLink href="/pos/sales">Sales history</DeskLink>}
      />
      <div className="mt-10">
        <DeskPanel>
          <PosSaleForm />
        </DeskPanel>
      </div>
    </main>
  );
}
