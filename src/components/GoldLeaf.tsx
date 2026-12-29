import type { CSSProperties } from "react";

// Dispersion déterministe : même rendu serveur et client.
const FLAKES = Array.from({ length: 80 }, (_, i) => {
  const r = (k: number) => ((i * k) % 97) / 97;
  return {
    left: `${r(61) * 100}%`,
    width: `${5 + r(37) * 11}px`,
    height: `${4 + r(23) * 9}px`,
    animationDelay: `${-1 + r(53) * 7}s`,
    animationDuration: `${6 + r(71) * 6}s`,
    "--drift": `${(r(43) - 0.5) * 24}vw`,
    "--spin": `${400 + r(29) * 900}deg`,
  } as CSSProperties;
});

/** Pluie de feuille d'or. */
export function GoldLeaf() {
  return (
    <div className="gold-leaf" aria-hidden>
      {FLAKES.map((style, i) => (
        <i key={i} style={style} />
      ))}
    </div>
  );
}
