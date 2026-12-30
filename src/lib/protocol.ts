import type { Tally } from "./steps";

export const NAME_MAX = 20;

export type Player = { name: string; online: boolean; voted: boolean };

/** Premiers ex æquo d'une statistique. */
export type Leader = { names: string[]; value: number };

export type Honours = {
  runners: { name: string; meters: number }[];
  picks: Leader | null;
  changes: Leader | null;
  claps: Leader | null;
};

export type PublicState = {
  step: number;
  /** Temps passé dans l'étape à l'envoi, en ms : évite de comparer les horloges. */
  elapsed: number;
  /** Résultat déjà annoncé : revenir en arrière ne rouvre pas le vote. */
  closed: boolean;
  players: Player[];
  /** Uniquement les catégories déjà révélées. */
  results: Record<string, Tally>;
  /** Seulement à la dernière étape. */
  honours?: Honours;
};

export type ErrorCode = "name_invalid" | "name_taken" | "bad_code" | "vote_closed";

export type ClientMessage =
  | { type: "join"; token: string; name: string }
  | { type: "host"; code: string }
  | { type: "vote"; categoryId: string; nomineeId: string }
  | { type: "clap" }
  | { type: "run"; meters: number }
  | { type: "goto"; from: number; to: number }
  | { type: "reset" };

export type ServerMessage =
  | { type: "state"; state: PublicState }
  | { type: "you"; name: string; votes: Record<string, string> }
  | { type: "clap"; name: string }
  | { type: "host_ok" }
  | { type: "reset" }
  | { type: "error"; code: ErrorCode };
