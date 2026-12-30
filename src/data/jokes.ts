// Toutes les blagues de l'interface, indépendantes des catégories et des nominés.
// Les listes « par catégorie » avancent d'une ligne à chaque catégorie, puis recommencent.

export const JOKES = {
  loading: "On cherche encore la clé.",
  dressCode: "Tenue de gala exigée. Chaussettes dépareillées tolérées.",
  hostLogin: "Réservé à l'élite. Ou à la personne qui a trouvé le câble HDMI.",
  offline: "Un figurant s'est pris les pieds dans le câble. On réessaie…",
  notFound: "Cette page a été coupée au montage.",
  noVotes: "Le jury était au buffet.",

  /** Défilent sur le grand écran avant le début. */
  screenLobby: [
    "Merci d'éteindre vos téléphones. Sauf que non, justement.",
    "Le tapis rouge est en réalité un plaid. Merci de votre discrétion.",
    "Cérémonie certifiée sans huissier.",
    "Les pots-de-vin sont acceptés. De préférence du champagne.",
    "La statuette n'est pas en chocolat. On a vérifié.",
    "Notre budget effets spéciaux est passé dans le fromage.",
    "Les larmes de joie sont à répéter dès maintenant.",
  ],
  /** Défilent sur les téléphones avant le début. */
  phoneLobby: [
    "Entraînez-vous à sourire comme si vous n'étiez pas déçu.",
    "Préparez un discours. Personne ne l'écoutera, mais préparez-le.",
    "Votre place : au premier rang, juste derrière tout le monde.",
    "Pensez à remercier vos parents, votre agent et votre livreur.",
    "Le buffet n'est pas une catégorie. On a insisté pourtant.",
  ],

  /** Par catégorie, sur le téléphone. */
  gameButton: "Patienter en courant",
  gameIntro: "Traversez le tapis rouge sans renverser le champagne.",
  /** Un nom par acte du jeu, cinq en tout. */
  gameActs: ["Le tapis rouge", "Les photographes", "Les coulisses", "L'after", "Panne de courant"],
  gameOver: [
    "Chute élégante. Les photographes ont tout eu.",
    "Vous venez d'embrasser le tapis rouge. Littéralement.",
    "La statuette nie toute responsabilité.",
    "Cascade réalisée sans doublure, et ça se voit.",
    "Le champagne va bien. C'est l'essentiel.",
  ],
  nominees: [
    "Applaudissez chaque nom, même celui que vous ne choisirez pas.",
    "Gardez un visage neutre, surtout si vous êtes cité.",
    "Le vote s'ouvre juste après. Pas de favoritisme d'ici là.",
  ],
  phoneEnvelope: [
    "Prenez un air détaché, la caméra vous filme peut-être.",
    "Il est trop tard pour corrompre qui que ce soit.",
    "Croisez les doigts. Ceux qui ne tiennent pas un verre.",
    "Respirez par le nez, tout va bien se passer.",
  ],
  lookUp: [
    "Votre téléphone ne vous dira rien. Il a signé une clause.",
    "Rien à voir ici, circulez du regard.",
    "Ce petit écran décline toute responsabilité.",
  ],
  goodPick: [
    "Vous aviez voté pour. Bon goût, ou bons tuyaux.",
    "Vous aviez voté pour. Vous pouvez prendre un air supérieur.",
    "Vous aviez voté pour. Le flair, ça ne s'explique pas.",
  ],
  badPick: [
    "Pas votre choix. La démocratie a parlé, la bouche pleine.",
    "Pas votre choix. Applaudissez quand même, ça se voit.",
    "Pas votre choix. Demandez un recomptage au bar.",
  ],

  /** Par catégorie, sur le grand écran. */
  screenEnvelope: [
    "L'enveloppe, s'il vous plaît. Et sans regarder dedans.",
    "Résultats certifiés par un cabinet qui préfère rester anonyme.",
    "Cette fois, c'est la bonne enveloppe. Normalement.",
    "Un silence, s'il vous plaît. Même vous, au fond.",
  ],
  speech: [
    "Discours limité à une minute. L'orchestre est susceptible.",
    "Merci de ne pas embrasser la statuette, elle a déjà beaucoup servi.",
    "Les perdants sont priés d'applaudir avec naturel.",
    "Merci de rendre le trophée avant de partir. Oui, vraiment.",
  ],
  speechOver: "Merci, c'était très émouvant. Musique.",

  screenEnd: "Aucun nominé n'a été blessé pendant cette cérémonie. À part dans son orgueil.",
  phoneEnd: "Vous pouvez lâcher ce téléphone et reprendre une activité mondaine.",
};

export const pick = (lines: string[], index: number) => lines[index % lines.length];
