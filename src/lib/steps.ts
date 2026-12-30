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

/** Secondes par lettre pour les textes écrits à l'écran. */
export const LETTER = 0.055;

/** Secondes entre l'arrivée d'un nominé et le début de sa phrase. */
export const PHRASE_AT = 1.7;

/** Entrée (`at`) et durée (`pace`) de chaque nominé, en secondes : le suivant attend que la phrase soit lue. */
export function scheduleOf({ nominees }: Category) {
  let next = 1.4;
  return nominees.map(({ reason = "" }) => {
    const at = next;
    const pace = PHRASE_AT + reason.length * LETTER + 1;
    next += pace;
    return { at, pace };
  });
}

/** Durée de la présentation, en ms. */
export const presentationOf = (category: Category) =>
  scheduleOf(category).reduce((end, { at, pace }) => Math.max(end, at + pace), 0) * 1000;

/** Prénoms sans doublon : une même personne peut occuper plusieurs places. */
export const namesOf = (nominees: Nominee[]) => [...new Set(nominees.map((n) => n.name))];

/** Vrai si le prénom seul ne suffit pas à distinguer les nominés. */
export const sharesName = ({ nominees }: Category) => namesOf(nominees).length < nominees.length;

/** Plusieurs gagnants en cas d'égalité, aucun sans vote. */
export function winnersOf(category: Category, tally: Tally = {}) {
  const max = Math.max(0, ...category.nominees.map((n) => tally[n.id] ?? 0));
  return max === 0 ? [] : category.nominees.filter((n) => tally[n.id] === max);
}
