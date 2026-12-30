// MOCK : tout le contenu de la soirée est ici.
// Les `id` servent à stocker les votes : ne plus les changer une fois la soirée lancée.

export type Nominee = {
  id: string;
  name: string;
  /** Petite phrase sous le nom. */
  reason?: string;
};

/** Statuettes de public/statuettes, visibles sur /statuettes. */
export type StatuetteId =
  | "boulet" | "fantome" | "romance" | "trainard" | "passion"
  | "radin" | "arrive" | "rire" | "expert" | "drama" | "honneur" | "beauf";

export type Category = {
  id: string;
  title: string;
  question: string;
  /** Sans elle, la révélation montre la statuette d'origine. */
  statuette?: StatuetteId;
  nominees: Nominee[];
};

export const EVENT = {
  title: "Les Oscars du Réveillon",
  /** Le titre coupé en deux, de part et d'autre de la statuette. */
  titleParts: ["Les Oscars", "du Réveillon"],
  /** Heure du PC qui affiche le grand écran. */
  midnight: "2027-01-01T00:00:00",
  newYear: "Bonne année 2027",
};

export const CATEGORIES: Category[] = [
  {
    id: "retard",
    title: "Meilleur retard",
    statuette: "trainard",
    question: "Qui a dit « j'arrive dans 5 minutes » depuis sa douche ?",
    nominees: [
      { id: "camille", name: "Camille", reason: "Pour « je pars, là »" },
      { id: "sacha", name: "Sacha", reason: "Pour l'apéro rejoint au dessert" },
      { id: "alix", name: "Alix", reason: "Pour s'être trompé de samedi" },
      { id: "charlie", name: "Charlie", reason: "Toujours en route à cette heure" },
    ],
  },
  {
    id: "cuisine",
    title: "Meilleurs effets spéciaux en cuisine",
    statuette: "boulet",
    question: "Quel plat a déclenché le détecteur de fumée ?",
    nominees: [
      { id: "raclette", name: "La raclette de Lou", reason: "Fumigène inclus" },
      { id: "gateau", name: "Le gâteau de Sacha", reason: "Texture parpaing" },
      { id: "pates", name: "Les pâtes d'Alix", reason: "Brûlées, dans l'eau" },
    ],
  },
  {
    id: "danse",
    title: "Meilleure chorégraphie involontaire",
    statuette: "romance",
    question: "Quelle chute méritait un ralenti ?",
    nominees: [
      { id: "verglas", name: "Charlie sur le verglas", reason: "Triple boucle, zéro réception" },
      { id: "chaise", name: "Lou et la chaise pliante", reason: "La chaise a gagné" },
      { id: "macarena", name: "Camille, la Macarena", reason: "Un lustre nous a quittés" },
      { id: "trottinette", name: "Alix en trottinette", reason: "Tourné sans doublure" },
    ],
  },
];
