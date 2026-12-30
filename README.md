# Les Oscars du Réveillon

Les invités votent sur leur téléphone (`/`), le PC affiche la cérémonie et la pilote (`/ecran`).

## Contenu

Tout est dans `src/data/ceremony.ts` : titre, catégories, nominés. Photos dans `public/nomines`.
Les blagues de l'interface sont à part, dans `src/data/jokes.ts`.
Ne plus changer les `id` une fois la soirée lancée, les votes y sont rattachés.

## En local

```bash
npm install
npm run dev
```

Votes : http://localhost:3000. Grand écran : http://localhost:3000/ecran, code `oscars`.
`npm run dev` lance Next.js (3000) et le temps réel (8799). `npm run preview` teste le build Cloudflare (code dans `.dev.vars`, à copier de `.dev.vars.example`).

## Déployer

```bash
npx wrangler login
npm run deploy
npx wrangler secret put HOST_CODE
```

Sans `HOST_CODE`, personne ne peut prendre la main sur la régie.

Depuis GitHub (Workers Builds) : chaque push sur `main` redéploie le site, avec les commandes par défaut de Cloudflare (`npm run build` et `npx wrangler deploy`). Le Worker s'appelle `happynewyear2027`.

## Le soir même

- Flèche droite, espace ou télécommande : étape suivante. Flèche gauche : retour.
- Le son (tambour, fanfare, applaudissements) démarre après un premier clic ou une première touche sur `/ecran`. « Couper le son » est dans la régie.
- Une fois un résultat annoncé, revenir en arrière ne rouvre pas le vote de cette catégorie.
- « Remettre à zéro » efface votes et inscrits. À faire après la répétition.

## Fonctionnement

Un Durable Object (`worker/ceremony.ts`) garde l'étape, les inscrits et les votes dans son SQLite, et pousse chaque changement par WebSocket. Pas de D1.
Un vote par navigateur et par catégorie, modifiable jusqu'à la clôture. Les scores ne quittent le serveur qu'au moment du résultat.
