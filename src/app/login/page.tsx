"use client";

import { Suspense, useState, type FormEvent, type ReactNode } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Lock } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";

export default function LoginPage() {
  return (
    <Suspense fallback={<LoginShell loading />}>
      <LoginForm />
    </Suspense>
  );
}

function LoginShell({
  children,
  loading,
}: {
  children?: ReactNode;
  loading?: boolean;
}) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-b from-zinc-950 to-black px-4">
      {loading ? (
        <p className="text-muted-foreground text-sm">Chargement…</p>
      ) : (
        children
      )}
    </div>
  );
}

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = searchParams.get("next") ?? "/";
  const [password, setPassword] = useState("");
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
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Connexion impossible.");
        return;
      }
      router.replace(next);
    } catch {
      setError("Erreur réseau.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <LoginShell>
      <Card className="w-full max-w-sm border-border/60 bg-card/90 backdrop-blur">
        <CardHeader className="text-center">
          <LoginBadge />
          <CardTitle>Accès privé</CardTitle>
          <CardDescription>
            Mot de passe défini dans <code className="text-xs">DASHBOARD_PASSWORD</code>.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={onSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="password">Mot de passe</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                required
              />
            </div>
            {error && (
              <Alert variant="destructive">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? "Connexion…" : "Entrer"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </LoginShell>
  );
}

function LoginBadge() {
  return (
    <div
      className="mx-auto mb-2 flex size-12 items-center justify-center rounded-2xl bg-violet-600/20 text-violet-400"
      aria-hidden
    >
      <Lock className="size-6" />
    </div>
  );
}