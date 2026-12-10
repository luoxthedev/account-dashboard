"use client";

import type { CSSProperties } from "react";
import { RefreshCw, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { PlatformMeta, PublicAccount } from "@/types/dashboard";
import { PlatformIcon } from "./platform-icon";
import { cn } from "@/lib/utils";

function formatRelative(ts: number | null): string {
  if (!ts) return "Jamais synchronisé";
  const diff = Date.now() - ts;
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return "À l'instant";
  if (minutes < 60) return `Il y a ${minutes} min`;
  const hours = Math.floor(minutes / 60);
  if (hours < 48) return `Il y a ${hours} h`;
  return new Date(ts).toLocaleString("fr-FR");
}

type Props = {
  account: PublicAccount;
  platform: PlatformMeta;
  onRefresh: (id: string) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  busy: boolean;
};

export function AccountCard({
  account,
  platform,
  onRefresh,
  onDelete,
  busy,
}: Props) {
  const profile = account.profile;

  return (
    <Card
      className="overflow-hidden border-border/60 bg-card/80 backdrop-blur-sm transition hover:border-border"
      style={{
        boxShadow: `0 0 0 1px ${platform.accentMuted}, 0 12px 40px -24px ${platform.accent}`,
      }}
    >
      <MotionBar color={platform.gradientFrom} />
      <CardHeader className="flex flex-row items-start gap-3 space-y-0 pb-3">
        <PlatformIcon
          platform={account.platform}
          className="mt-0.5"
          style={{
            background: `linear-gradient(135deg, ${platform.gradientFrom}, ${platform.gradientTo})`,
          } satisfies CSSProperties}
        />
        <div className="min-w-0 flex-1">
          <CardTitle className="truncate text-base">{account.label}</CardTitle>
          <p className="text-muted-foreground truncate text-sm">
            {profile?.displayName ?? "Profil non chargé"}
          </p>
        </div>
        <div className="flex gap-1">
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            disabled={busy}
            onClick={() => onRefresh(account.id)}
            aria-label="Rafraîchir"
          >
            <RefreshCw className={cn("size-4", busy && "animate-spin")} />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            disabled={busy}
            onClick={() => onDelete(account.id)}
            aria-label="Supprimer"
          >
            <Trash2 className="size-4 text-destructive" />
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-3 pt-0">
        <div className="flex items-center gap-3">
          {profile?.avatarUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={profile.avatarUrl}
              alt=""
              className="size-14 rounded-xl border border-border/80 object-cover"
            />
          ) : (
            <div className="flex size-14 items-center justify-center rounded-xl border border-dashed border-border text-muted-foreground text-xs">
              N/A
            </div>
          )}
          <dl className="grid min-w-0 flex-1 gap-1 text-sm">
            {profile?.username && (
              <div className="flex justify-between gap-2">
                <dt className="text-muted-foreground">Identifiant</dt>
                <dd className="truncate font-medium">{profile.username}</dd>
              </div>
            )}
            {profile?.userId && (
              <div className="flex justify-between gap-2">
                <dt className="text-muted-foreground">ID</dt>
                <dd className="truncate font-mono text-xs">{profile.userId}</dd>
              </div>
            )}
            {profile?.email && (
              <div className="flex justify-between gap-2">
                <dt className="text-muted-foreground">E-mail</dt>
                <dd className="truncate">{profile.email}</dd>
              </div>
            )}
          </dl>
        </div>
        {profile?.extra && Object.keys(profile.extra).length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {Object.entries(profile.extra).map(([key, value]) => (
              <Badge
                key={key}
                variant="secondary"
                className="font-normal"
                style={{ backgroundColor: platform.accentMuted }}
              >
                {key}: {String(value)}
              </Badge>
            ))}
          </div>
        )}
        {account.lastError && (
          <p className="text-destructive text-sm">{account.lastError}</p>
        )}
        <p className="text-muted-foreground text-xs">
          {formatRelative(account.lastSyncedAt)}
        </p>
      </CardContent>
    </Card>
  );
}

function MotionBar({ color }: { color: string }) {
  return (
    <div
      className="h-1 w-full"
      style={{ background: `linear-gradient(90deg, ${color}, transparent)` }}
    />
  );
}