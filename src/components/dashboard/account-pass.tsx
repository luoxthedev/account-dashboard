"use client";

import { Copy, Ellipsis, RefreshCw, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { PlatformMeta, PublicAccount } from "@/types/dashboard";
import { formatSync, profileDetails, readableOn } from "@/lib/platforms/display";
import { cn } from "@/lib/utils";

type Props = {
  account: PublicAccount;
  platform: PlatformMeta;
  syncing: boolean;
  disabled: boolean;
  isNew: boolean;
  onSync: (account: PublicAccount) => void;
  onRemove: (account: PublicAccount) => void;
  onCopy: (value: string, what: string) => void;
};

export function AccountPass({
  account,
  platform,
  syncing,
  disabled,
  isNew,
  onSync,
  onRemove,
  onCopy,
}: Props) {
  const profile = account.profile;
  const onBand = readableOn(platform.accent);
  const name = profile?.displayName ?? account.label;
  const showUsername = profile?.username && profile.username !== profile.displayName;
  const details = profileDetails(account.platform, profile);
  const hasError = Boolean(account.lastError);
  const showLabel = account.label.trim() !== name.trim();

  return (
    <article
      aria-label={`${platform.name} : ${account.label}`}
      className={cn(
        "relative flex flex-col overflow-hidden rounded-[20px] bg-card ring-1 ring-border shadow-[0_1px_0_rgb(0_0_0/0.04),0_10px_24px_-18px_rgb(23_26_38/0.35)]",
        isNew && "pass-issued",
      )}
    >
      {/* Bandeau de la plateforme, avec la fente du cordon */}
      <div
        className="relative flex h-14 items-end justify-between pr-2 pb-2 pl-[100px]"
        style={{ backgroundColor: platform.accent, color: onBand }}
      >
        <span className="pb-0.5 font-heading text-[0.95rem] font-semibold tracking-[-0.01em]">
          {platform.name}
        </span>
        <span aria-hidden className="pass-slot absolute top-3 left-1/2 h-2 w-12 -translate-x-1/2 rounded-full" />
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button
                variant="ghost"
                size="icon"
                className="text-inherit hover:bg-black/10 hover:text-inherit aria-expanded:bg-black/10 aria-expanded:text-inherit dark:hover:bg-black/15"
                aria-label={`Actions pour ${account.label}`}
              />
            }
          >
            <Ellipsis className="size-5" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-52">
            <DropdownMenuItem disabled={disabled} onClick={() => onSync(account)}>
              <RefreshCw />
              Synchroniser
            </DropdownMenuItem>
            {profile?.userId && (
              <DropdownMenuItem onClick={() => onCopy(profile.userId!, "Identifiant")}>
                <Copy />
                Copier l’identifiant
              </DropdownMenuItem>
            )}
            <DropdownMenuSeparator />
            <DropdownMenuItem
              variant="destructive"
              disabled={disabled}
              onClick={() => onRemove(account)}
            >
              <Trash2 />
              Retirer le compte
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Identité */}
      <div className="px-5 pb-4">
        <Avatar url={profile?.avatarUrl} name={name} />
        <h3 className="mt-3 truncate text-xl leading-tight font-semibold tracking-[-0.015em]">
          {name}
        </h3>
        <p className="mt-0.5 flex min-h-6 min-w-0 items-center gap-2 text-sm text-muted-foreground">
          {showUsername && <span className="truncate">@{profile!.username}</span>}
          {showLabel && (
            <span
              className="min-w-0 truncate rounded-md bg-muted px-1.5 py-0.5 text-xs text-muted-foreground"
              title="Nom donné à ce compte dans le tableau"
            >
              {account.label}
            </span>
          )}
        </p>

        {(details.length > 0 || profile?.email || profile?.userId) && (
          <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
            {profile?.email && (
              <Detail label="E-mail" className="col-span-2">
                {profile.email}
              </Detail>
            )}
            {details.map((d) => (
              <Detail key={d.label} label={d.label}>
                {d.value}
              </Detail>
            ))}
            {profile?.userId && (
              <Detail label="Identifiant" className="col-span-2">
                <button
                  type="button"
                  onClick={() => onCopy(profile.userId!, "Identifiant")}
                  className="group/copy -mx-1 inline-flex max-w-full items-center gap-1.5 rounded-md px-1 tabular-nums outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
                  title="Copier l’identifiant"
                >
                  <span className="truncate">{profile.userId}</span>
                  <Copy className="size-3.5 shrink-0 text-muted-foreground opacity-60 group-hover/copy:opacity-100" />
                </button>
              </Detail>
            )}
          </dl>
        )}
      </div>

      {/* Perforation + talon d’état */}
      <div aria-hidden className="relative mt-auto h-4">
        <span className="absolute top-0 -left-2 size-4 rounded-full bg-background ring-1 ring-border" />
        <span className="pass-perforation absolute inset-x-4 top-1/2 h-[3px] -translate-y-1/2" />
        <span className="absolute top-0 -right-2 size-4 rounded-full bg-background ring-1 ring-border" />
      </div>
      <div className="flex items-start gap-3 px-5 pt-1.5 pb-4">
        <div className="min-w-0 flex-1 text-sm" role="status">
          <p className="flex items-center gap-2">
            <span
              aria-hidden
              className={cn(
                "size-2 shrink-0 rounded-full",
                syncing ? "animate-pulse bg-muted-foreground" : hasError ? "bg-destructive" : "bg-success",
              )}
            />
            <span className={cn("truncate", hasError && !syncing ? "font-medium text-destructive" : "text-muted-foreground")}>
              {syncing ? "Synchronisation…" : hasError ? "À vérifier" : formatSync(account.lastSyncedAt)}
            </span>
          </p>
          {hasError && !syncing && (
            <p className="mt-1 text-[0.8rem] leading-snug text-muted-foreground">
              {account.lastError}
            </p>
          )}
        </div>
        <Button
          variant="outline"
          size="sm"
          disabled={disabled}
          onClick={() => onSync(account)}
          className="shrink-0"
        >
          <RefreshCw className={cn(syncing && "motion-safe:animate-spin")} data-icon="inline-start" />
          {hasError ? "Réessayer" : "Synchroniser"}
        </Button>
      </div>
    </article>
  );
}

function Avatar({ url, name }: { url?: string; name: string }) {
  return (
    <div className="relative z-10 -mt-7 size-16 overflow-hidden rounded-2xl bg-muted ring-4 ring-card">
      {url ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={url} alt="" className="size-full object-cover" referrerPolicy="no-referrer" />
      ) : (
        <span className="flex size-full items-center justify-center font-heading text-2xl font-semibold text-muted-foreground">
          {name.charAt(0).toUpperCase()}
        </span>
      )}
    </div>
  );
}

function Detail({
  label,
  className,
  children,
}: {
  label: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={cn("min-w-0", className)}>
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="mt-0.5 truncate font-medium">{children}</dd>
    </div>
  );
}

export function AccountPassSkeleton() {
  return (
    <div aria-hidden className="overflow-hidden rounded-[20px] bg-card ring-1 ring-border">
      <div className="h-14 bg-muted" />
      <div className="space-y-3 px-5 pb-6">
        <div className="relative z-10 -mt-7 size-16 rounded-2xl bg-secondary ring-4 ring-card" />
        <div className="h-5 w-2/3 rounded-md bg-muted motion-safe:animate-pulse" />
        <div className="h-4 w-1/3 rounded-md bg-muted motion-safe:animate-pulse" />
        <div className="grid grid-cols-2 gap-3 pt-2">
          <div className="h-8 rounded-md bg-muted motion-safe:animate-pulse" />
          <div className="h-8 rounded-md bg-muted motion-safe:animate-pulse" />
        </div>
      </div>
    </div>
  );
}
