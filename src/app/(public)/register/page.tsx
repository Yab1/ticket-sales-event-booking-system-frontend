import Link from "next/link";

import { RegisterForm } from "@/components/auth/register-form";
import { definePageMetadata } from "@/lib/seo";

export const generateMetadata = definePageMetadata({ title: "Create account" });

export default function RegisterPage() {
  return (
    <main className="mx-auto flex max-w-sm flex-col gap-6 px-6 py-16">
      <div>
        <p className="text-xs tracking-[0.2em] text-white/50 uppercase">
          Attendee
        </p>
        <h1 className="mt-3 text-3xl font-medium">Create account</h1>
        <p className="mt-3 text-sm text-white/70">
          Register as an attendee. Organizers use a separate approval form.
        </p>
      </div>
      <RegisterForm />
      <div className="flex justify-between text-sm text-white/70">
        <Link href="/login">Already have an account</Link>
        <Link href="/organizer/register">Host an event</Link>
      </div>
    </main>
  );
}
