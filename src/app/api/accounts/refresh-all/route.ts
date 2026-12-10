import { NextResponse } from "next/server";
import { refreshAllAccounts } from "@/lib/accounts";
import { assertSameOriginMutation } from "@/lib/http";
import { isAuthenticated } from "@/lib/auth";

export async function POST(request: Request) {
  const blocked = assertSameOriginMutation(request);
  if (blocked) return blocked;

  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
  }

  const accounts = await refreshAllAccounts();
  return NextResponse.json({ accounts });
}