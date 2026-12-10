import { PlatformFetchError } from "@/lib/http";
import type { PlatformFetcher } from "../types";

/** Accepte un lien de profil, un SteamID64 ou un identifiant personnalisé. */
function profileUrl(input: string): string {
  const value = input.trim().replace(/\/+$/, "");
  const link = value.match(/steamcommunity\.com\/(id|profiles)\/([^/?#]+)/i);
  if (link) {
    return `https://steamcommunity.com/${link[1].toLowerCase()}/${encodeURIComponent(link[2])}/?xml=1`;
  }
  if (/^\d{17}$/.test(value)) {
    return `https://steamcommunity.com/profiles/${value}/?xml=1`;
  }
  if (!/^[\w-]{2,64}$/.test(value)) {
    throw new PlatformFetchError(
      "Indiquez le lien de votre profil Steam, votre SteamID64 ou votre identifiant personnalisé.",
      400,
    );
  }
  return `https://steamcommunity.com/id/${encodeURIComponent(value)}/?xml=1`;
}

function tag(xml: string, name: string): string | undefined {
  const match = xml.match(new RegExp(`<${name}>(?:<!\\[CDATA\\[([\\s\\S]*?)\\]\\]>|([^<]*))</${name}>`));
  const value = (match?.[1] ?? match?.[2])?.trim();
  return value || undefined;
}

const ONLINE_STATE: Record<string, string> = {
  online: "En ligne",
  offline: "Hors ligne",
  "in-game": "En jeu",
};

export const steamFetcher: PlatformFetcher = {
  async fetchProfile(secret) {
    const response = await fetch(profileUrl(secret), {
      headers: { "User-Agent": "AccountVaultDashboard/1.0" },
      cache: "no-store",
    });
    if (!response.ok) {
      throw new PlatformFetchError(`Steam a répondu ${response.status}.`, response.status);
    }

    const xml = await response.text();
    if (tag(xml, "error")) {
      throw new PlatformFetchError("Profil Steam introuvable. Vérifiez le lien ou l’identifiant.", 404);
    }

    const steamId = tag(xml, "steamID64");
    const name = tag(xml, "steamID");
    if (!steamId || !name) {
      throw new PlatformFetchError("Réponse Steam illisible.");
    }

    const customUrl = tag(xml, "customURL");
    const state = tag(xml, "onlineState") ?? "";
    const extra: Record<string, string | number | boolean> = {
      onlineState: ONLINE_STATE[state] ?? (tag(xml, "stateMessage") || state),
      publicProfile: tag(xml, "privacyState") === "public",
      vacBanned: tag(xml, "vacBanned") === "1",
    };
    const memberSince = tag(xml, "memberSince");
    if (memberSince) extra.memberSince = memberSince;
    const country = tag(xml, "location");
    if (country) extra.location = country;

    return {
      displayName: name,
      username: customUrl,
      userId: steamId,
      avatarUrl: tag(xml, "avatarFull") ?? tag(xml, "avatarMedium"),
      extra,
    };
  },
};
