"use client";

import { useState, type FormEvent } from "react";
import { ChevronLeft, CircleAlert, LockKeyhole } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { PlatformMeta, PublicAccount } from "@/types/dashboard";
import type { PlatformId } from "@/lib/platforms/types";
import { PlatformMark } from "./platform-mark";
import { PlatformPicker } from "./platform-picker";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  platforms: PlatformMeta[];
  /** Plateforme déjà choisie (depuis un filtre ou l’écran vide). */
  initialPlatform: PlatformId | null;
  onCreated: (account: PublicAccount) => void;
  onUnauthorized: () => void;
};

export function AddAccountDialog({
  open,
  onOpenChange,
  platforms,
  initialPlatform,
  onCreated,
  onUnauthorized,
}: Props) {
  const [platformId, setPlatformId] = useState<PlatformId | null>(initialPlatform);
  const [label, setLabel] = useState("");
  const [secret, setSecret] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const platform = platforms.find((p) => p.id === platformId) ?? null;
  const isPublic = platform?.credentialKind === "public";

  function choose(id: PlatformId | null) {
    setPlatformId(id);
    setError(null);
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!platform) return;
    setError(null);
    setLoading(true);
    try {
      const response = await fetch("/api/accounts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ platform: platform.id, label: label.trim(), secret: secret.trim() }),
      });
      if (response.status === 401) {
        onUnauthorized();
        return;
      }
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        setError(data.error ?? "Le compte n’a pas pu être ajouté. Réessayez.");
        return;
      }
      onCreated(data.account as PublicAccount);
    } catch {
      setError("Le serveur ne répond pas. Vérifiez qu’il tourne toujours, puis réessayez.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={(next) => !loading && onOpenChange(next)}>
      <DialogContent className="max-h-[calc(100dvh-2rem)] gap-5 overflow-y-auto p-5 sm:max-w-lg">
        {!platform ? (
          <>
            <DialogHeader>
              <DialogTitle className="text-xl font-semibold">Ajouter un compte</DialogTitle>
              <DialogDescription>Sur quelle plateforme est ce compte ?</DialogDescription>
            </DialogHeader>
            <PlatformPicker platforms={platforms} onPick={choose} size="compact" />
          </>
        ) : (
          <form onSubmit={handleSubmit} className="grid gap-5">
            <DialogHeader className="gap-3">
              <button
                type="button"
                onClick={() => choose(null)}
                disabled={loading}
                className="-ml-1 inline-flex w-fit items-center gap-1 rounded-md px-1 text-sm text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
              >
                <ChevronLeft className="size-4" />
                Changer de plateforme
              </button>
              <div className="flex items-center gap-3">
                <PlatformMark platform={platform} className="size-10" />
                <div>
                  <DialogTitle className="text-xl font-semibold">
                    Ajouter un compte {platform.name}
                  </DialogTitle>
                  <DialogDescription className="mt-1">{platform.description}</DialogDescription>
                </div>
              </div>
            </DialogHeader>

            <div className="grid gap-2">
              <Label htmlFor="secret">{platform.secretLabel}</Label>
              {isPublic ? (
                <Input
                  id="secret"
                  placeholder={platform.secretPlaceholder}
                  value={secret}
                  onChange={(e) => setSecret(e.target.value)}
                  required
                  spellCheck={false}
                  autoComplete="off"
                  autoCapitalize="none"
                  autoFocus
                  aria-describedby="secret-hint"
                  className="h-9"
                />
              ) : (
                <Textarea
                  id="secret"
                  placeholder={platform.secretPlaceholder}
                  value={secret}
                  onChange={(e) => setSecret(e.target.value)}
                  required
                  rows={3}
                  spellCheck={false}
                  autoComplete="off"
                  autoFocus
                  aria-describedby="secret-hint"
                  className="min-h-20 resize-none font-mono text-xs break-all"
                />
              )}
              <details id="secret-hint" className="group text-sm">
                <summary className="w-fit cursor-pointer rounded-sm text-muted-foreground outline-none select-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring">
                  Où le trouver ?
                </summary>
                <p className="mt-1.5 rounded-lg bg-muted px-3 py-2 text-[0.8rem] leading-relaxed text-muted-foreground">
                  {platform.secretHint}
                </p>
              </details>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="label">
                Nom dans le tableau
                <span className="font-normal text-muted-foreground">(facultatif)</span>
              </Label>
              <Input
                id="label"
                placeholder="Ex. Compte principal, Alt n°2"
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                maxLength={120}
                className="h-9"
              />
              <p className="text-xs text-muted-foreground">
                Laissé vide, le nom du profil {platform.name} sera utilisé.
              </p>
            </div>

            {error && (
              <p
                role="alert"
                className="flex items-start gap-2 rounded-lg bg-destructive/10 px-3 py-2.5 text-sm text-destructive"
              >
                <CircleAlert className="mt-0.5 size-4 shrink-0" />
                {error}
              </p>
            )}

            <p className="flex items-start gap-2 text-xs leading-relaxed text-muted-foreground">
              <LockKeyhole className="mt-0.5 size-3.5 shrink-0" />
              {isPublic
                ? "Seules les informations publiques du profil sont lues. Aucun mot de passe ni token n’est demandé."
                : "Le secret est enregistré uniquement sur ce serveur. Account Vault lit votre profil et ne modifie jamais rien sur le compte."}
            </p>

            <DialogFooter className="-mx-5 -mb-5 px-5">
              <DialogClose render={<Button variant="outline" className="h-9 px-3" disabled={loading} />}>
                Annuler
              </DialogClose>
              <Button type="submit" className="h-9 px-3" disabled={loading || secret.trim().length < 2}>
                {loading ? "Vérification du compte…" : "Ajouter le compte"}
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
