"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut, Plus, RefreshCw, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { PlatformMeta, PublicAccount } from "@/types/dashboard";
import type { PlatformId } from "@/lib/platforms/types";
import { formatAgo } from "@/lib/platforms/display";
import { cn } from "@/lib/utils";
import { AccountPass, AccountPassSkeleton } from "./account-pass";
import { AddAccountDialog } from "./add-account-dialog";
import { RemoveAccountDialog } from "./remove-account-dialog";
import { PlatformDot, PlatformMark } from "./platform-mark";
import { Toaster, useToast } from "./toaster";
import { VaultMark } from "./vault-mark";

type Filter = "all" | "issues" | PlatformId;

type Props = {
  initialAccounts: PublicAccount[];
  platforms: PlatformMeta[];
  passwordProtected: boolean;
};

export function Dashboard(props: Props) {
  return (
    <Toaster>
      <DashboardView {...props} />
    </Toaster>
  );
}

function plural(n: number, one: string, many: string) {
  return `${n} ${n > 1 ? many : one}`;
}

function DashboardView({ initialAccounts, platforms, passwordProtected }: Props) {
  const notify = useToast();
  const router = useRouter();
  const [accounts, setAccounts] = useState(initialAccounts);
  const [loaded, setLoaded] = useState(false);
  const [syncing, setSyncing] = useState<ReadonlySet<string>>(new Set());
  const [syncingAll, setSyncingAll] = useState(false);
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");
  const [fresh, setFresh] = useState<ReadonlySet<string>>(new Set());

  const [addOpen, setAddOpen] = useState(false);
  const [addSession, setAddSession] = useState(0);
  const [addPlatform, setAddPlatform] = useState<PlatformId | null>(null);

  const [toRemove, setToRemove] = useState<PublicAccount | null>(null);
  const [removing, setRemoving] = useState(false);

  const platformMap = useMemo(
    () => Object.fromEntries(platforms.map((p) => [p.id, p])) as Record<PlatformId, PlatformMeta>,
    [platforms],
  );

  const goToLogin = useCallback(() => {
    router.replace("/login?next=/");
  }, [router]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/accounts", { cache: "no-store" });
        if (res.status === 401) return goToLogin();
        if (!res.ok) throw new Error();
        const data = await res.json();
        if (!cancelled) setAccounts(data.accounts as PublicAccount[]);
      } catch {
        if (!cancelled) {
          notify({
            tone: "error",
            title: "Impossible de charger vos comptes",
            description: "Le serveur ne répond pas. Rechargez la page dans un instant.",
          });
        }
      } finally {
        if (!cancelled) setLoaded(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [goToLogin, notify]);

  /* ---------- Chiffres ---------- */

  const counts = useMemo(() => {
    const byPlatform = Object.fromEntries(platforms.map((p) => [p.id, 0])) as Record<PlatformId, number>;
    let issues = 0;
    let lastSync = 0;
    for (const a of accounts) {
      byPlatform[a.platform] += 1;
      if (a.lastError) issues += 1;
      if (a.lastSyncedAt && a.lastSyncedAt > lastSync) lastSync = a.lastSyncedAt;
    }
    const platformsUsed = Object.values(byPlatform).filter(Boolean).length;
    return { byPlatform, issues, lastSync: lastSync || null, platformsUsed };
  }, [accounts, platforms]);

  const effectiveFilter: Filter = filter === "issues" && counts.issues === 0 ? "all" : filter;

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return accounts.filter((a) => {
      if (effectiveFilter === "issues" && !a.lastError) return false;
      if (effectiveFilter !== "all" && effectiveFilter !== "issues" && a.platform !== effectiveFilter) {
        return false;
      }
      if (!q) return true;
      return [a.label, a.profile?.displayName, a.profile?.username, a.profile?.email]
        .filter(Boolean)
        .some((v) => v!.toLowerCase().includes(q));
    });
  }, [accounts, effectiveFilter, query]);

  /* ---------- Actions ---------- */

  function openAdd(platform: PlatformId | null) {
    setAddPlatform(platform);
    setAddSession((n) => n + 1);
    setAddOpen(true);
  }

  function handleCreated(account: PublicAccount) {
    setAccounts((prev) => [...prev, account]);
    setFresh((prev) => new Set(prev).add(account.id));
    setAddOpen(false);
    setQuery("");
    if (filter !== "all" && filter !== account.platform) setFilter("all");
    notify({
      tone: "success",
      title: "Compte ajouté",
      description: `${account.profile?.displayName ?? account.label} est maintenant dans votre tableau.`,
    });
  }

  async function handleSync(account: PublicAccount) {
    setSyncing((prev) => new Set(prev).add(account.id));
    try {
      const res = await fetch(`/api/accounts/${account.id}/refresh`, { method: "POST" });
      if (res.status === 401) return goToLogin();
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setAccounts((prev) => prev.map((a) => (a.id === account.id ? (data.account as PublicAccount) : a)));
        notify({ tone: "success", title: `« ${account.label} » est à jour` });
      } else {
        const message: string = data.error ?? "La plateforme n’a pas répondu.";
        setAccounts((prev) => prev.map((a) => (a.id === account.id ? { ...a, lastError: message } : a)));
        notify({ tone: "error", title: `Échec de la synchronisation de « ${account.label} »`, description: message });
      }
    } catch {
      notify({ tone: "error", title: "Le serveur ne répond pas", description: "Réessayez dans un instant." });
    } finally {
      setSyncing((prev) => {
        const next = new Set(prev);
        next.delete(account.id);
        return next;
      });
    }
  }

  async function handleSyncAll() {
    setSyncingAll(true);
    try {
      const res = await fetch("/api/accounts/refresh-all", { method: "POST" });
      if (res.status === 401) return goToLogin();
      if (!res.ok) throw new Error();
      const data = await res.json();
      const next = data.accounts as PublicAccount[];
      setAccounts(next);
      const failed = next.filter((a) => a.lastError).length;
      if (failed === 0) {
        notify({ tone: "success", title: `${plural(next.length, "compte synchronisé", "comptes synchronisés")}` });
      } else {
        notify({
          tone: "error",
          title: `${plural(failed, "compte n’a", "comptes n’ont")} pas pu être synchronisé${failed > 1 ? "s" : ""}`,
          description: "Ils sont marqués « À vérifier » dans le tableau.",
        });
      }
    } catch {
      notify({ tone: "error", title: "La synchronisation a échoué", description: "Le serveur ne répond pas. Réessayez dans un instant." });
    } finally {
      setSyncingAll(false);
    }
  }

  async function handleRemove(account: PublicAccount) {
    setRemoving(true);
    try {
      const res = await fetch(`/api/accounts/${account.id}`, { method: "DELETE" });
      if (res.status === 401) return goToLogin();
      if (!res.ok && res.status !== 404) throw new Error();
      setAccounts((prev) => prev.filter((a) => a.id !== account.id));
      setToRemove(null);
      notify({ tone: "info", title: `« ${account.label} » a été retiré` });
    } catch {
      notify({ tone: "error", title: "Le compte n’a pas pu être retiré", description: "Réessayez dans un instant." });
    } finally {
      setRemoving(false);
    }
  }

  async function handleCopy(value: string, what: string) {
    try {
      await navigator.clipboard.writeText(value);
      notify({ tone: "success", title: `${what} copié` });
    } catch {
      notify({ tone: "error", title: "Copie impossible", description: "Votre navigateur a bloqué l’accès au presse-papiers." });
    }
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => null);
    router.replace("/login");
  }

  /* ---------- Rendu ---------- */

  const hasAccounts = accounts.length > 0;

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-30 border-b border-border/80 bg-background/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <VaultMark className="h-7 w-auto" />
            <span className="font-heading text-lg font-semibold tracking-[-0.02em]">Account Vault</span>
          </div>
          <div className="flex items-center gap-1.5 sm:gap-2">
            {hasAccounts && (
              <Button
                variant="outline"
                className="h-9 px-3"
                onClick={handleSyncAll}
                disabled={syncingAll}
                aria-label="Tout synchroniser"
              >
                <RefreshCw className={cn(syncingAll && "motion-safe:animate-spin")} data-icon="inline-start" />
                <span className="hidden sm:inline">{syncingAll ? "Synchronisation…" : "Tout synchroniser"}</span>
              </Button>
            )}
            <Button className="h-9 px-3" onClick={() => openAdd(filter === "all" || filter === "issues" ? null : filter)}>
              <Plus data-icon="inline-start" />
              <span className="sm:hidden">Ajouter</span>
              <span className="hidden sm:inline">Ajouter un compte</span>
            </Button>
            {passwordProtected && (
              <Button variant="ghost" size="icon-lg" onClick={handleLogout} aria-label="Se déconnecter" title="Se déconnecter">
                <LogOut />
              </Button>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pt-10 pb-16 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-2">
          <div>
            <h1 className="text-4xl font-semibold tracking-[-0.035em] [font-variation-settings:'wdth'_90] sm:text-5xl">
              Mes comptes
            </h1>
            <p className="mt-2 min-h-6 text-muted-foreground">
              {!loaded || !hasAccounts ? null : (
                <>
                  {plural(accounts.length, "compte", "comptes")} sur{" "}
                  {plural(counts.platformsUsed, "plateforme", "plateformes")}.{" "}
                  {counts.issues > 0 ? (
                    <button
                      type="button"
                      onClick={() => setFilter("issues")}
                      className="rounded-sm font-medium text-destructive underline decoration-destructive/40 underline-offset-4 outline-none hover:decoration-destructive focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      {plural(counts.issues, "compte à vérifier", "comptes à vérifier")}
                    </button>
                  ) : (
                    counts.lastSync && `Dernière synchronisation ${formatAgo(counts.lastSync)}.`
                  )}
                </>
              )}
            </p>
          </div>
        </div>

        {hasAccounts && (
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div role="group" aria-label="Filtrer par plateforme" className="-mx-4 flex gap-1.5 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0 sm:pb-0">
              <FilterChip active={effectiveFilter === "all"} onClick={() => setFilter("all")} count={accounts.length}>
                Tous
              </FilterChip>
              {platforms.map((p) => (
                <FilterChip
                  key={p.id}
                  active={effectiveFilter === p.id}
                  onClick={() => setFilter(p.id)}
                  count={counts.byPlatform[p.id]}
                  dot={<PlatformDot platform={p} />}
                >
                  {p.name}
                </FilterChip>
              ))}
              {counts.issues > 0 && (
                <FilterChip
                  active={effectiveFilter === "issues"}
                  onClick={() => setFilter("issues")}
                  count={counts.issues}
                  dot={<span aria-hidden className="size-2 rounded-full bg-destructive" />}
                >
                  À vérifier
                </FilterChip>
              )}
            </div>
            <div className="relative sm:w-64">
              <Search aria-hidden className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Rechercher un compte"
                aria-label="Rechercher un compte par nom, pseudo ou e-mail"
                className="h-9 rounded-full bg-card pl-9 dark:bg-card [&::-webkit-search-cancel-button]:hidden"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="Effacer la recherche"
                  className="absolute top-1/2 right-2 -translate-y-1/2 rounded-full p-1 text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <X className="size-3.5" />
                </button>
              )}
            </div>
          </div>
        )}

        <section aria-label="Comptes" className="mt-6">
          {!loaded ? (
            <PassGrid>
              <AccountPassSkeleton />
              <AccountPassSkeleton />
              <AccountPassSkeleton />
            </PassGrid>
          ) : !hasAccounts ? (
            <Welcome platforms={platforms} onPick={openAdd} />
          ) : visible.length === 0 ? (
            <NoMatch
              query={query.trim()}
              platform={effectiveFilter !== "all" && effectiveFilter !== "issues" ? platformMap[effectiveFilter] : null}
              onClearQuery={() => setQuery("")}
              onAdd={openAdd}
            />
          ) : (
            <PassGrid>
              {visible.map((account) => {
                const isSyncing = syncingAll || syncing.has(account.id);
                return (
                  <AccountPass
                    key={account.id}
                    account={account}
                    platform={platformMap[account.platform]}
                    syncing={isSyncing}
                    disabled={isSyncing}
                    isNew={fresh.has(account.id)}
                    onSync={handleSync}
                    onRemove={setToRemove}
                    onCopy={handleCopy}
                  />
                );
              })}
            </PassGrid>
          )}
        </section>
      </main>

      <footer className="border-t border-border/80">
        <p className="mx-auto max-w-6xl px-4 py-6 text-sm leading-relaxed text-muted-foreground sm:px-6">
          Account Vault affiche vos profils en lecture seule et n’agit jamais sur vos comptes. Les
          secrets restent sur ce serveur. Respectez les conditions d’utilisation de chaque plateforme.
        </p>
      </footer>

      <AddAccountDialog
        key={addSession}
        open={addOpen}
        onOpenChange={setAddOpen}
        platforms={platforms}
        initialPlatform={addPlatform}
        onCreated={handleCreated}
        onUnauthorized={goToLogin}
      />
      <RemoveAccountDialog
        account={toRemove}
        platform={toRemove ? platformMap[toRemove.platform] : null}
        pending={removing}
        onCancel={() => setToRemove(null)}
        onConfirm={handleRemove}
      />
    </div>
  );
}

function PassGrid({ children }: { children: React.ReactNode }) {
  return <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{children}</div>;
}

function FilterChip({
  active,
  onClick,
  count,
  dot,
  children,
}: {
  active: boolean;
  onClick: () => void;
  count: number;
  dot?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "inline-flex h-9 shrink-0 items-center gap-2 rounded-full px-3.5 text-sm font-medium ring-1 transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        active
          ? "bg-primary text-primary-foreground ring-primary"
          : "bg-card text-foreground ring-border hover:bg-accent",
      )}
    >
      {dot}
      {children}
      <span className={cn("tabular-nums", active ? "opacity-70" : "text-muted-foreground")}>{count}</span>
    </button>
  );
}

function Welcome({
  platforms,
  onPick,
}: {
  platforms: PlatformMeta[];
  onPick: (id: PlatformId) => void;
}) {
  return (
    <div className="rounded-[20px] bg-card p-6 ring-1 ring-border sm:p-10">
      <h2 className="text-2xl font-semibold tracking-[-0.02em]">Ajoutez votre premier compte</h2>
      <p className="mt-2 max-w-[60ch] text-muted-foreground">
        Choisissez une plateforme. Il vous faudra le token ou le cookie de session du compte : on
        vous indique où le trouver.
      </p>
      <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {platforms.map((p) => (
          <li key={p.id}>
            <button
              type="button"
              onClick={() => onPick(p.id)}
              className="flex h-full w-full flex-col items-start gap-3 rounded-2xl bg-surface p-4 text-left ring-1 ring-border transition-colors outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"
            >
              <PlatformMark platform={p} className="size-10" />
              <span>
                <span className="block font-heading text-lg font-semibold">{p.name}</span>
                <span className="mt-0.5 block text-sm leading-snug text-muted-foreground">{p.description}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

function NoMatch({
  query,
  platform,
  onClearQuery,
  onAdd,
}: {
  query: string;
  platform: PlatformMeta | null;
  onClearQuery: () => void;
  onAdd: (id: PlatformId) => void;
}) {
  return (
    <div className="flex flex-col items-start gap-4 rounded-[20px] border border-dashed border-input px-6 py-10 sm:px-10">
      <p className="text-lg font-medium">
        {query
          ? `Aucun compte ne correspond à « ${query} ».`
          : platform
            ? `Aucun compte ${platform.name} pour l’instant.`
            : "Aucun compte ici."}
      </p>
      <div className="flex flex-wrap gap-2">
        {query && (
          <Button variant="outline" className="h-9 px-3" onClick={onClearQuery}>
            Effacer la recherche
          </Button>
        )}
        {!query && platform && (
          <Button className="h-9 px-3" onClick={() => onAdd(platform.id)}>
            <Plus data-icon="inline-start" />
            Ajouter un compte {platform.name}
          </Button>
        )}
      </div>
    </div>
  );
}
