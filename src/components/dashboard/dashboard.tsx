"use client";

import type { ReactNode } from "react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { LayoutGrid, LogOut, RefreshCw, Shield } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import type { PlatformMeta, PublicAccount } from "@/types/dashboard";
import type { PlatformId } from "@/lib/platforms/types";
import { PLATFORM_IDS } from "@/lib/platforms/types";
import { AccountCard } from "./account-card";
import { AddAccountDialog } from "./add-account-dialog";

export function Dashboard({
  initialAccounts,
  platforms,
  passwordProtected,
}: {
  initialAccounts: PublicAccount[];
  platforms: PlatformMeta[];
  passwordProtected: boolean;
}) {
  const [accounts, setAccounts] = useState(initialAccounts);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [refreshingAll, setRefreshingAll] = useState(false);
  const [activeTab, setActiveTab] = useState<"all" | PlatformId>("all");

  const platformMap = useMemo(
    () => Object.fromEntries(platforms.map((p) => [p.id, p])) as Record<PlatformId, PlatformMeta>,
    [platforms],
  );

  const counts = useMemo(() => {
    const map = Object.fromEntries(PLATFORM_IDS.map((id) => [id, 0])) as Record<
      PlatformId,
      number
    >;
    for (const account of accounts) {
      map[account.platform] += 1;
    }
    return map;
  }, [accounts]);

  const visibleAccounts = useMemo(() => {
    if (activeTab === "all") return accounts;
    return accounts.filter((a) => a.platform === activeTab);
  }, [accounts, activeTab]);

  const refreshList = useCallback(async () => {
    const res = await fetch("/api/accounts");
    if (res.ok) {
      const data = await res.json();
      setAccounts(data.accounts as PublicAccount[]);
    }
  }, []);

  useEffect(() => {
    void refreshList();
  }, [refreshList]);

  async function handleRefresh(id: string) {
    setBusyId(id);
    try {
      const res = await fetch(`/api/accounts/${id}/refresh`, { method: "POST" });
      const data = await res.json();
      if (res.ok) {
        setAccounts((prev) =>
          prev.map((a) => (a.id === id ? (data.account as PublicAccount) : a)),
        );
      }
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Supprimer ce compte de la base locale ?")) return;
    setBusyId(id);
    try {
      const res = await fetch(`/api/accounts/${id}`, { method: "DELETE" });
      if (res.ok) {
        setAccounts((prev) => prev.filter((a) => a.id !== id));
      }
    } finally {
      setBusyId(null);
    }
  }

  async function handleRefreshAll() {
    setRefreshingAll(true);
    try {
      const res = await fetch("/api/accounts/refresh-all", { method: "POST" });
      const data = await res.json();
      if (res.ok) {
        setAccounts(data.accounts as PublicAccount[]);
      }
    } finally {
      setRefreshingAll(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    window.location.href = "/login";
  }

  return (
    <div className="min-h-screen bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-zinc-900 via-zinc-950 to-black text-foreground">
      <header className="border-border/40 border-b bg-black/40 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <DashboardTitle />
            <p className="text-muted-foreground mt-1 max-w-xl text-sm">
              Vue d’ensemble lecture seule de vos comptes. Tokens et cookies stockés
              uniquement dans SQLite sur cette machine.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <AddAccountDialog
              platforms={platforms}
              onCreated={(account) => setAccounts((p) => [...p, account])}
            />
            <Button
              type="button"
              variant="outline"
              onClick={handleRefreshAll}
              disabled={refreshingAll || accounts.length === 0}
            >
              <RefreshCw
                className={refreshingAll ? "animate-spin" : undefined}
                data-icon="inline-start"
              />
              Tout synchroniser
            </Button>
            {passwordProtected && (
              <Button type="button" variant="ghost" onClick={handleLogout}>
                <LogOut data-icon="inline-start" />
                Déconnexion
              </Button>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-8">
        <div className="flex flex-wrap gap-2">
          <Badge variant="secondary" className="gap-1">
            <Shield className="size-3.5" />
            {accounts.length} compte{accounts.length === 1 ? "" : "s"}
          </Badge>
          {PLATFORM_IDS.map((id) => (
            <Badge
              key={id}
              variant="outline"
              style={{
                borderColor: platformMap[id].accent,
                color: platformMap[id].accent,
              }}
            >
              {platformMap[id].name}: {counts[id]}
            </Badge>
          ))}
        </div>

        <Tabs
          value={activeTab}
          onValueChange={(v) => setActiveTab(v as "all" | PlatformId)}
        >
          <TabsList className="flex h-auto flex-wrap gap-1 bg-muted/30 p-1">
            <TabsTrigger value="all" className="gap-1.5">
              <LayoutGrid className="size-3.5" />
              Tous
            </TabsTrigger>
            {PLATFORM_IDS.map((id) => (
              <TabsTrigger
                key={id}
                value={id}
                className="gap-1.5 data-[state=active]:text-white"
                style={
                  activeTab === id
                    ? {
                        background: `linear-gradient(135deg, ${platformMap[id].gradientFrom}, ${platformMap[id].gradientTo})`,
                      }
                    : undefined
                }
              >
                {platformMap[id].name}
                <span className="text-xs opacity-80">({counts[id]})</span>
              </TabsTrigger>
            ))}
          </TabsList>

          <TabsContent value={activeTab} className="mt-6">
            {visibleAccounts.length === 0 ? (
              <EmptyState platform={activeTab === "all" ? null : platformMap[activeTab]} />
            ) : (
              <AccountGrid>
                {visibleAccounts.map((account) => (
                  <AccountCard
                    key={account.id}
                    account={account}
                    platform={platformMap[account.platform]}
                    onRefresh={handleRefresh}
                    onDelete={handleDelete}
                    busy={busyId === account.id || refreshingAll}
                  />
                ))}
              </AccountGrid>
            )}
          </TabsContent>
        </Tabs>

        <Separator className="bg-border/40" />
        <p className="text-muted-foreground text-center text-xs leading-relaxed">
          Usage personnel : respectez les conditions d’utilisation de chaque plateforme.
          Ce tableau de bord ne publie rien et n’effectue aucune action sur vos comptes.
        </p>
      </main>
    </div>
  );
}

function DashboardTitle() {
  return (
    <h1 className="flex items-center gap-2 text-2xl font-semibold tracking-tight">
      <span className="inline-flex size-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-600 text-sm font-bold text-white">
        AV
      </span>
      Account Vault
    </h1>
  );
}

function AccountGrid({ children }: { children: ReactNode }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{children}</div>
  );
}

function EmptyState({ platform }: { platform: PlatformMeta | null }) {
  return (
    <div className="rounded-2xl border border-dashed border-border/60 bg-card/30 px-6 py-16 text-center">
      <p className="text-lg font-medium">
        {platform ? `Aucun compte ${platform.name}` : "Aucun compte pour l’instant"}
      </p>
      <p className="text-muted-foreground mx-auto mt-2 max-w-md text-sm">
        Ajoutez un compte avec son token ou cookie. Nous récupérons le profil une fois pour
        l’afficher, puis uniquement quand vous synchronisez.
      </p>
    </div>
  );
}