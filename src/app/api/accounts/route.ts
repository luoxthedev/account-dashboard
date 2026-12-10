import { NextResponse } from "next/server";
import { z } from "zod";
import {
  createAccount,
  listPublicAccounts,
  verifyAndPreview,
} from "@/lib/accounts";
import { isPlatformId, PLATFORMS } from "@/lib/platforms/config";
import { assertSameOriginMutation } from "@/lib/http";
import { isAuthenticated } from "@/lib/auth";

const createSchema = z.object({
  platform: z.string(),
  label: z.string().trim().max(120).optional().default(""),
  secret: z.string().trim().min(2),
});

export async function GET() {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
  }
  return NextResponse.json({ accounts: listPublicAccounts() });
}

export async function POST(request: Request) {
  const blocked = assertSameOriginMutation(request);
  if (blocked) return blocked;

  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Données invalides", details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const { platform, label, secret } = parsed.data;
  if (!isPlatformId(platform)) {
    return NextResponse.json({ error: "Plateforme inconnue" }, { status: 400 });
  }

  try {
    const profile = await verifyAndPreview(platform, secret);
    const account = createAccount({
      platform,
      label: label || profile.displayName || PLATFORMS[platform].name,
      secret,
      profile,
    });
    return NextResponse.json({ account }, { status: 201 });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Connexion impossible.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}