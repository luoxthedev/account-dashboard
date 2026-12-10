import { PlatformFetchError, readJsonBody } from "@/lib/http";
import type { AccountProfile, PlatformFetcher } from "../types";

type GitHubUser = {
  id: number;
  login: string;
  name?: string | null;
  avatar_url?: string;
  email?: string | null;
  public_repos?: number;
  total_private_repos?: number;
  followers?: number;
  plan?: { name?: string } | null;
};

function normalizeToken(raw: string): string {
  return raw.trim().replace(/^(bearer|token)\s+/i, "");
}

export const githubFetcher: PlatformFetcher = {
  async fetchProfile(secret) {
    const response = await fetch("https://api.github.com/user", {
      headers: {
        Authorization: `Bearer ${normalizeToken(secret)}`,
        Accept: "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
        "User-Agent": "AccountVaultDashboard/1.0",
      },
      cache: "no-store",
    });

    if (!response.ok) {
      throw new PlatformFetchError(
        response.status === 401
          ? "Token GitHub invalide ou expiré."
          : `GitHub a répondu ${response.status}.`,
        response.status,
      );
    }

    const user = await readJsonBody<GitHubUser>(response);
    if (!user?.id) {
      throw new PlatformFetchError("Réponse GitHub illisible.");
    }

    const extra: Record<string, string | number | boolean> = {
      publicRepos: user.public_repos ?? 0,
      followers: user.followers ?? 0,
    };
    if (typeof user.total_private_repos === "number") {
      extra.privateRepos = user.total_private_repos;
    }
    if (user.plan?.name) extra.plan = user.plan.name;

    const profile: AccountProfile = {
      displayName: user.name?.trim() || user.login,
      username: user.login,
      userId: String(user.id),
      avatarUrl: user.avatar_url,
      extra,
    };
    if (user.email) profile.email = user.email;
    return profile;
  },
};
