# Kora Bourse

**Suivi de portefeuille boursier pour les actions cotées à la BRVM.**

Kora Bourse sépare les versements de trésorerie de la performance des titres pour calculer des gains réellement compréhensibles. L’application affiche les cours statiques de démonstration, suit les achats, ventes, dividendes et dépôts, puis agrège la valeur, le coût, les gains et la répartition du portefeuille en FCFA.

[Application en ligne](https://brvm-market-beacon.lovable.app) · [Voir la démonstration](https://brvm-market-beacon.lovable.app/demo/dashboard)

## Fonctionnalités

- **Marché BRVM** — recherche des sociétés cotées, cours affichés en FCFA et variations du jour.
- **Tableau de bord** — valeur du portefeuille, coût d’acquisition, gain total, rendement annualisé et répartition sectorielle.
- **Transactions** — achat, vente, dividende, dépôt et retrait, avec quantité, prix, frais, date, description et prix cible.
- **Portefeuilles multiples** — création, sélection du portefeuille actif et séparation des données.
- **Portefeuilles collaboratifs** — invitations à durée limitée, membre unique par lien et rôles créateur/gestionnaire.
- **Propositions d’achat** — soumission, validation des membres et comptabilisation automatique après approbation unanime.
- **Mode démo** — parcours complet sans compte ni écriture dans le cloud, avec données conservées côté navigateur.
- **Interface responsive** — navigation adaptée aux écrans desktop et mobile.

## Aperçu du produit

- Page d’accueil marketing et parcours d’inscription.
- Vue publique du marché avec données de démonstration.
- Tableau de bord et portefeuille personnel.
- Historique des transactions.
- Gestion des portefeuilles et des gestionnaires.
- Propositions d’achat et validations collaboratives.

> Les cours disponibles dans le projet sont des données statiques de démonstration. Ils ne constituent pas des cotations temps réel et ne doivent pas servir de conseil d’investissement.

## Stack technique

- React 19 + TypeScript
- TanStack Start, TanStack Router et TanStack Query
- Vite
- Tailwind CSS 4
- Radix UI et composants shadcn/ui
- Supabase Auth, PostgREST et RPC
- PostgreSQL avec Drizzle ORM
- Vitest et Testing Library
- Lovable Cloud / Lovable

## Prérequis

- Node.js 20 ou supérieur
- npm
- Optionnel : Docker, pour lancer PostgreSQL avec `docker-compose.yml`
- Optionnel : projet Lovable/Supabase configuré, pour activer les comptes et les données persistantes

## Installation locale

```bash
git clone https://github.com/angelhix/Kauri.git
cd Kauri
npm install
npm run dev
```

L’application est disponible par défaut sur `http://localhost:8080` lorsqu’elle est lancée avec la configuration Lovable/Vite du projet.

## Démonstration locale

La démo est accessible depuis l’accueil ou directement via `/demo/dashboard`. Elle utilise une source locale dédiée et ne nécessite ni compte ni accès à Supabase.

Les données de démonstration sont gérées dans le navigateur :

- portefeuille actif ;
- portefeuilles et membres simulés ;
- transactions ;
- propositions et validations ;
- liens d’invitation simulés.

## Configuration Supabase

Le dépôt contient une intégration Lovable/Supabase. Pour utiliser les fonctions authentifiées, configure les variables suivantes dans Lovable Secrets ou dans votre environnement local :

```env
SUPABASE_URL=https://votre-projet.supabase.co
SUPABASE_PUBLISHABLE_KEY=votre_cle_publique
VITE_SUPABASE_URL=https://votre-projet.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=votre_cle_publique
```

Les variables `SUPABASE_*` servent notamment au rendu serveur. Les variables `VITE_SUPABASE_*` sont utilisées côté navigateur. Utilisez uniquement une clé publique/publishable dans le navigateur ; ne placez aucune clé secrète dans le dépôt.

Le schéma attendu comprend les portefeuilles, membres, transactions, propositions d’achat, validations et invitations. Les migrations et les fonctions RPC doivent être créées ou modifiées via Lovable Cloud/Supabase afin de respecter les politiques RLS existantes.

## Base PostgreSQL locale

Un fichier Docker Compose fournit une instance PostgreSQL locale :

```bash
docker compose up -d
```

Il crée :

- une base `kora_bourse` ;
- un utilisateur `kora` ;
- un port exposé localement sur `5433` ;
- un volume persistant `kora_postgres_data`.

Le fichier `.env.example` contient les valeurs locales Docker historiques. Les commandes Drizzle sont disponibles pour les workflows de base de données :

```bash
npm run db:generate
npm run db:migrate
npm run db:studio
```

Étant donné que les données applicatives sont intégrées à Lovable/Supabase, ne modifiez pas directement les migrations ou le schéma Supabase sans les adapter dans Lovable Cloud.

## Scripts disponibles

| Commande | Description |
| --- | --- |
| `npm run dev` | Lance le serveur de développement Vite/TanStack. |
| `npm run build` | Génère une build de production. |
| `npm run build:dev` | Génère une build avec le mode développement. |
| `npm run preview` | Prévisualise la build de production. |
| `npm test` | Exécute les tests Vitest une fois. |
| `npm run test:watch` | Lance les tests en mode surveillance. |
| `npm run lint` | Lance ESLint sur le dépôt. |
| `npm run format` | Formate les fichiers avec Prettier. |
| `npm run db:generate` | Génère les migrations Drizzle. |
| `npm run db:migrate` | Applique les migrations Drizzle. |
| `npm run db:studio` | Ouvre Drizzle Studio. |

## Tests
n
```bash
npm test
npm run build
```

La suite couvre notamment les règles de démo, les liens d’authentification par e-mail, les portefeuilles et les transactions.

## Structure du projet

```text
src/
├── components/       # Interface, navigation et composants UI
├── db/               # Schéma Drizzle
├── hooks/            # Hooks React Query et contexte de démo
├── integrations/     # Lovable et intégrations Supabase
├── lib/              # Règles métier et données de marché
├── routes/           # Pages TanStack Router publiques, démo et authentifiées
├── test/             # Tests hors contexte routier
└── styles.css        # Styles globaux Tailwind
```

## Développement avec Lovable

Ce dépôt est synchronisé avec Lovable. Les changements publiés sur la branche principale peuvent être repris dans l’éditeur Lovable.

- Ne réécrivez pas l’historique Git déjà publié.
- Gérez le schéma, les migrations, les secrets et les connecteurs depuis Lovable Cloud.
- Ne placez jamais de secret, mot de passe ou clé privée dans le navigateur ou dans le dépôt.

## Licence

Aucune licence n’est actuellement déclarée dans ce dépôt. Les conditions de réutilisation doivent être confirmées avec le propriétaire du projet.
