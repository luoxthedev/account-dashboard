import { NextResponse } from "next/server";
import { refreshAccount } from "@/lib/accounts";
import { assertSameOriginMutation } from "@/lib/http";
import { isAuthenticated } from "@/lib/auth";

type Params = { params: Promise<{ id: string }> };

export async function POST(request: Request, { params }: Params) {
  const blocked = assertSameOriginMutation(request);
  if (blocked) return blocked;

  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
  }

  const { id } = await params;
  try {
    const account = await refreshAccount(id);
    return NextResponse.json({ account });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Synchronisation impossible.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}