"use client";

import { DeskHeader, DeskLink, DeskPanel } from "@/components/desk/desk-ui";
import { PosSaleForm } from "@/components/desk/sample-forms";

export default function PosPage() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <DeskHeader
        eyebrow="Point of sale"
        title="Cash sale"
        description="Door and box-office sales. Staff take cash, pick a ticket type, and the pass is issued immediately."
        actions={
          <DeskLink href="/pos/sales" tone="solid">
            Sales history
          </DeskLink>
        }
      />
      <div className="mt-10">
        <DeskPanel title="New sale">
          <PosSaleForm />
        </DeskPanel>
      </div>
    </main>
  );
}
