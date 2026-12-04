import Link from "next/link";

import { SampleResetForm } from "@/components/desk/sample-forms";
import { definePageMetadata } from "@/lib/seo";

export const generateMetadata = definePageMetadata({
  title: "Reset password",
});

export default function ResetPasswordPage() {
  return (
    <main className="mx-auto flex max-w-sm flex-col gap-6 px-6 py-16">
      <div>
        <p className="text-xs tracking-[0.2em] text-white/50 uppercase">Account</p>
        <h1 className="mt-3 text-3xl font-medium">Reset password</h1>
        <p className="mt-3 text-sm text-white/70">Choose a new password for this sample account.</p>
      </div>
      <SampleResetForm />
      <Link className="text-sm text-white/70" href="/login">
        Back to sign in
      </Link>
    </main>
  );
}
