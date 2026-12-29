// MOCK : tout le contenu de la soirée est ici.
// Les `id` servent à stocker les votes : ne plus les changer une fois la soirée lancée.

export type Nominee = {
  id: string;
  name: string;
  /** Petite phrase sous le nom. */
  reason?: string;
  emoji?: string;
  /** Photo dans public/nomines, ex. "/nomines/camille.jpg". Remplace l'emoji. */
  image?: string;
};

export type Category = {
  id: string;
  title: string;
  question: string;
  nominees: Nominee[];
};

export const EVENT = {
  title: "Les Oscars du Réveillon",
  subtitle: "Cérémonie 2027",
};

export const CATEGORIES: Category[] = [
  {
    id: "retard",
    title: "Meilleur retard",
    question: "Qui a dit « j'arrive dans 5 minutes » depuis sa douche ?",
    nominees: [
      { id: "camille", name: "Camille", reason: "Pour « je pars, là »", emoji: "🚿" },
      { id: "sacha", name: "Sacha", reason: "Pour l'apéro rejoint au dessert", emoji: "🍰" },
      { id: "alix", name: "Alix", reason: "Pour s'être trompé de samedi", emoji: "📅" },
      { id: "charlie", name: "Charlie", reason: "Toujours en route à cette heure", emoji: "🐌" },
    ],
  },
  {
    id: "cuisine",
    title: "Meilleurs effets spéciaux en cuisine",
    question: "Quel plat a déclenché le détecteur de fumée ?",
    nominees: [
      { id: "raclette", name: "La raclette de Lou", reason: "Fumigène inclus", emoji: "🧀" },
      { id: "gateau", name: "Le gâteau de Sacha", reason: "Texture parpaing", emoji: "🧱" },
      { id: "pates", name: "Les pâtes d'Alix", reason: "Brûlées, dans l'eau", emoji: "🍝" },
    ],
  },
  {
    id: "danse",
    title: "Meilleure chorégraphie involontaire",
    question: "Quelle chute méritait un ralenti ?",
    nominees: [
      { id: "verglas", name: "Charlie sur le verglas", reason: "Triple boucle, zéro réception", emoji: "⛸️" },
      { id: "chaise", name: "Lou et la chaise pliante", reason: "La chaise a gagné", emoji: "🪑" },
      { id: "macarena", name: "Camille, la Macarena", reason: "Un lustre nous a quittés", emoji: "💃" },
      { id: "trottinette", name: "Alix en trottinette", reason: "Tourné sans doublure", emoji: "🛴" },
    ],
  },
];
