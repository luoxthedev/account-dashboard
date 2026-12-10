import type { PlatformFetcher, PlatformId } from "./types";
import { discordFetcher } from "./fetchers/discord";
import { spotifyFetcher } from "./fetchers/spotify";
import { robloxFetcher } from "./fetchers/roblox";
import { minecraftFetcher } from "./fetchers/minecraft";

const fetchers: Record<PlatformId, PlatformFetcher> = {
  discord: discordFetcher,
  spotify: spotifyFetcher,
  roblox: robloxFetcher,
  minecraft: minecraftFetcher,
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