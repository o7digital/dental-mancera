# Dental Mancera — Instructions Codex

Travaille sur le projet existant, en conservant les textes espagnols, les
visuels et le design. La branche `main` est maintenant destinée à **Vercel**.
Elle utilise Next.js 16 et PostgreSQL Neon ; `npm run build` doit lancer
`next build`, jamais le build Vinext/Worker de l'archive d'origine.

## Démarrer et tester

Le [README](README.md) décrit la liaison Vercel, les variables locales et la
migration. Utilise Node 24, le fichier de verrouillage npm et le schéma
`dental_dev` pour les données fictives.

```sh
npm run install:ci
npm run db:migrate
npm run dev
```

Ouvre l'aperçu dans Firefox : `http://localhost:5173`. Le cabinet local utilise
les identifiants HTTP Basic de `.env.development.local`, pas la connexion
ChatGPT de l'ancien hébergeur. L'accès cabinet en production reste fermé tant
qu'Olivier n'a pas demandé et configuré son activation.

```sh
npx --no-install tsc --noEmit
npm run build
npx --no-install playwright install firefox
npm run test:e2e
```

Vérifie le catalogue des 29 soins, la présélection de « Limpieza dental
(profilaxis) », la demande en attente, la confirmation par le cabinet, le suivi
par code privé depuis une autre session et l'annulation. Vérifie aussi les
réservations et confirmations simultanées du même créneau : un seul
rendez-vous peut être confirmé. Teste les codes incorrects et l'accès anonyme.
Utilise uniquement des patients fictifs et les fenêtres ordinateur et mobile.

## Fichiers utiles

- Accueil et design : `app/ui/home.tsx`, `app/globals.css`.
- Soins et coordonnées : `lib/dental.ts`.
- Catalogue et réservation : `app/ui/catalog.tsx`, `app/ui/booking.tsx`.
- Cabinet : `app/consultorio/`, `lib/clinic-auth.ts`, `proxy.ts`.
- API : `app/api/agenda/route.ts`.
- Base et migration PostgreSQL : `db/`, `drizzle/postgres/`,
  `scripts/migrate-postgres.mjs`.
- Configuration Vercel : `vercel.json`, `.vercelignore`, `.env.example`.

L'index PostgreSQL partiel `one_visit_per_slot` garantit qu'une seule ligne
confirmée occupe un créneau. Les requêtes sont paramétrées. Les réponses
patient ne doivent jamais exposer le nom, le téléphone ou le hash du code.
Les anciens en-têtes `oai-authenticated-user-*` ne sont pas une identité
fiable sur Vercel et ne doivent pas autoriser l'accès au cabinet.

## Livraison

Après les contrôles pertinents, commit et push sur `main` quand Olivier le
demande, puis déploie avec la CLI Vercel et vérifie les routes concernées.
Conserve les secrets et les données de test hors de Git. Respecte les
protections d'accès Vercel existantes pendant la vérification.

## Provenance

Le ZIP original correspond au commit source Cloudflare
`08f1d7091fef9d39e3364bf599bad4f728caec50`. Son import vérifié est conservé
dans le commit `b333a0c` et la branche `codex/import-and-verify`.
Le site d'origine et sa base restent chez leur hébergeur ; cette migration
Vercel crée une base distincte et ne déplace aucune donnée patient existante.
