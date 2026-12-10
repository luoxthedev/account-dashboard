import { cookies } from "next/headers";

const SESSION_COOKIE = "account_vault_session";

function bufferToHex(buf: ArrayBuffer): string {
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

async function sessionToken(): Promise<string> {
  const password = process.env.DASHBOARD_PASSWORD?.trim() ?? "";
  const secret =
    process.env.SESSION_SECRET?.trim() ?? "account-vault-dev-secret";
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(password));
  return bufferToHex(sig);
}

export function isPasswordProtectionEnabled(): boolean {
  const password = process.env.DASHBOARD_PASSWORD?.trim();
  return Boolean(password);
}

export async function createSessionCookieValue(): Promise<string> {
  return sessionToken();
}

export async function isValidSessionCookie(
  value: string | undefined,
): Promise<boolean> {
  if (!isPasswordProtectionEnabled()) return true;
  if (!value) return false;
  const expected = await sessionToken();
  if (value.length !== expected.length) return false;
  let diff = 0;
  for (let i = 0; i < value.length; i++) {
    diff |= value.charCodeAt(i) ^ expected.charCodeAt(i);
  }
  return diff === 0;
}

export async function isAuthenticated(): Promise<boolean> {
  const store = await cookies();
  return isValidSessionCookie(store.get(SESSION_COOKIE)?.value);
}

export function sessionCookieName(): string {
  return SESSION_COOKIE;
}