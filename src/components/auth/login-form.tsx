"use client";

import { useSearchParams } from "next/navigation";

import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ApiError, api } from "@/lib/api/client";
import { endpoints } from "@/lib/api/endpoints";
import { safeReturnPath } from "@/lib/auth/return-path";
import type { Session } from "@/lib/auth/types";

const schema = z.object({
  email: z.email(),
  password: z.string().min(8, "Use at least 8 characters"),
});

type FormValues = z.infer<typeof schema>;

function homeForRole(role: string | null | undefined) {
  if (role === "scanner") return "/scan";
  if (role === "pos") return "/pos";
  if (role === "organizer") return "/organizer";
  if (role === "administrator" || role === "admin") return "/admin";
  if (role === "attendee") return "/bookings";
  return "/";
}

export function LoginForm() {
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { email: "", password: "" },
  });

  async function onSubmit(values: FormValues) {
    try {
      const session = await api<Session>(endpoints.login, {
        method: "POST",
        body: values,
      });
      queryClient.setQueryData(["session"], session);
      const next = safeReturnPath(
        searchParams.get("next"),
        homeForRole(session?.user?.role)
      );
      // Full navigation so auth cookies are definitely present on the next document.
      window.location.assign(next);
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "Login failed");
    }
  }

  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={form.handleSubmit(onSubmit)}
    >
      <div className="flex flex-col gap-2">
        <Label htmlFor="email">Email</Label>
        <Input id="email" type="email" {...form.register("email")} />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="password">Password</Label>
        <Input id="password" type="password" {...form.register("password")} />
      </div>
      <Button type="submit" disabled={form.formState.isSubmitting}>
        Sign in
      </Button>
    </form>
  );
}
