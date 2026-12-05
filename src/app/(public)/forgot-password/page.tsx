import Link from "next/link";

import { ForgotPasswordForm } from "@/components/auth/forgot-password-form";
import { definePageMetadata } from "@/lib/seo";

export const generateMetadata = definePageMetadata({
  title: "Forgot password",
});

export default function ForgotPasswordPage() {
  return (
    <main className="mx-auto flex max-w-sm flex-col gap-6 px-6 py-16">
      <div>
        <p className="text-xs tracking-[0.2em] text-white/50 uppercase">
          Account
        </p>
        <h1 className="mt-3 text-3xl font-medium">Forgot password</h1>
        <p className="mt-3 text-sm text-white/70">
          Request reset instructions if the backend exposes that flow.
        </p>
      </div>
      <ForgotPasswordForm />
      <Link className="text-sm text-white/70" href="/login">
        Back to sign in
      </Link>
    </main>
  );
}
