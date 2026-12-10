"use client";

import { useMemo, useState, type FormEvent } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Alert, AlertDescription } from "@/components/ui/alert";
import type { PlatformMeta, PublicAccount } from "@/types/dashboard";
import type { PlatformId } from "@/lib/platforms/types";

type Props = {
  platforms: PlatformMeta[];
  onCreated: (account: PublicAccount) => void;
};

export function AddAccountDialog({ platforms, onCreated }: Props) {
  const [open, setOpen] = useState(false);
  const [platformId, setPlatformId] = useState<PlatformId>("discord");
  const [label, setLabel] = useState("");
  const [secret, setSecret] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const platform = useMemo(
    () => platforms.find((p) => p.id === platformId) ?? platforms[0],
    [platformId, platforms],
  );

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const response = await fetch("/api/accounts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ platform: platformId, label, secret }),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data.error ?? "Impossible d’ajouter le compte.");
        return;
      }
      onCreated(data.account as PublicAccount);
      setLabel("");
      setSecret("");
      setOpen(false);
    } catch {
      setError("Erreur réseau.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button />}>
        <Plus data-icon="inline-start" />
        Ajouter un compte
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Connecter un compte</DialogTitle>
          <DialogDescription>
            Lecture seule : le secret reste sur votre machine (SQLite locale).
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="platform">Plateforme</Label>
            <Select
              value={platformId}
              onValueChange={(value) => setPlatformId(value as PlatformId)}
            >
              <SelectTrigger id="platform" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {platforms.map((p) => (
                  <SelectItem key={p.id} value={p.id}>
                    {p.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {platform && (
              <p className="text-muted-foreground text-xs">{platform.description}</p>
            )}
          </div>
          <div className="space-y-2">
            <Label htmlFor="label">Libellé</Label>
            <Input
              id="label"
              placeholder="Compte perso, alt #2…"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              required
              maxLength={120}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="secret">{platform?.secretLabel ?? "Secret"}</Label>
            <Textarea
              id="secret"
              placeholder={platform?.secretPlaceholder}
              value={secret}
              onChange={(e) => setSecret(e.target.value)}
              required
              rows={3}
              className="font-mono text-xs"
              autoComplete="off"
            />
            {platform?.secretHint && (
              <p className="text-muted-foreground text-xs">{platform.secretHint}</p>
            )}
          </div>
          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
          <DialogFooter>
            <Button type="submit" disabled={loading}>
              {loading ? "Vérification…" : "Enregistrer"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}