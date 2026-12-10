export const PLATFORM_IDS = [
  "discord",
  "spotify",
  "roblox",
  "minecraft",
  "steam",
  "github",
  "bluesky",
  "chesscom",
  "lichess",
] as const;

export type PlatformId = (typeof PLATFORM_IDS)[number];

export type AccountProfile = {
  displayName: string;
  username?: string;
  avatarUrl?: string;
  userId?: string;
  email?: string;
  extra?: Record<string, string | number | boolean>;
};

/**
 * secret : token ou cookie de session (privé, à ne jamais partager).
 * public : simple pseudo ou lien de profil public, aucun secret demandé.
 */
export type CredentialKind = "secret" | "public";

export type PlatformDefinition = {
  id: PlatformId;
  name: string;
  /** Une ou deux lettres affichées dans la pastille de la plateforme. */
  mark: string;
  credentialKind: CredentialKind;
  description: string;
  secretLabel: string;
  secretPlaceholder: string;
  secretHint: string;
  accent: string;
  accentMuted: string;
  gradientFrom: string;
  gradientTo: string;
};

export type PlatformFetcher = {
  fetchProfile: (secret: string) => Promise<AccountProfile>;
};