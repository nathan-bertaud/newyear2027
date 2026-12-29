import type { Nominee } from "@/data/ceremony";

/** Première lettre utile : « La raclette » donne R. */
const initialOf = (name: string) => name.replace(/^(les?|la|une?|des)\s+|^l['’]/i, "")[0]?.toUpperCase();

export function Portrait({ nominee }: { nominee: Nominee }) {
  return (
    <span className="portrait" aria-hidden>
      {nominee.image ? <img src={nominee.image} alt="" /> : initialOf(nominee.name)}
    </span>
  );
}
