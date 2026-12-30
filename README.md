# Les Oscars du Réveillon

Les invités votent sur leur téléphone (`/`), le PC affiche la cérémonie et la pilote (`/ecran`).

## Contenu

Tout est dans `src/data/ceremony.ts` : titre, catégories, nominés.

Les statuettes des catégories se regardent sur `/statuettes` (même code que la régie). Elles sont sculptées dans `outils/statuettes/*.glsl` et recalculées avec `outils/statuettes/tour.sh boulet` (Chrome et ffmpeg requis, quelques minutes). Le champ `statuette` d'une catégorie choisit celle qui tourne à la révélation.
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
- Le son (musique, tambour, fanfare, applaudissements) démarre après un premier clic ou une première touche sur `/ecran`. « Couper le son » est dans la régie.
- Le vote s'ouvre sur les téléphones une fois tous les nominés présentés.
- Une fois un résultat annoncé, revenir en arrière ne rouvre pas le vote de cette catégorie.
- Compte à rebours de minuit sur l'accueil, le palmarès et les mentions, à l'heure du PC. Pour le répéter : `/ecran?minuit=20` (minuit dans 20 secondes), puis revenir à `/ecran`.
- Dix secondes après un résultat, une minute de discours en musique, puis l'orchestre couvre la voix. Passer à la suite le coupe.
- Dernière étape : mentions spéciales, calculées à partir des votes, des applaudissements et du mini-jeu.
- « Remettre à zéro » efface votes et inscrits. À faire après la répétition.

## Fonctionnement

Un Durable Object (`worker/ceremony.ts`) garde l'étape, les inscrits et les votes dans son SQLite, et pousse chaque changement par WebSocket. Pas de D1.
Un vote par navigateur et par catégorie, modifiable jusqu'à la clôture. Les scores ne quittent le serveur qu'au moment du résultat.

## Musiques

Kevin MacLeod ([incompetech.com](https://incompetech.com)), sous licence [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), volume égalisé et fichiers recompressés :
« Court of the Queen » et « In Your Arms », en fond ; « The Curtain Rises », extrait mixé avec des applaudissements de [BigSoundBank](https://bigsoundbank.com) (CC0), pour la révélation (`revelation.mp3`).
Roulement de tambour (`tambour.mp3`) : le coup final doit rester à 3,6 s, durée de l'ouverture de l'enveloppe.
Discours (`discours.mp3`) : thème de fin des Oscars, pour la soirée.
