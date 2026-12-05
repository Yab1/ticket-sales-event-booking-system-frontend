import Link from "next/link";

import { ResetPasswordForm } from "@/components/auth/reset-password-form";
import { definePageMetadata } from "@/lib/seo";

export const generateMetadata = definePageMetadata({
  title: "Reset password",
});

export default function ResetPasswordPage() {
  return (
    <main className="mx-auto flex max-w-sm flex-col gap-6 px-6 py-16">
      <div>
        <p className="text-xs tracking-[0.2em] text-white/50 uppercase">
          Account
        </p>
        <h1 className="mt-3 text-3xl font-medium">Reset password</h1>
        <p className="mt-3 text-sm text-white/70">
          Use the reset link parameters from the backend email flow.
        </p>
      </div>
      <ResetPasswordForm />
      <Link className="text-sm text-white/70" href="/login">
        Back to sign in
      </Link>
    </main>
  );
}
