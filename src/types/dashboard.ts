import type { AccountProfile, CredentialKind, PlatformId } from "@/lib/platforms/types";

export type PlatformMeta = {
  id: PlatformId;
  name: string;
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

export type PublicAccount = {
  id: string;
  platform: PlatformId;
  label: string;
  profile: AccountProfile | null;
  lastSyncedAt: number | null;
  lastError: string | null;
  createdAt: number;
};