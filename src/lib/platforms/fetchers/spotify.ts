import { PlatformFetchError, readJsonBody } from "@/lib/http";
import type { AccountProfile, PlatformFetcher } from "../types";

type SpotifyTokenResponse = {
  accessToken?: string;
  isAnonymous?: boolean;
};

type SpotifyMe = {
  id: string;
  display_name?: string | null;
  email?: string;
  product?: string;
  images?: { url: string; height: number | null; width: number | null }[];
  followers?: { total: number };
  country?: string;
};

async function getAccessToken(spDc: string): Promise<string> {
  const url =
    "https://open.spotify.com/api/token?reason=transport&productType=web_player";
  const response = await fetch(url, {
    headers: {
      Cookie: `sp_dc=${spDc.trim()}`,
      "User-Agent": "AccountVaultDashboard/1.0",
    },
    cache: "no-store",
  });

  if (!response.ok) {
    throw new PlatformFetchError(
      "Cookie sp_dc refusé par Spotify.",
      response.status,
    );
  }

  const data = await readJsonBody<SpotifyTokenResponse>(response);
  if (!data?.accessToken || data.isAnonymous) {
    throw new PlatformFetchError("sp_dc invalide ou session anonyme.");
  }
  return data.accessToken;
}

export const spotifyFetcher: PlatformFetcher = {
  async fetchProfile(secret) {
    const accessToken = await getAccessToken(secret);
    const response = await fetch("https://api.spotify.com/v1/me", {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "User-Agent": "AccountVaultDashboard/1.0",
      },
      cache: "no-store",
    });

    if (!response.ok) {
      throw new PlatformFetchError(
        `Spotify API: ${response.status}`,
        response.status,
      );
    }

    const me = await readJsonBody<SpotifyMe>(response);
    if (!me?.id) {
      throw new PlatformFetchError("Réponse Spotify illisible.");
    }

    const avatar = me.images?.sort(
      (a, b) => (b.height ?? 0) - (a.height ?? 0),
    )[0]?.url;

    const profile: AccountProfile = {
      displayName: me.display_name?.trim() || me.id,
      userId: me.id,
      avatarUrl: avatar,
      extra: {
        product: me.product ?? "unknown",
        followers: me.followers?.total ?? 0,
        country: me.country ?? "",
      },
    };
    if (me.email) {
      profile.email = me.email;
    }
    return profile;
  },
};