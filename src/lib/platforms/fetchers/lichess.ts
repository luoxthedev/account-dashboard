import { PlatformFetchError, readJsonBody } from "@/lib/http";
import type { PlatformFetcher } from "../types";

type Perf = { rating?: number; games?: number; prov?: boolean };
type LichessUser = {
  id: string;
  username: string;
  title?: string;
  patron?: boolean;
  disabled?: boolean;
  perfs?: Record<string, Perf>;
  count?: { all?: number };
  profile?: { realName?: string; flag?: string };
};

function username(input: string): string {
  const value = input.trim();
  const link = value.match(/lichess\.org\/@\/([^/?#]+)/i);
  const name = (link ? link[1] : value).replace(/^@/, "");
  if (!/^[\w-]{2,30}$/.test(name)) {
    throw new PlatformFetchError("Pseudo Lichess invalide.", 400);
  }
  return name;
}

export const lichessFetcher: PlatformFetcher = {
  async fetchProfile(secret) {
    const name = username(secret);
    const response = await fetch(`https://lichess.org/api/user/${encodeURIComponent(name)}`, {
      headers: { Accept: "application/json", "User-Agent": "AccountVaultDashboard/1.0" },
      cache: "no-store",
    });

    if (response.status === 404) {
      throw new PlatformFetchError("Joueur Lichess introuvable. Vérifiez le pseudo.", 404);
    }
    if (!response.ok) {
      throw new PlatformFetchError(`Lichess a répondu ${response.status}.`, response.status);
    }

    const user = await readJsonBody<LichessUser>(response);
    if (!user?.id) {
      throw new PlatformFetchError("Réponse Lichess illisible.");
    }
    if (user.disabled) {
      throw new PlatformFetchError("Ce compte Lichess a été fermé.", 410);
    }

    const extra: Record<string, string | number | boolean> = {};
    for (const key of ["rapid", "blitz", "bullet"] as const) {
      const perf = user.perfs?.[key];
      if (perf?.rating && perf.games) extra[key] = perf.rating;
    }
    if (user.title) extra.title = user.title;
    extra.games = user.count?.all ?? 0;
    if (user.patron) extra.patron = true;

    return {
      displayName: user.profile?.realName?.trim() || user.username,
      username: user.username,
      userId: user.id,
      avatarUrl: undefined,
      extra,
    };
  },
};
