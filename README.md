# Dental Mancera

Site en espagnol de la Dre Nelly Mancera : 29 soins, demandes de rendez-vous,
suivi par code privé, annulation et agenda du cabinet.

La branche `main` utilise **Next.js 16**, **Node 24** et **PostgreSQL Neon** sur
Vercel. L'interface reprend le nouveau design fourni : photo en arche, cartes
de soins, présentation, première visite, FAQ et actions mobiles. La réservation
en trois étapes utilise l'API réelle, le suivi privé et l'annulation. L'ancienne
livraison Vinext/Cloudflare reste dans la branche `codex/import-and-verify`.

## Développement

```sh
nvm use
npm run install:ci
vercel link --yes --project dental-mancera --scope olivier-steineur
vercel env pull .env.local --yes --environment development
```

Pour isoler les données de test, créer `.env.development.local` avec :

```dotenv
DATABASE_SCHEMA=dental_dev
CLINIC_ADMIN_PASSWORD=dental-mancera-local-test-password
```

Ce mot de passe est uniquement une donnée fictive pour le serveur local.
Les fichiers `.env*` locaux sont ignorés par Git et par l'envoi CLI Vercel.

```sh
npm run db:migrate
npm run dev
open -a Firefox http://localhost:5173
```

Le schéma PostgreSQL `public` sert la production. `dental_dev` sert les tests
locaux. La migration est idempotente et ne supprime pas les rendez-vous.
Pour initialiser le schéma de production de la base reliée :

```sh
DATABASE_SCHEMA=public npm run db:migrate
```

## Vérification

```sh
npx --no-install tsc --noEmit
npm run build
npx --no-install playwright install firefox
npm run test:e2e
```

Les tests Firefox couvrent les fenêtres 1440 × 1000 et 390 × 844 : catalogue,
demande, confirmation, suivi depuis une nouvelle session, annulation, courses
entre réservations et entre confirmations, codes incorrects et accès refusés.
Le serveur local doit utiliser `dental_dev` et le mot de passe fictif ci-dessus.
`E2E_CLINIC_PASSWORD` permet de changer la valeur utilisée par les tests.
Les tests annulent leurs rendez-vous et retirent leurs créneaux ; les captures
et les résultats restent dans `outputs/`, ignoré par Git.
Le rendu est aussi contrôlé à 1024, 768 et 360 pixels, avec vérification des
photos, des polices, du menu, de la FAQ et des filtres. Le formulaire est testé
avec retour aux étapes précédentes, date et téléphone invalides et échec réseau.
Les styles du nouvel accueil sont isolés dans `app/ui/home.css` pour préserver
ceux du cabinet.

## Cabinet

L'accès au cabinet reste fermé lorsque `CLINIC_ADMIN_PASSWORD` n'est pas
configuré. Son activation en production a été reportée par Olivier.
Quand il sera activé avec un secret d'au moins 16 caractères, `/consultorio`
demandera les identifiants HTTP Basic du navigateur : utilisateur `consultorio`
(ou `CLINIC_ADMIN_USERNAME`) et mot de passe serveur. Les API vérifient aussi
ces identifiants. Les anciens en-têtes d'identité Sites ne donnent aucun accès.
Le suivi patient reste accessible uniquement avec le code privé, stocké haché.

## Déploiement

Projet Vercel : `olivier-steineur/dental-mancera`. Production : branche `main`.
La commande `npm run build` exécute `next build` et génère `.next/`, ce
qu'attend le preset Vercel Next.js.

```sh
git push origin main
vercel deploy --prod --yes --scope olivier-steineur
```

Les connexions Neon sont configurées dans les variables Vercel. Les données de
l'ancienne instance Cloudflare ne sont pas copiées automatiquement.
