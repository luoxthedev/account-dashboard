import { NextResponse } from "next/server";
import { PLATFORMS } from "@/lib/platforms/config";

export async function GET() {
  const platforms = Object.values(PLATFORMS).map(
    ({ id, name, mark, credentialKind, description, secretLabel, secretPlaceholder, secretHint, accent, accentMuted, gradientFrom, gradientTo }) => ({
      id,
      name,
      mark,
      credentialKind,
      description,
      secretLabel,
      secretPlaceholder,
      secretHint,
      accent,
      accentMuted,
      gradientFrom,
      gradientTo,
    }),
  );
  return NextResponse.json({ platforms });
}