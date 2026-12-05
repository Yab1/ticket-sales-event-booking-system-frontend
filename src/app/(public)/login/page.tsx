import Link from "next/link";

import { LoginForm } from "@/components/auth/login-form";
import { definePageMetadata } from "@/lib/seo";

export const generateMetadata = definePageMetadata({ title: "Sign in" });

export default function LoginPage() {
  return (
    <main className="mx-auto flex max-w-sm flex-col gap-6 px-6 py-16">
      <div>
        <p className="text-xs tracking-[0.2em] text-white/50 uppercase">
          Account
        </p>
        <h1 className="mt-3 text-3xl font-medium">Sign in</h1>
        <p className="mt-3 text-sm text-white/70">
          Sign in with your ticketing account to open the right desk.
        </p>
      </div>
      <LoginForm />
      <div className="flex justify-between text-sm text-white/70">
        <Link href="/forgot-password">Forgot password</Link>
        <Link href="/register">Create account</Link>
      </div>
    </main>
  );
}
