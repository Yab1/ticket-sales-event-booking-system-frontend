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
  username: z.string().min(1, "Username is required"),
  email: z.email(),
  password: z.string().min(8, "Use at least 8 characters"),
  phone_number: z.string().transform((value) => value.trim()),
});

type FormValues = z.infer<typeof schema>;

export function RegisterForm() {
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { username: "", email: "", password: "", phone_number: "" },
  });

  async function onSubmit(values: FormValues) {
    try {
      const session = await api<Session>(endpoints.register, {
        method: "POST",
        body: {
          username: values.username,
          email: values.email,
          password: values.password,
          phone_number: values.phone_number
            ? Number(values.phone_number)
            : null,
        },
      });
      queryClient.setQueryData(["session"], session);
      window.location.assign(
        safeReturnPath(searchParams.get("next"), "/bookings")
      );
    } catch (error) {
      toast.error(
        error instanceof ApiError ? error.message : "Registration failed"
      );
    }
  }

  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={form.handleSubmit(onSubmit)}
    >
      <div className="flex flex-col gap-2">
        <Label htmlFor="username">Username</Label>
        <Input id="username" {...form.register("username")} />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="email">Email</Label>
        <Input id="email" type="email" {...form.register("email")} />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="phone_number">Phone number</Label>
        <Input
          id="phone_number"
          inputMode="numeric"
          {...form.register("phone_number")}
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="password">Password</Label>
        <Input id="password" type="password" {...form.register("password")} />
      </div>
      <Button type="submit" disabled={form.formState.isSubmitting}>
        Create account
      </Button>
    </form>
  );
}
