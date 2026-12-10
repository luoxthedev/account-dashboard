import { PlatformFetchError, readJsonBody } from "@/lib/http";
import type { PlatformFetcher } from "../types";

type ChessComPlayer = {
  player_id: number;
  username: string;
  name?: string;
  avatar?: string;
  title?: string;
  status?: string;
  followers?: number;
  country?: string;
};

type Rating = { last?: { rating?: number } };
type ChessComStats = {
  chess_rapid?: Rating;
  chess_blitz?: Rating;
  chess_bullet?: Rating;
};

function username(input: string): string {
  const value = input.trim();
  const link = value.match(/chess\.com\/member\/([^/?#]+)/i);
  const name = (link ? link[1] : value).replace(/^@/, "").toLowerCase();
  if (!/^[\w-]{3,25}$/.test(name)) {
    throw new PlatformFetchError("Pseudo Chess.com invalide.", 400);
  }
  return name;
}

const headers = { "User-Agent": "AccountVaultDashboard/1.0" };

export const chesscomFetcher: PlatformFetcher = {
  async fetchProfile(secret) {
    const name = username(secret);
    const base = `https://api.chess.com/pub/player/${encodeURIComponent(name)}`;
    const [playerRes, statsRes] = await Promise.all([
      fetch(base, { headers, cache: "no-store" }),
      fetch(`${base}/stats`, { headers, cache: "no-store" }),
    ]);

    if (playerRes.status === 404) {
      throw new PlatformFetchError("Joueur Chess.com introuvable. Vérifiez le pseudo.", 404);
    }
    if (!playerRes.ok) {
      throw new PlatformFetchError(`Chess.com a répondu ${playerRes.status}.`, playerRes.status);
    }

    const player = await readJsonBody<ChessComPlayer>(playerRes);
    if (!player?.username) {
      throw new PlatformFetchError("Réponse Chess.com illisible.");
    }
    const stats = statsRes.ok ? await readJsonBody<ChessComStats>(statsRes) : null;

    const extra: Record<string, string | number | boolean> = {};
    const rapid = stats?.chess_rapid?.last?.rating;
    const blitz = stats?.chess_blitz?.last?.rating;
    const bullet = stats?.chess_bullet?.last?.rating;
    if (rapid) extra.rapid = rapid;
    if (blitz) extra.blitz = blitz;
    if (bullet) extra.bullet = bullet;
    if (player.title) extra.title = player.title;
    if (player.status) extra.membership = player.status;
    extra.followers = player.followers ?? 0;
    const country = player.country?.split("/").pop();
    if (country && /^[A-Z]{2}$/.test(country)) extra.country = country;

    return {
      displayName: player.name?.trim() || player.username,
      username: player.username,
      userId: String(player.player_id),
      avatarUrl: player.avatar,
      extra,
    };
  },
};
