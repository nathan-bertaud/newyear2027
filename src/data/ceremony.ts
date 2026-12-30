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
  title: "Les Oscars du Réveillon",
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
      { id: "margot", name: "Margot", reason: "Dans « Mon mec ou l'Afrique, il faut choisir »" },
      { id: "alicia", name: "Alicia", reason: "Dans « Mariée, ou presque » (seulement pacsée)" },
    ],
  },
  {
    id: "trainard",
    title: "Traînard",
    statuette: "trainard",
    question: "Qui arrive quand tout le monde est déjà fatigué ?",
    nominees: [
      { id: "romain", name: "Romain", reason: "Dans « La caisse de préfou oubliée »" },
      { id: "lucien", name: "Lucien", reason: "Dans « Du Smecta dans le Ricard »" },
      { id: "valentin", name: "Valentin", reason: "Dans « Un œil à l'est, un œil à l'ouest »" },
      { id: "margot", name: "Margot", reason: "Dans « Ce soir je vomis »" },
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
      { id: "lucien", name: "Lucien", reason: "Dans « La course d'orientation d'Halloween » (on n'en peut plus)" },
    ],
  },
  {
    id: "radin",
    title: "Le radin d'or",
    statuette: "radin",
    question: "Qui a « oublié sa carte » au moment de payer ?",
    nominees: [
      { id: "nathan", name: "Nathan", reason: "Dans « Mes torchons plutôt que payer »" },
      { id: "romain", name: "Romain", reason: "Dans « 11,20 € ? Vive Bressuire à 5 € »" },
      { id: "alicia", name: "Alicia", reason: "Dans « 6,80 € pour les pizzas » (dégaine Tricount plus vite que son ombre)" },
      { id: "mario", name: "Mario", reason: "Faut vraiment ajouter quelque chose ?" },
    ],
  },
  {
    id: "beauf",
    title: "Beauf de l'année",
    statuette: "beauf",
    question: "Qui mérite sa merguez d'or, claquettes aux pieds ?",
    nominees: [
      { id: "romain", name: "Romain", reason: "Dans « L'apéro pour préparer l'apéro »" },
      { id: "mario", name: "Mario", reason: "Dans « C'est l'heure du Ricard »" },
      { id: "augustin", name: "Augustin", reason: "Vraiment, vous voulez que j'écrive… ?" },
    ],
  },
  {
    id: "arrive",
    title: "Meilleur « j'arrive »",
    statuette: "arrive",
    question: "Qui était encore sous la douche en écrivant « j'arrive » ?",
    nominees: [
      { id: "augustin", name: "Augustin", reason: "Dans « Une douche et on arrive »" },
      { id: "nathan", name: "Nathan", reason: "Dans « Nu comme un ver, j'arrive »" },
      { id: "noemie", name: "Noémie", reason: "Dans « On est en retard, on arrive »" },
      { id: "ambre", name: "Ambre", reason: "Dans « Pas avant 21 h dans le centre »" },
    ],
  },
  {
    id: "rire",
    title: "Fou rire de l'année",
    statuette: "rire",
    question: "Qui nous a achevés cette année ?",
    nominees: [
      { id: "albane", name: "Albane", reason: "Dans « Je sais pas comment le prendre »" },
      { id: "margot", name: "Margot", reason: "Dans « Pas besoin des adresses mails, oups »" },
      { id: "augustin", name: "Augustin", reason: "Dans « Jeune agriculteur en détresse »" },
      { id: "mario", name: "Mario", reason: "Dans « J'ai pas de mallette »" },
    ],
  },
  {
    id: "expert",
    title: "L'expert en tout",
    statuette: "expert",
    question: "Qui a toujours un avis, surtout sans savoir ?",
    nominees: [
      { id: "albane", name: "Albane", reason: "Dans « Le calendrier fromage, en frais »" },
      { id: "noemie", name: "Noémie", reason: "Dans « Chapka, ce qui nous assurait le mieux »" },
      { id: "ambre", name: "Ambre", reason: "Dans « Ligne 3, ligne 5, gratuit le week-end »" },
      { id: "florian", name: "Florian", reason: "Dans « Petit tips : démonte avant d'acheter »" },
    ],
  },
  {
    id: "drama",
    title: "Drama de l'année",
    statuette: "drama",
    question: "Qui a fait une tragédie d'un détail ?",
    nominees: [
      { id: "ambre", name: "Ambre", reason: "Dans « Oh non, vous m'aviez motivée »" },
      { id: "albane", name: "Albane", reason: "Dans « Oh merde, désolée, désolée »" },
      { id: "hugo", name: "Hugo", reason: "Dans « Triste. Bande de nuls. »" },
    ],
  },
  {
    id: "honneur",
    title: "Oscar d'honneur",
    statuette: "honneur",
    question: "Qui mérite un prix pour sa gentillesse et son dévouement ?",
    nominees: [
      { id: "albane", name: "Albane", reason: "Dans « La maison ouverte et le drive récupéré »" },
      { id: "margot", name: "Margot", reason: "Dans « Le Secret Santa et le volant »" },
      { id: "augustin", name: "Augustin", reason: "Dans « Dormez à la maison, je vous ramène »" },
      { id: "hugo", name: "Hugo", reason: "Dans « Les huîtres réservées pour tout le monde »" },
    ],
  },
];
