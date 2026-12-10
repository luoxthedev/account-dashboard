import { PlatformFetchError, readJsonBody } from "@/lib/http";
import type { PlatformFetcher } from "../types";

type BlueskyProfile = {
  did: string;
  handle: string;
  displayName?: string;
  avatar?: string;
  followersCount?: number;
  followsCount?: number;
  postsCount?: number;
};

/** Accepte « @pseudo.bsky.social », « pseudo » ou un lien bsky.app/profile/… */
function actor(input: string): string {
  let value = input.trim();
  const link = value.match(/bsky\.app\/profile\/([^/?#]+)/i);
  if (link) value = decodeURIComponent(link[1]);
  value = value.replace(/^@/, "").toLowerCase();
  if (!value.startsWith("did:") && !value.includes(".")) {
    value = `${value}.bsky.social`;
  }
  return value;
}

export const blueskyFetcher: PlatformFetcher = {
  async fetchProfile(secret) {
    const url = new URL("https://public.api.bsky.app/xrpc/app.bsky.actor.getProfile");
    url.searchParams.set("actor", actor(secret));
    const response = await fetch(url, {
      headers: { "User-Agent": "AccountVaultDashboard/1.0" },
      cache: "no-store",
    });

    if (response.status === 400 || response.status === 404) {
      throw new PlatformFetchError("Profil Bluesky introuvable. Vérifiez le pseudo.", 404);
    }
    if (!response.ok) {
      throw new PlatformFetchError(`Bluesky a répondu ${response.status}.`, response.status);
    }

    const profile = await readJsonBody<BlueskyProfile>(response);
    if (!profile?.did) {
      throw new PlatformFetchError("Réponse Bluesky illisible.");
    }

    return {
      displayName: profile.displayName?.trim() || profile.handle,
      username: profile.handle,
      userId: profile.did,
      avatarUrl: profile.avatar,
      extra: {
        followers: profile.followersCount ?? 0,
        follows: profile.followsCount ?? 0,
        posts: profile.postsCount ?? 0,
      },
    };
  },
};
