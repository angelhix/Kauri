# Journal des modifications

## 2026-12-02

- Audit initial : lecture du README, des scripts npm et des routes; `npm test -- --run` passe avec 3 fichiers et 9 tests.
- État du dépôt : `package-lock.json` est non suivi avant les modifications; il a été laissé intact.
- Transactions : correction de la suppression pour remonter les erreurs Supabase dans l’alerte existante, invalider les données seulement après succès et désactiver les boutons pendant l’opération.
- Vérification ajoutée : test de route couvrant un refus de suppression et la conservation de la transaction à l’écran; placé dans `src/test` pour éviter que TanStack le détecte comme une route.
- Tests : `npm test` passe avec 4 fichiers et 10 tests; le test ciblé passe aussi après son déplacement.
- Build : `npm run build` réussit. L’avertissement de découverte de route a disparu après le déplacement du test; l’avis `vite-tsconfig-paths` reste présent.
- Lint : `npx eslint src/test/transactions-route.test.tsx` passe. `npm run lint` échoue sur de nombreuses violations Prettier dans le dépôt, y compris du formatage déjà existant dans les écrans; aucun reformatage général n’a été appliqué.
- Démarrage local : un premier démarrage a été interrompu avec le code 130; le second, sur `http://localhost:8080/`, a réussi. Le navigateur a affiché l’accueil puis le tableau de bord de démonstration avec sa navigation.

## 2026-12-02 — Interface responsive

- Navigation connectée et démo : remplacement des en-têtes qui se repliaient sur plusieurs lignes par une barre desktop compacte et un menu latéral mobile accessible.
- Tableau de bord : ajout des accès rapides « Nouvelle opération » et « Portefeuille »; indicateurs disposés en grille adaptative, avec actions empilées sous 360 px pour préserver la lisibilité.
- Contrôles navigateur : menu et liens vérifiés dans la démo et sur la page Marché; actions rapides testées; aucun débordement horizontal constaté à 320, 390 ou 1440 px.
- Vérifications finales : `npm test` passe avec 4 fichiers et 10 tests; `npm run build` réussit.

## 2026-12-02 — Backend Supabase

- Confirmation d’architecture : l’application utilise Supabase Auth, PostgREST et les RPC SQL existantes; aucune migration ni fichier généré n’a été modifié.
- Transactions : requêtes et cache React Query désormais limités au portefeuille sélectionné; les fonctions RPC partagées et les politiques RLS restent inchangées.
- Tests ajoutés : filtre `portfolio_id`, clé de cache distincte par portefeuille et absence d’appel réseau lorsqu’aucun portefeuille n’est sélectionné.
- Connectivité : Auth répond `HTTP 200`; la route REST `transactions` répond `HTTP 200` sans session. Les écritures avec un vrai utilisateur n’ont pas été testées faute de session de test.
- Dépôt : `.env` est déjà suivi par Git; aucune valeur n’a été affichée et le fichier n’a pas été retiré de l’index. `.gitignore` exclut maintenant les nouveaux fichiers `.env` locaux, sauf `.env.example`.
- Vérifications finales backend : `npm test` passe avec 5 fichiers et 12 tests; `npm run build` réussit; `git diff --check` est propre.
- Vérification de schéma distant : les six tables (`transactions`, `portfolios`, `portfolio_members`, `purchase_proposals`, `proposal_approvals`, `portfolio_invitations`) et les cinq RPC métier répondent `HTTP 200` aux contrôles sans lecture de lignes ni écriture.
- Étape restante pour confirmer le cycle complet : session réelle nécessaire pour tester création de portefeuille, ajout/suppression de transaction et proposition/validation; ne pas partager de mot de passe ou jeton dans le chat.

## 2026-12-02 — Confirmation e-mail

- Diagnostic Auth : l’inscription par e-mail est activée et `mailer_autoconfirm` est désactivé; une confirmation d’adresse est donc attendue.
- Interface d’inscription : message de confirmation explicite, gestion du cas où une session est créée immédiatement, état de chargement fiable et bouton de renvoi disponible en mode inscription dès qu’un e-mail est saisi.
- Vérification ajoutée : tests de l’appel `signUp` avec URL de retour et de `resend` avec le type `signup`; 2 tests ciblés passent.
- Limite d’investigation : la clé publique ne permet pas de confirmer la configuration SMTP ni l’acceptation effective par la boîte de réception. Vérifier la file/logs Auth et SMTP dans le tableau de bord Supabase; contrôler aussi spam/indésirables et l’adresse saisie.

## 2026-12-02 — Inscription simplifiée

- Formulaire d’inscription : champs obligatoires prénom, nom, e-mail et mot de passe; Google et le lien démo sont masqués dans ce mode (la connexion existante conserve Google).
- Profil Supabase : prénom, nom et nom complet sont envoyés comme métadonnées Auth.
- Confirmation : le projet distant exige encore l’e-mail de confirmation. Pour une connexion immédiate, désactiver « Confirm email » dans Supabase Dashboard > Authentication > Providers > Email; ce réglage ne peut pas être modifié depuis le client ni par la clé publique.
- Vérification : formulaire observé dans le navigateur sans Google en mode inscription; `npm test` passe avec 6 fichiers et 14 tests; `npm run build` réussit.

## 2026-12-23 — Connexion Google et inscription e-mail

- Connexion Google : l’intégration Lovable OAuth locale 404 a été remplacée par `supabase.auth.signInWithOAuth({ provider: "google" })`.
- Google n’est affiché que sur le mode « Se connecter »; il n’est pas proposé pour créer un compte.
- Inscription : les champs prénom, nom, e-mail et mot de passe appellent `supabase.auth.signUp` puis restent en attente de confirmation e-mail.
- Renvoi : `supabase.auth.resend({ type: "signup", email })` permet de redemander le lien de confirmation.
- Configuration Supabase requise : activer Google dans Authentication > Providers, puis autoriser les redirect URLs locales et Vercel, notamment `/auth`.
- Google Cloud requis : ajouter l’URI callback Supabase `https://<project-ref>.supabase.co/auth/v1/callback` aux redirect URIs autorisées.
- Vérifications : 6 fichiers de test, 15 tests passants; build de production réussi.

## 2026-12-23 — Nouveau projet Supabase

- Nouveau projet configuré localement : `https://pkswpjhrtcdgpgosnshb.supabase.co`.
- Les valeurs publiques sont stockées dans `.env.local`, qui est ignoré par Git.
- Auth répond `HTTP 200`; REST répond normalement `401` sans session.
- Build de production réussi avec la nouvelle configuration.

## 2026-12-23 — Script SQL du nouveau projet

- Script prêt : `supabase/new-project.sql` contient les tables, politiques RLS, fonctions et invitations pour l’application Supabase.
- À exécuter une fois dans Supabase SQL Editor sur le nouveau projet `pkswpjhrtcdgpgosnshb`.
- Ne pas exécuter `database/migrations/0000_mature_starfox.sql` pour cette application : il décrit un autre système d’authentification (Better Auth).