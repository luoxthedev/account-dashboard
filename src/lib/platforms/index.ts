import type { PlatformFetcher, PlatformId } from "./types";
import { discordFetcher } from "./fetchers/discord";
import { spotifyFetcher } from "./fetchers/spotify";
import { robloxFetcher } from "./fetchers/roblox";
import { minecraftFetcher } from "./fetchers/minecraft";
import { steamFetcher } from "./fetchers/steam";
import { githubFetcher } from "./fetchers/github";
import { blueskyFetcher } from "./fetchers/bluesky";
import { chesscomFetcher } from "./fetchers/chesscom";
import { lichessFetcher } from "./fetchers/lichess";

const fetchers: Record<PlatformId, PlatformFetcher> = {
  discord: discordFetcher,
  spotify: spotifyFetcher,
  roblox: robloxFetcher,
  minecraft: minecraftFetcher,
  steam: steamFetcher,
  github: githubFetcher,
  bluesky: blueskyFetcher,
  chesscom: chesscomFetcher,
  lichess: lichessFetcher,
};

export function getPlatformFetcher(platform: PlatformId): PlatformFetcher {
  return fetchers[platform];
}

export async function fetchPlatformProfile(
  platform: PlatformId,
  secret: string,
) {
  return getPlatformFetcher(platform).fetchProfile(secret);
}