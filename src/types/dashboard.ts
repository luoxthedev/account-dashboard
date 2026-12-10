import type { AccountProfile, PlatformId } from "@/lib/platforms/types";

export type PlatformMeta = {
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

export type PublicAccount = {
  id: string;
  platform: PlatformId;
  label: string;
  profile: AccountProfile | null;
  lastSyncedAt: number | null;
  lastError: string | null;
  createdAt: number;
};