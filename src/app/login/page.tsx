"use client";

import { Suspense, useState, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { CircleAlert, Eye, EyeOff } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { VaultMark } from "@/components/dashboard/vault-mark";

export default function LoginPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-4 py-12">
      <Suspense fallback={<p className="text-sm text-muted-foreground">Chargement…</p>}>
        <LoginForm />
      </Suspense>
    </main>
  );
}

function safeNext(value: string | null): string {
  return value && value.startsWith("/") && !value.startsWith("//") ? value : "/";
}

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = safeNext(searchParams.get("next"));
  const [password, setPassword] = useState("");
  const [visible, setVisible] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(
          res.status === 401
            ? "Mot de passe incorrect. C’est celui défini dans DASHBOARD_PASSWORD."
            : (data.error ?? "Connexion impossible. Réessayez."),
        );
        return;
      }
      router.replace(next);
    } catch {
      setError("Le serveur ne répond pas. Vérifiez qu’il tourne, puis réessayez.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="w-full max-w-sm">
      <div className="overflow-hidden rounded-[22px] bg-card ring-1 ring-border shadow-[0_1px_0_rgb(0_0_0/0.04),0_24px_48px_-28px_rgb(23_26_38/0.45)]">
        <div className="relative flex h-16 items-end bg-primary px-6 pb-3 text-primary-foreground">
          <span aria-hidden className="pass-slot absolute top-3.5 left-1/2 h-2 w-14 -translate-x-1/2 rounded-full" />
          <span className="font-heading text-sm font-semibold opacity-80">Accès privé</span>
        </div>
        <form onSubmit={onSubmit} className="grid gap-5 px-6 pt-6 pb-7">
          <div className="flex items-center gap-3">
            <VaultMark className="h-9 w-auto" />
            <div>
              <h1 className="text-2xl leading-tight font-semibold tracking-[-0.025em]">Account Vault</h1>
              <p className="text-sm text-muted-foreground">Entrez le mot de passe du tableau.</p>
            </div>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="password">Mot de passe</Label>
            <div className="relative">
              <Input
                id="password"
                type={visible ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                autoFocus
                required
                aria-invalid={error ? true : undefined}
                aria-describedby={error ? "login-error" : undefined}
                className="h-10 pr-10"
              />
              <button
                type="button"
                onClick={() => setVisible((v) => !v)}
                aria-label={visible ? "Masquer le mot de passe" : "Afficher le mot de passe"}
                className="absolute top-1/2 right-1.5 -translate-y-1/2 rounded-md p-1.5 text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
              >
                {visible ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </button>
            </div>
          </div>

          {error && (
            <p
              id="login-error"
              role="alert"
              className="flex items-start gap-2 rounded-lg bg-destructive/10 px-3 py-2.5 text-sm text-destructive"
            >
              <CircleAlert className="mt-0.5 size-4 shrink-0" />
              {error}
            </p>
          )}

          <Button type="submit" className="h-10 w-full text-[0.95rem]" disabled={loading || !password}>
            {loading ? "Ouverture…" : "Ouvrir le tableau"}
          </Button>
        </form>
      </div>
      <p className="mt-5 px-2 text-center text-xs leading-relaxed text-balance text-muted-foreground">
        Tous vos comptes de jeux et de réseaux sur une page, en lecture seule.
      </p>
    </div>
  );
}
