import { CATEGORIES, type Category } from "../data/ceremony";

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

/** Plusieurs gagnants en cas d'égalité, aucun sans vote. */
export function winnersOf(category: Category, tally: Tally = {}) {
  const max = Math.max(0, ...category.nominees.map((n) => tally[n.id] ?? 0));
  return max === 0 ? [] : category.nominees.filter((n) => tally[n.id] === max);
}
