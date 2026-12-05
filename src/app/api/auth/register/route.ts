import { NextResponse } from "next/server";

import { z } from "zod";

import { authResponse } from "@/app/api/auth/session-cookie";
import { callBackend, upstreamFailure } from "@/lib/api/backend";
import { backendEndpoints } from "@/lib/api/endpoints";
import { toSession } from "@/lib/auth/session-user";

const registerSchema = z.object({
  username: z.string().min(1),
  email: z.email(),
  password: z.string().min(8),
  phone_number: z.number().int().nullable().optional(),
});

export async function POST(request: Request) {
  const parsed = registerSchema.safeParse(await request.json());
  if (!parsed.success) {
    return Response.json({ message: "Invalid registration" }, { status: 400 });
  }

  const upstream = await callBackend(backendEndpoints.attendeeRegister, {
    body: parsed.data,
  });
  if (!upstream) {
    return Response.json(
      { message: "API_URL is not configured" },
      { status: 500 }
    );
  }
  if (!upstream.ok) {
    return upstreamFailure(upstream);
  }

  const login = await callBackend(backendEndpoints.login, {
    body: {
      email: parsed.data.email,
      password: parsed.data.password,
    },
  });
  if (!login) {
    return Response.json(
      { message: "API_URL is not configured" },
      { status: 500 }
    );
  }
  if (!login.ok) {
    return upstreamFailure(login);
  }

  const tokens = (await login.json()) as {
    result: { access: string; refresh: string };
  };

  const me = await callBackend(backendEndpoints.me, {
    method: "GET",
    headers: { Authorization: `Bearer ${tokens.result.access}` },
  });
  if (!me) {
    return Response.json(
      { message: "API_URL is not configured" },
      { status: 500 }
    );
  }
  if (!me.ok) {
    return upstreamFailure(me);
  }

  const body = (await me.json()) as {
    result: {
      user: {
        id: string;
        username: string;
        email: string;
        phone_number: number | null;
        is_active: boolean;
        is_staff: boolean;
        is_admin: boolean;
        is_superuser: boolean;
        roles: string[];
        role: string | null;
        must_change_password: boolean;
        organizer_status: string | null;
      };
    };
  };

  return authResponse(NextResponse.json(toSession(body.result)), tokens.result);
}
