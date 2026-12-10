import { PlatformFetchError, readJsonBody } from "@/lib/http";
import type { AccountProfile, PlatformFetcher } from "../types";

type MinecraftProfile = {
  id: string;
  name: string;
  skins?: { id: string; state: string; url: string; variant: string }[];
  capes?: { id: string; state: string; url: string; alias: string }[];
};

function normalizeBearer(secret: string): string {
  const trimmed = secret.trim();
  if (trimmed.toLowerCase().startsWith("bearer ")) {
    return trimmed.slice(7).trim();
  }
  return trimmed;
}

export const minecraftFetcher: PlatformFetcher = {
  async fetchProfile(secret) {
    const token = normalizeBearer(secret);
    const response = await fetch(
      "https://api.minecraftservices.com/minecraft/profile",
      {
        headers: {
          Authorization: `Bearer ${token}`,
          "User-Agent": "AccountVaultDashboard/1.0",
        },
        cache: "no-store",
      },
    );

    if (!response.ok) {
      throw new PlatformFetchError(
        response.status === 401
          ? "Jeton Minecraft invalide ou expiré."
          : `Minecraft Services: ${response.status}`,
        response.status,
      );
    }

    const profile = await readJsonBody<MinecraftProfile>(response);
    if (!profile?.id) {
      throw new PlatformFetchError("Profil Minecraft illisible.");
    }

    const activeSkin = profile.skins?.find((s) => s.state === "ACTIVE");

    return {
      displayName: profile.name,
      username: profile.name,
      userId: profile.id,
      avatarUrl: activeSkin
        ? `https://mc-heads.net/avatar/${profile.name}/128`
        : `https://mc-heads.net/avatar/${profile.name}/128`,
      extra: {
        capes: profile.capes?.length ?? 0,
      },
    };
  },
};