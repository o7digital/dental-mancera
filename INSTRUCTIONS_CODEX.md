# Dental Mancera — Instructions Codex

## Message à coller dans Codex

> Ouvre le dossier `Dental_Mancera` et travaille sur ce projet existant. Commence par exécuter les étapes de démarrage local ci-dessous. Lance le site et vérifie sur ordinateur et sur mobile le parcours complet en espagnol : recherche d’un soin, demande de rendez-vous, confirmation par le cabinet, suivi par code privé et annulation. Vérifie aussi que deux réservations simultanées du même créneau ne peuvent produire qu’une confirmation. Utilise des données fictives dans la base locale. Donne-moi le lien de l’aperçu, les tests effectués et les anomalies éventuelles.

## Démarrer depuis le ZIP

Utilise Node.js 24 LTS et npm. Place-toi dans le dossier qui contient `package.json`. Les commandes suivantes installent les versions du fichier de verrouillage, contrôlent le typage et construisent le site et son API.

```sh
npm run install:ci
npx --no-install tsc --noEmit
npm run build
```

Sur **une base locale neuve**, exécute la migration fournie une seule fois. Elle crée les tables `appointments` et `slots`, ainsi que l’index qui empêche deux rendez-vous confirmés sur le même créneau.

```sh
node --import ./scripts/sites-env.mjs ./node_modules/wrangler/bin/wrangler.js d1 execute DB --local --config dist/server/wrangler.json --persist-to .wrangler/state --file drizzle/0000_worthless_proteus.sql
```

Pour tester aussi le tableau du cabinet, crée à la racine **de cette copie de développement** un fichier `.dev.vars` avec la ligne suivante. Il associe l’identité de test fournie par le serveur de développement portable à l’agenda.

```dotenv
CLINIC_ADMIN_EMAIL=seedy@sites.test
```

```sh
npm run dev
```

Dans ce dépôt GitHub, `.nvmrc` sélectionne Node 24 et `.dev.vars.example`
contient la configuration locale de démonstration. On peut la préparer avec
`cp .dev.vars.example .dev.vars`. Le fichier `.dev.vars` et la base locale
restent exclus de Git.

### Tests reproductibles dans Firefox

Une fois le serveur local démarré et la migration appliquée :

```sh
npx --no-install playwright install firefox
npm run test:e2e
```

La suite utilise Firefox avec des fenêtres de 1440 × 1000 et 390 × 844 pixels.
Elle teste le catalogue, la demande et la confirmation, le suivi depuis une
session distincte, l'annulation, les réservations concurrentes et les accès
refusés. Elle crée uniquement des patients fictifs, annule ses rendez-vous et
retire ses créneaux à la fin. Les lignes annulées restent dans la base locale.
Les captures, traces d'échec et résultats JSON sont écrits dans `outputs/`,
exclu de Git. `E2E_BASE_URL` permet de choisir un autre port local ; la suite
refuse les hôtes distants.

Ouvre l’adresse locale indiquée par le terminal, habituellement `http://localhost:5173`. Pour le cabinet, ouvre `/consultorio` et clique sur **Iniciar sesión**. Utilise le même nom d’hôte pour toute la session. L’identité de démonstration est disponible sur l’adresse de boucle locale du serveur de développement portable. Pour essayer à part le Worker compilé côté patient, utilise `npm start`.

## Recette des rendez-vous

1. Dans une session patient, ouvre **Ver los 29 servicios**, recherche **limpieza**, choisis **Limpieza dental (profilaxis)** et vérifie la présélection dans le formulaire.
2. Sur une base vide, demande une date avec un nom et un numéro fictifs. Le statut attendu est **Pendiente de confirmación**. Copie le lien privé fourni.
3. Dans une session distincte, connecte-toi à **Acceso al consultorio**. Publie un créneau futur, sélectionne-le pour la demande et clique sur **Confirmar cita**. Rouvre le lien privé du patient et vérifie **Cita confirmada** ainsi que la date et l’heure.
4. Publie un deuxième créneau. Soumets deux réservations pour cette même heure depuis deux sessions patient. Une seule doit être confirmée. Vérifie le résultat dans l’agenda du cabinet.
5. Annule le rendez-vous confirmé avec le lien privé du patient. Vérifie **Cita cancelada** et la disponibilité du créneau. Teste également un code incorrect et l’accès au tableau du cabinet depuis une session anonyme.
6. Sur mobile, vérifie le menu, le formulaire de date, les boutons WhatsApp et itinéraire. Pour l’installation de la web app, utilise HTTPS ou localhost.

## Repères dans le code

| Élément | Emplacement |
| --- | --- |
| Accueil et mise en page responsive | `app/ui/home.tsx`, `app/globals.css` |
| Catalogue, prix de référence, téléphone WhatsApp, lien Maps | `lib/dental.ts` |
| Recherche et choix d’un soin | `app/ui/catalog.tsx` |
| Réservation et suivi patient | `app/ui/booking.tsx` |
| Agenda de la dentiste | `app/consultorio/` |
| API et contrôle d’accès | `app/api/agenda/route.ts`, `app/chatgpt-auth.ts` |
| Schéma et migration | `db/schema.ts`, `drizzle/` |
| Photos, polices, icônes et PWA | `public/` |

## Reprendre le déploiement

Le projet livré utilise React, Vinext, un Cloudflare Worker et une base D1 liée sous le nom `DB`. Le site publié est accessible sur <https://dental-mancera-naucalpan.osteineur.chatgpt.site/>. La version source de cette livraison correspond au commit `08f1d7091fef9d39e3364bf599bad4f728caec50`.

Pour mettre à jour le site existant à la demande d’Olivier, reprends le projet identifié dans `.openai/hosting.json`, conserve la liaison D1 existante et utilise le déploiement Sites du dépôt. L’accès de gestion repose sur la session authentifiée par l’hébergeur et la variable serveur `CLINIC_ADMIN_EMAIL`. Les accès réels et les données des patients restent chez l’hébergeur. L’ouverture au public et la configuration de l’adresse professionnelle de la dentiste sont des opérations distinctes de la reprise locale.

Si une migration vers Vercel est demandée, adapte l’accès à la base et la vérification serveur de l’identité du cabinet avant la mise en ligne. Le déploiement actuel dépend du binding Cloudflare et de l’authentification Sites. Conserve les règles de réservation, les codes privés et la protection contre les doubles réservations lors de ce portage.

## Résultat de la reprise locale — 26 novembre 2026

- Node 24.14.0 : installation verrouillée, contrôle TypeScript, compilation et
  création de la base locale réussis.
- Firefox 159, fenêtres ordinateur 1440 × 1000 et mobile 390 × 844 : les
  six scénarios passent. Après l'ajustement responsive de l'agenda, les trois
  scénarios mobiles ont de nouveau réussi. Le mobile est simulé dans Firefox,
  sans essai sur un téléphone physique.
- Le catalogue affiche 29 soins et la recherche « limpieza » présélectionne
  le soin attendu dans le formulaire.
- La demande passe de « Pendiente de confirmación » à « Cita confirmada »
  après l'action du cabinet. Une nouvelle session patient retrouve la date,
  l'heure et le soin avec son code privé, puis peut annuler.
- Deux sessions réservent simultanément le même créneau : une réponse 201,
  une réponse 409, exactement un rendez-vous confirmé dans l'agenda. Après
  annulation, le créneau redevient disponible et peut être réservé à nouveau.
- Le code inconnu est refusé (404), le code mal formé est refusé (400), et
  l'accès anonyme à l'API du cabinet est refusé (403). Les réponses patient
  n'exposent ni nom, ni téléphone, ni empreinte du code privé.
- Le Worker compilé, lancé localement sur le port 8787, sert l'accueil,
  l'entrée du cabinet et l'API, et permet demande, suivi privé et annulation.
- Les liens WhatsApp et itinéraire ont été contrôlés sans envoyer de message.

Trois corrections accompagnent l'import : lecture native des champs de
publication d'un créneau pour éviter une date vide sous Firefox, disposition
lisible de ces champs sur mobile, et exclusion des traces de test du
rechargement automatique de Vite. Les textes espagnols et les visuels sont
conservés. Les tests n'utilisent que la base locale et des patients fictifs.
