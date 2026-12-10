import type { AccountProfile, PlatformId } from "./types";

/** Texte lisible (encre ou blanc) sur une couleur de plateforme. */
export function readableOn(hex: string): string {
  const value = hex.replace("#", "");
  const [r, g, b] = [0, 2, 4].map((i) => {
    const c = parseInt(value.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  const contrastWhite = 1.05 / (luminance + 0.05);
  const contrastInk = (luminance + 0.05) / 0.057;
  return contrastWhite >= 3.8 || contrastWhite >= contrastInk ? "#ffffff" : "#10131c";
}

export type ProfileDetail = { label: string; value: string };

const DISCORD_NITRO: Record<number, string> = {
  0: "Aucun",
  1: "Nitro Classic",
  2: "Nitro",
  3: "Nitro Basic",
};

const SPOTIFY_PLAN: Record<string, string> = {
  premium: "Premium",
  free: "Gratuit",
  open: "Gratuit",
  unknown: "Inconnu",
};

function yesNo(value: unknown): string {
  return value ? "Oui" : "Non";
}

/**
 * Transforme les champs bruts renvoyés par chaque plateforme en
 * libellés compréhensibles (ex. premiumType: 2 → « Abonnement : Nitro »).
 */
export function profileDetails(
  platform: PlatformId,
  profile: AccountProfile | null,
): ProfileDetail[] {
  if (!profile) return [];
  const extra = profile.extra ?? {};
  const details: ProfileDetail[] = [];
  const known = new Set<string>();

  const take = (key: string) => {
    known.add(key);
    return extra[key];
  };

  switch (platform) {
    case "discord": {
      const nitro = take("premiumType");
      if (nitro !== undefined) {
        details.push({ label: "Abonnement", value: DISCORD_NITRO[Number(nitro)] ?? String(nitro) });
      }
      const verified = take("verified");
      if (verified !== undefined) {
        details.push({ label: "E-mail vérifié", value: yesNo(verified) });
      }
      break;
    }
    case "spotify": {
      const product = take("product");
      if (product !== undefined) {
        const key = String(product).toLowerCase();
        details.push({ label: "Abonnement", value: SPOTIFY_PLAN[key] ?? String(product) });
      }
      const followers = take("followers");
      if (followers !== undefined) {
        details.push({
          label: "Abonnés",
          value: Number(followers).toLocaleString("fr-FR"),
        });
      }
      const country = take("country");
      if (country) {
        details.push({ label: "Pays", value: countryName(String(country)) });
      }
      break;
    }
    case "roblox": {
      const verified = take("verified");
      if (verified !== undefined) {
        details.push({ label: "Badge vérifié", value: yesNo(verified) });
      }
      break;
    }
    case "minecraft": {
      const capes = take("capes");
      if (capes !== undefined) {
        details.push({ label: "Capes", value: String(capes) });
      }
      break;
    }
  }

  for (const [key, value] of Object.entries(extra)) {
    if (known.has(key)) continue;
    details.push({
      label: key,
      value: typeof value === "boolean" ? yesNo(value) : String(value),
    });
  }

  return details;
}

function countryName(code: string): string {
  try {
    return new Intl.DisplayNames(["fr"], { type: "region" }).of(code) ?? code;
  } catch {
    return code;
  }
}

/** « il y a 3 min », « à l’instant », « le 4 déc. » */
export function formatAgo(ts: number, now = Date.now()): string {
  const minutes = Math.floor((now - ts) / 60000);
  if (minutes < 1) return "à l’instant";
  if (minutes < 60) return `il y a ${minutes} min`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `il y a ${hours} h`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `il y a ${days} j`;
  return `le ${new Date(ts).toLocaleDateString("fr-FR", { day: "numeric", month: "short" })}`;
}

export function formatSync(ts: number | null, now = Date.now()): string {
  return ts ? `Synchronisé ${formatAgo(ts, now)}` : "Jamais synchronisé";
}
