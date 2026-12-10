import { NextResponse } from "next/server";
import { deleteAccount } from "@/lib/accounts";
import { assertSameOriginMutation } from "@/lib/http";
import { isAuthenticated } from "@/lib/auth";

type Params = { params: Promise<{ id: string }> };

export async function DELETE(request: Request, { params }: Params) {
  const blocked = assertSameOriginMutation(request);
  if (blocked) return blocked;

  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
  }

  const { id } = await params;
  const removed = deleteAccount(id);
  if (!removed) {
    return NextResponse.json({ error: "Compte introuvable" }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}