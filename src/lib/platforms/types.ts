export const PLATFORM_IDS = [
  "discord",
  "spotify",
  "roblox",
  "minecraft",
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

export type PlatformDefinition = {
  id: PlatformId;
  name: string;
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