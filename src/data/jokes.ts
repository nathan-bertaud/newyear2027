// Toutes les blagues de l'interface, indépendantes des catégories et des nominés.
// Les listes « par catégorie » avancent d'une ligne à chaque catégorie, puis recommencent.

export const JOKES = {
  loading: "On cherche encore la clé.",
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
  goodPick: [
    "Votre choix. Bon goût, ou bons tuyaux.",
    "Votre choix. Prenez un air supérieur.",
    "Votre choix. Quel flair.",
  ],
  badPick: [
    "Pas votre choix. La démocratie a parlé.",
    "Pas votre choix. Applaudissez quand même.",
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
};

export const pick = (lines: string[], index: number) => lines[index % lines.length];
