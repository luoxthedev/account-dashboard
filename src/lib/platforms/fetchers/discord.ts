import { PlatformFetchError, readJsonBody } from "@/lib/http";
import type { AccountProfile, PlatformFetcher } from "../types";

type DiscordUser = {
  id: string;
  username: string;
  global_name?: string | null;
  avatar?: string | null;
  email?: string;
  verified?: boolean;
  premium_type?: number;
};

function normalizeToken(raw: string): string {
  const trimmed = raw.trim();
  if (trimmed.toLowerCase().startsWith("bearer ")) {
    return trimmed.slice(7).trim();
  }
  return trimmed;
}

function avatarUrl(user: DiscordUser): string | undefined {
  if (!user.avatar) return undefined;
  const ext = user.avatar.startsWith("a_") ? "gif" : "png";
  return `https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.${ext}?size=256`;
}

export const discordFetcher: PlatformFetcher = {
  async fetchProfile(secret) {
    const token = normalizeToken(secret);
    const response = await fetch("https://discord.com/api/v10/users/@me", {
      headers: {
        Authorization: token,
        "User-Agent": "AccountVaultDashboard/1.0",
      },
      cache: "no-store",
    });

    if (!response.ok) {
      throw new PlatformFetchError(
        response.status === 401
          ? "Token Discord invalide ou expiré."
          : `Discord a répondu ${response.status}.`,
        response.status,
      );
    }

    const user = await readJsonBody<DiscordUser>(response);
    if (!user?.id) {
      throw new PlatformFetchError("Réponse Discord illisible.");
    }

    const displayName = user.global_name?.trim() || user.username;
    const profile: AccountProfile = {
      displayName,
      username: user.username,
      userId: user.id,
      avatarUrl: avatarUrl(user),
      extra: {
        premiumType: user.premium_type ?? 0,
        verified: Boolean(user.verified),
      },
    };
    if (user.email) {
      profile.email = user.email;
    }
    return profile;
  },
};