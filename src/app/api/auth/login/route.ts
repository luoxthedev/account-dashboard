import { NextResponse } from "next/server";
import { z } from "zod";
import {
  createSessionCookieValue,
  isPasswordProtectionEnabled,
  sessionCookieName,
} from "@/lib/auth";
import { assertSameOriginMutation } from "@/lib/http";

const loginSchema = z.object({
  password: z.string(),
});

export async function POST(request: Request) {
  const blocked = assertSameOriginMutation(request);
  if (blocked) return blocked;

  if (!isPasswordProtectionEnabled()) {
    return NextResponse.json({ ok: true, protection: false });
  }

  const body = await request.json().catch(() => null);
  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Mot de passe requis" }, { status: 400 });
  }

  const expected = process.env.DASHBOARD_PASSWORD?.trim() ?? "";
  if (parsed.data.password !== expected) {
    return NextResponse.json({ error: "Mot de passe incorrect" }, { status: 401 });
  }

  const response = NextResponse.json({ ok: true, protection: true });
  response.cookies.set(sessionCookieName(), await createSessionCookieValue(), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
  return response;
}