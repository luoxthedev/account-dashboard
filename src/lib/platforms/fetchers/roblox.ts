import { PlatformFetchError, readJsonBody } from "@/lib/http";
import type { AccountProfile, PlatformFetcher } from "../types";

type RobloxAuth = { id: number; name: string; displayName: string };

type RobloxUser = {
  id: number;
  name: string;
  displayName: string;
  description?: string;
  hasVerifiedBadge?: boolean;
};

type RobloxAvatar = {
  data?: { imageUrl?: string }[];
};

function cookieHeader(secret: string): string {
  const value = secret.trim();
  const token = value.includes(".ROBLOSECURITY=")
    ? value.split(".ROBLOSECURITY=")[1]?.split(";")[0] ?? value
    : value;
  return `.ROBLOSECURITY=${token}`;
}

export const robloxFetcher: PlatformFetcher = {
  async fetchProfile(secret) {
    const cookie = cookieHeader(secret);

    const authRes = await fetch(
      "https://users.roblox.com/v1/users/authenticated",
      {
        headers: {
          Cookie: cookie,
          "User-Agent": "AccountVaultDashboard/1.0",
        },
        cache: "no-store",
      },
    );

    if (!authRes.ok) {
      throw new PlatformFetchError(
        authRes.status === 401
          ? "Cookie Roblox invalide."
          : `Roblox auth: ${authRes.status}`,
        authRes.status,
      );
    }

    const auth = await readJsonBody<RobloxAuth>(authRes);
    if (!auth?.id) {
      throw new PlatformFetchError("Session Roblox illisible.");
    }

    const [userRes, avatarRes] = await Promise.all([
      fetch(`https://users.roblox.com/v1/users/${auth.id}`, {
        cache: "no-store",
      }),
      fetch(
        `https://thumbnails.roblox.com/v1/users/avatar-headshot?userIds=${auth.id}&size=150x150&format=Png&isCircular=false`,
        { cache: "no-store" },
      ),
    ]);

    const user = userRes.ok
      ? await readJsonBody<RobloxUser>(userRes)
      : null;
    const avatarData = avatarRes.ok
      ? await readJsonBody<RobloxAvatar>(avatarRes)
      : null;

    return {
      displayName: user?.displayName ?? auth.displayName,
      username: user?.name ?? auth.name,
      userId: String(auth.id),
      avatarUrl: avatarData?.data?.[0]?.imageUrl,
      extra: {
        verified: Boolean(user?.hasVerifiedBadge),
      },
    };
  },
};