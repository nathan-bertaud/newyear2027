import type { Nominee } from "@/data/ceremony";

export function Portrait({ nominee }: { nominee: Nominee }) {
  return (
    <span className="portrait" aria-hidden>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {nominee.image ? <img src={nominee.image} alt="" /> : (nominee.emoji ?? nominee.name[0])}
    </span>
  );
}
