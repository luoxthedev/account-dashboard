# Account Vault

Dépôt public : [github.com/luoxthedev/account-dashboard](https://github.com/luoxthedev/account-dashboard)

Dashboard web **privé** et **lecture seule** pour regrouper plusieurs comptes (Discord, Spotify, Roblox, Minecraft, GitHub, Steam, Bluesky, Chess.com, Lichess) dans une seule interface. Les jetons et cookies restent sur votre machine dans une base **SQLite** locale ; le site ne fait qu’afficher les profils et ne déclenche aucune action sur vos comptes.

## Fonctionnalités

- Plusieurs comptes par plateforme, chacun avec un libellé personnalisé
- Thème de couleur par plateforme
- Synchronisation manuelle (un compte ou tous)
- Stockage local `data/accounts.db`
- Protection optionnelle par mot de passe (`DASHBOARD_PASSWORD`)

## Prérequis

- Node.js 20+
- npm

## Installation

```bash
npm install
cp .env.example .env
# Éditez .env et définissez DASHBOARD_PASSWORD pour un site privé
```

## Lancer en local

```bash
npm run dev
```

Ouvrez l’application dans le navigateur (port **3456** par défaut).

## Ajouter un compte

| Plateforme | À fournir |
|------------|-----------|
| **Discord** | Token utilisateur |
| **Spotify** | Cookie `sp_dc` (session web) |
| **Roblox** | Cookie `.ROBLOSECURITY` |
| **Minecraft** | Jeton Bearer Microsoft (Minecraft Services) |
| **GitHub** | Token d’accès personnel (fine-grained, aucune permission requise) |
| **Steam** | Lien du profil, SteamID64 ou identifiant personnalisé (profil public) |
| **Bluesky** | Pseudo (`monpseudo.bsky.social`) ou lien du profil (profil public) |
| **Chess.com** | Pseudo ou lien du profil (profil public) |
| **Lichess** | Pseudo ou lien du profil (profil public) |

Pour Steam, Bluesky, Chess.com et Lichess, aucun secret n’est demandé : seules les données publiques du profil sont lues.

Lors de l’ajout, le dashboard vérifie le credential en récupérant le profil une fois, puis enregistre le résultat en local.

## Avertissements

- **Usage personnel** : respectez les conditions d’utilisation de chaque service. Certains jetons (notamment Discord) ne sont pas prévus pour une automatisation tiers.
- **Sécurité** : ne partagez jamais votre base SQLite ni vos cookies. Hébergez ce projet uniquement en local ou derrière un accès réseau de confiance.
- Les tokens peuvent expirer ; utilisez **Synchroniser** pour mettre à jour l’affichage.

## Déployer sur Vercel

1. Importez le dépôt [luoxthedev/account-dashboard](https://github.com/luoxthedev/account-dashboard) sur [vercel.com](https://vercel.com) (framework **Next.js** détecté automatiquement).
2. Ajoutez les variables d’environnement (voir `.env.vercel.example`) : au minimum **`DASHBOARD_PASSWORD`** et **`SESSION_SECRET`**.
3. Déployez. Le fichier `vercel.json` à la racine fixe la commande de build ; `.vercelignore` exclut la base locale `data/`.

Sur Vercel, SQLite est stockée sous **`/tmp`** (inscriptible en serverless). Les comptes peuvent disparaître après un redéploiement ou un cold start : convient à un usage perso/test ; pour une persistance durable, hébergez avec un disque local ou une base gérée.

## Scripts

- `npm run dev` — serveur de développement
- `npm run build` — build production
- `npm start` — serveur production (après build)

## Structure

- `src/lib/platforms/` — connecteurs lecture seule par plateforme
- `src/lib/db.ts` — SQLite
- `src/app/api/` — API REST interne
- `src/components/dashboard/` — interface