"use client";

import Link from "next/link";

import { useQuery } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";

import { DeskHeader, DeskLink, DeskPanel } from "@/components/desk/desk-ui";
import { OrganizerSettingsForm } from "@/components/desk/sample-forms";
import { useSession } from "@/hooks/use-session";
import { fetchOrganizerMe } from "@/lib/api/loaders";

export default function OrganizerSettingsPage() {
  const { data: session, isLoading: sessionLoading } = useSession();
  const organizerQuery = useQuery({
    queryKey: ["organizer-me"],
    queryFn: fetchOrganizerMe,
  });
  const organizer = organizerQuery.data;
  const user = session?.user;

  return (
    <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <Link
        href="/organizer"
        className="inline-flex items-center gap-2 text-sm text-white/55 transition hover:text-amber-300"
      >
        <ArrowLeft className="h-4 w-4" />
        Dashboard
      </Link>

      <div className="mt-6">
        <DeskHeader
          eyebrow="Organizer"
          title="Settings"
          description="Update your organization name and contact details."
          actions={<DeskLink href="/organizer">Dashboard</DeskLink>}
        />
      </div>

      <div className="mt-8">
        <DeskPanel title="Profile">
          {organizerQuery.isLoading || sessionLoading || !organizer || !user ? (
            <p className="text-sm text-white/55">Loading profile...</p>
          ) : (
            <OrganizerSettingsForm
              organizer={organizer}
              email={user.email}
              phoneNumber={user.phoneNumber}
              username={user.username}
            />
          )}
        </DeskPanel>
      </div>
    </main>
  );
}
