"use client";

import { DeskHeader, DeskLink, DeskPanel } from "@/components/desk/desk-ui";
import { ScanForm } from "@/components/desk/sample-forms";

export default function ScanPage() {
  return (
    <main className="mx-auto max-w-xl px-4 py-10 sm:px-6 lg:py-14">
      <DeskHeader
        eyebrow="Scanner"
        title="Check in"
        description="Paste the QR token or ticket reference, then confirm entry."
        actions={<DeskLink href="/scan/attendance">Attendance</DeskLink>}
      />
      <div className="mt-10">
        <DeskPanel>
          <ScanForm />
        </DeskPanel>
      </div>
    </main>
  );
}
