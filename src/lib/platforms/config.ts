import type { PlatformDefinition, PlatformId } from "./types";

export const PLATFORMS: Record<PlatformId, PlatformDefinition> = {
  discord: {
    id: "discord",
    name: "Discord",
    description: "Compte utilisateur Discord (lecture seule).",
    secretLabel: "Token de compte",
    secretPlaceholder: "Collez votre token utilisateur",
    secretHint:
      "Depuis l’app web : DevTools → Application → token dans le stockage local, ou via votre méthode habituelle. Usage personnel uniquement.",
    accent: "#5865F2",
    accentMuted: "rgba(88, 101, 242, 0.15)",
    gradientFrom: "#5865F2",
    gradientTo: "#7289DA",
  },
  spotify: {
    id: "spotify",
    name: "Spotify",
    description: "Session web via cookie sp_dc.",
    secretLabel: "Cookie sp_dc",
    secretPlaceholder: "Valeur du cookie sp_dc",
    secretHint:
      "Sur open.spotify.com : DevTools → Application → Cookies → sp_dc. Ne partagez jamais ce cookie.",
    accent: "#1DB954",
    accentMuted: "rgba(29, 185, 84, 0.15)",
    gradientFrom: "#1DB954",
    gradientTo: "#1ed760",
  },
  roblox: {
    id: "roblox",
    name: "Roblox",
    description: "Session via cookie .ROBLOSECURITY.",
    secretLabel: "Cookie .ROBLOSECURITY",
    secretPlaceholder: "Valeur du cookie",
    secretHint:
      "Sur roblox.com : DevTools → Cookies → .ROBLOSECURITY. Gardez-le secret.",
    accent: "#E2231A",
    accentMuted: "rgba(226, 35, 26, 0.15)",
    gradientFrom: "#E2231A",
    gradientTo: "#ff6b6b",
  },
  minecraft: {
    id: "minecraft",
    name: "Minecraft",
    description: "Profil Java via jeton Microsoft (Bearer).",
    secretLabel: "Jeton d’accès Microsoft",
    secretPlaceholder: "Bearer token Minecraft Services",
    secretHint:
      "Jeton obtenu après connexion Microsoft (Minecraft Services / launcher). Lecture du profil uniquement.",
    accent: "#62B47A",
    accentMuted: "rgba(98, 180, 122, 0.15)",
    gradientFrom: "#3d8f58",
    gradientTo: "#62B47A",
  },
};

export function isPlatformId(value: string): value is PlatformId {
  return value in PLATFORMS;
}