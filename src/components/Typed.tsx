import type { CSSProperties } from "react";
import { LETTER } from "@/lib/steps";

/** Texte écrit lettre par lettre après `delay` secondes. La place est réservée dès le départ. */
export function Typed({ text, delay, className }: { text: string; delay: number; className?: string }) {
  return (
    <p className={className} aria-label={text}>
      {Array.from(text).map((letter, i) => (
        <i key={i} className="typed" style={{ "--at": `${delay + i * LETTER}s` } as CSSProperties} aria-hidden>{letter}</i>
      ))}
    </p>
  );
}
