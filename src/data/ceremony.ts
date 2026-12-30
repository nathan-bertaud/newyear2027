// Tout le contenu de la soirée est ici.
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
  title: "Les LPB Awards",
  /** Le titre coupé en deux, de part et d'autre de la statuette. */
  titleParts: ["Les Oscars", "du Réveillon"],
  /** Heure du PC qui affiche le grand écran. */
  midnight: "2027-01-01T00:00:00",
  newYear: "Bonne année 2027",
};

export const CATEGORIES: Category[] = [
  {
    id: "boulet",
    title: "Le pire boulet",
    statuette: "boulet",
    question: "Le suspense est insoutenable : qui va l'emporter ?",
    nominees: [
      { id: "bracelet", name: "Valentin", reason: "Dans « Le bracelet de l'aquamoundo tient pas »" },
      { id: "portefeuille", name: "Valentin", reason: "Dans « Le portefeuille a pris son envol » (dans son camion ouvert, aux cuicuites)" },
      { id: "cookeo", name: "Valentin", reason: "Dans « Pas de bol pour ce Cookeo »" },
      { id: "encore", name: "Valentin", reason: "Dans « Encore un portefeuille envolé » (à Center Parcs, cette fois)" },
      { id: "table", name: "Valentin", reason: "Dans « Oh non, la table du airbnb n'aime pas les posca »" },
    ],
  },
  {
    id: "fantome",
    title: "Fantôme",
    statuette: "fantome",
    question: "Qui a encore brillé par son absence ?",
    nominees: [
      { id: "noemie", name: "Noémie", reason: "Dans « Gnegne je fais un tour du monde »" },
      { id: "camille", name: "Camille", reason: "Dans « Je peux pas, j'ai Paname »" },
      { id: "ambre", name: "Ambre", reason: "Dans « Pas besoin du permis en vrai »" },
      { id: "simon", name: "Simon", reason: "Il n'est même pas là, d'ailleurs" },
    ],
  },
  {
    id: "romance",
    title: "Romance de l'année",
    statuette: "romance",
    question: "Qui a fait battre les cœurs, ou presque ?",
    nominees: [
      { id: "hugo", name: "Hugo", reason: "Dans « L'homme et la stagiaire »" },
      { id: "valentin", name: "Valentin", reason: "Dans « Coucher pour un PTZ »" },
      { id: "alicia", name: "Alicia", reason: "Dans « Mariée, ou presque » (seulement pacsée)" },
      { id: "margot", name: "Margot", reason: "Dans « Toute la gendarmerie est au courant »" },
    ],
  },
  {
    id: "trainard",
    title: "Dur à cuite",
    statuette: "trainard",
    question: "Qui est un imbaisable en toute situation ?",
    nominees: [
      { id: "romain", name: "Romain", reason: "Dans « Le renaaaaard »" },
      { id: "lucien", name: "Lucien", reason: "Dans « Du Smecta dans le Ricard »" },
      { id: "valentin", name: "Valentin", reason: "Dans « Un œil à l'est, un œil à l'ouest »" },
      { id: "manon", name: "Manon", reason: "Dans « Le vomi dans la villa »" },
    ],
  },
  {
    id: "passion",
    title: "La passion de con",
    statuette: "passion",
    question: "Qui vit sa passion absurde à 200 % ?",
    nominees: [
      { id: "valentin", name: "Valentin", reason: "Dans « Le drone qui fait fuuuuu »" },
      { id: "romain", name: "Romain", reason: "Dans « Le surf 1 fois l'année »" },
      { id: "alicia", name: "Alicia", reason: "Dans « Les coloriages » (bouuu le bébé)" },
      { id: "mario", name: "Mario", reason: "Dans « Le couteau le moins aiguisé du tiroir »" },
    ],
  },
  {
    id: "radin",
    title: "Le radin d'or",
    statuette: "radin",
    question: "Qui a « oublié sa carte » au moment de payer ?",
    nominees: [
      { id: "florian", name: "Florian", reason: "Dans « Ça fera 10 balles la verrine de gravlax »" },
      { id: "romain", name: "Romain", reason: "Dans « Comptez-moi pas dans le logement, je dors chez Joséphine »" },
      { id: "hugo", name: "Hugo", reason: "Dans « J'ai tout claqué dans la voiture rouge »" },
      { id: "mario", name: "Mario", reason: "Dans « C'est pour la planète que je fais ça ! »" },
    ],
  },
  {
    id: "beauf",
    title: "Beauf de l'année",
    statuette: "beauf",
    question: "Qui mérite sa merguez d'or, claquettes aux pieds ?",
    nominees: [
      { id: "nathan-femme", name: "Nathan", reason: "Dans « Elle est belle ma femme »" },
      { id: "augustin-ensilage", name: "Augustin", reason: "Dans « On fait une table d'ensilage ? »" },
      { id: "nathan-filles", name: "Nathan", reason: "Dans « Salut les fiiiiillles »" },
      { id: "augustin-encore", name: "Augustin", reason: "Vraiment, vous voulez que j'en rajoute ?" },
    ],
  },
  {
    id: "honneur",
    title: "Oscar d'honneur",
    statuette: "honneur",
    question: "Qui mérite un prix pour sa gentillesse et son dévouement ?",
    nominees: [
      { id: "albane", name: "Albane", reason: "Elle supporte les blagues de son mec" },
      { id: "margot", name: "Margot", reason: "Merci d'aider les petits Africains" },
      { id: "noemie", name: "Noémie", reason: "Elle se marie en 2028" },
      { id: "lucien", name: "Lucien", reason: "Superbe idée ce petit Center Parcs" },
    ],
  },
];
