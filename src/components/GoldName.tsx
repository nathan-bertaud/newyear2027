import type { CSSProperties } from "react";

/** Nom en lettres d'or qui se posent une à une, sans couper les mots. */
export function GoldName({ name }: { name: string }) {
  let index = 0;
  return (
    <h1 className="gold-name" aria-label={name}>
      {name.split(" ").map((word, w) => (
        <span key={w} aria-hidden>
          {w > 0 && " "}
          <span className="word">
            {Array.from(word).map((letter, l) => (
              <i key={l} style={{ "--i": index++ } as CSSProperties}>{letter}</i>
            ))}
          </span>
        </span>
      ))}
    </h1>
  );
}
