import { CATEGORIES, type Category, type Nominee } from "../data/ceremony";

export type Tally = Record<string, number>;

export type Scene =
  | { kind: "lobby" }
  | { kind: "vote" | "envelope" | "reveal"; index: number; category: Category }
  | { kind: "end" }
  | { kind: "honours" };

const KINDS = ["vote", "envelope", "reveal"] as const;

/** 0 = accueil, puis vote / enveloppe / résultat par catégorie, puis palmarès et mentions. */
export const LAST_STEP = CATEGORIES.length * KINDS.length + 2;

export function sceneAt(step: number): Scene {
  if (step <= 0) return { kind: "lobby" };
  if (step >= LAST_STEP) return { kind: "honours" };
  if (step === LAST_STEP - 1) return { kind: "end" };
  const index = Math.floor((step - 1) / KINDS.length);
  return { kind: KINDS[(step - 1) % KINDS.length], index, category: CATEGORIES[index] };
}

/** Catégories dont le résultat peut être envoyé aux clients. */
export function revealedCategories(step: number): Category[] {
  return CATEGORIES.filter((_, i) => step >= (i + 1) * KINDS.length);
}

/** Secondes entre deux nominés sur le grand écran. */
export const paceOf = (count: number) => (count > 5 ? 2.2 : 3.3);

/** Secondes par lettre pour les textes écrits à l'écran. */
export const LETTER = 0.055;

/** Début de la question, en secondes, une fois le titre lu. */
export const QUESTION_AT = 1;

/** Entrée du premier nominé, en secondes : la question est écrite et lue. */
export const nomineesAt = ({ question }: Category) => QUESTION_AT + question.length * LETTER + 0.8;

/** Durée de la présentation, en ms : 3 s pour le dernier nominé, comme .nominees dans globals.css. */
export const presentationOf = (category: Category) => {
  const count = category.nominees.length;
  return (nomineesAt(category) + (count - 1) * paceOf(count) + 3) * 1000;
};

/** Prénoms sans doublon : une même personne peut occuper plusieurs places. */
export const namesOf = (nominees: Nominee[]) => [...new Set(nominees.map((n) => n.name))];

/** Vrai si le prénom seul ne suffit pas à distinguer les nominés. */
export const sharesName = ({ nominees }: Category) => namesOf(nominees).length < nominees.length;

/** Plusieurs gagnants en cas d'égalité, aucun sans vote. */
export function winnersOf(category: Category, tally: Tally = {}) {
  const max = Math.max(0, ...category.nominees.map((n) => tally[n.id] ?? 0));
  return max === 0 ? [] : category.nominees.filter((n) => tally[n.id] === max);
}
