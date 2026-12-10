"use client";

import type { PlatformMeta } from "@/types/dashboard";
import type { PlatformId } from "@/lib/platforms/types";
import { cn } from "@/lib/utils";
import { PlatformMark } from "./platform-mark";

const GROUPS = [
  {
    kind: "secret",
    title: "Avec un token ou un cookie",
    hint: "Accès à votre profil privé (e-mail, abonnement…).",
  },
  {
    kind: "public",
    title: "Profil public",
    hint: "Juste votre pseudo ou le lien du profil, aucun secret.",
  },
] as const;

/** Grille des plateformes, rangées selon ce qu’il faut fournir pour les ajouter. */
export function PlatformPicker({
  platforms,
  onPick,
  size = "default",
}: {
  platforms: PlatformMeta[];
  onPick: (id: PlatformId) => void;
  size?: "default" | "compact";
}) {
  const compact = size === "compact";

  return (
    <div className="grid gap-6">
      {GROUPS.map((group) => {
        const items = platforms.filter((p) => p.credentialKind === group.kind);
        if (items.length === 0) return null;
        const headingId = `picker-${size}-${group.kind}`;
        return (
          <section key={group.kind} aria-labelledby={headingId}>
            <h3 id={headingId} className="font-sans text-sm font-semibold">
              {group.title}
            </h3>
            <p className="mt-0.5 text-sm text-muted-foreground">{group.hint}</p>
            <ul
              className={cn(
                "mt-3 grid gap-2",
                compact ? "grid-cols-2 sm:grid-cols-3" : "gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5",
              )}
            >
              {items.map((p) => (
                <li key={p.id}>
                  <button
                    type="button"
                    onClick={() => onPick(p.id)}
                    aria-label={`${p.name} : ${p.description}`}
                    className={cn(
                      "flex h-full w-full rounded-xl text-left ring-1 ring-border transition-colors outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring",
                      compact
                        ? "items-center gap-2.5 p-2.5"
                        : "flex-col items-start gap-3 rounded-2xl bg-surface p-4",
                    )}
                  >
                    <PlatformMark platform={p} className={compact ? "size-8 text-base" : "size-10"} />
                    {compact ? (
                      <span className="min-w-0 truncate font-heading font-semibold">{p.name}</span>
                    ) : (
                      <span>
                        <span className="block font-heading text-lg font-semibold">{p.name}</span>
                        <span className="mt-0.5 block text-sm leading-snug text-muted-foreground">
                          {p.description}
                        </span>
                      </span>
                    )}
                  </button>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
