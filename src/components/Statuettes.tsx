"use client";

import { useEffect, useState } from "react";
import type { StatuetteId } from "@/data/ceremony";
import { useHost } from "@/lib/useHost";
import { HostLogin } from "./HostLogin";

const STATUETTES: { id: StatuetteId; title: string; about: string }[] = [
  { id: "boulet", title: "Le pire boulet", about: "La pire gaffe" },
  { id: "fantome", title: "Fantôme", about: "Jamais là" },
  { id: "romance", title: "Romance de l'année", about: "Coin coin" },
  { id: "trainard", title: "Traînard", about: "Le saoulot" },
];
/** Nombre d'angles dans les images « -tour ». */
const FRAMES = 24;
const FRONT = FRAMES / 2;

/** Réservé à la régie, pour ne rien dévoiler aux invités. */
export function Statuettes() {
  const host = useHost();
  return host.isHost ? <Gallery /> : <HostLogin {...host} />;
}

/** Les statuettes des catégories, côte à côte, à faire tourner. */
function Gallery() {
  const [angles, setAngles] = useState(() => STATUETTES.map(() => FRONT));
  const [spinning, setSpinning] = useState(false);

  useEffect(() => {
    if (!spinning) return;
    const timer = setInterval(() => setAngles((all) => all.map((a) => (a + 1) % FRAMES)), 120);
    return () => clearInterval(timer);
  }, [spinning]);

  const toggle = () => {
    if (spinning) setAngles(STATUETTES.map(() => FRONT));
    setSpinning(!spinning);
  };

  return (
    <main className="gallery">
      <h1>Les statuettes</h1>
      <p>Glissez sur une statuette pour la tourner.</p>
      <ul>
        {STATUETTES.map(({ id, title, about }, i) => {
          const angle = angles[i];
          const frame = (angle + FRONT) % FRAMES;
          return (
            <li key={id}>
              <div className="turntable">
                <img src={`/statuettes/${id}.webp`} alt="" width={640} height={1600} hidden={frame !== 0} />
                <span hidden={frame === 0} style={{ backgroundImage: `url(/statuettes/${id}-tour.webp)`, backgroundPositionX: `${(frame / (FRAMES - 1)) * 100}%` }} />
                <input
                  type="range"
                  min={0}
                  max={FRAMES - 1}
                  value={angle}
                  aria-label={`Tourner : ${title}`}
                  onChange={(e) => {
                    const value = Number(e.target.value);
                    setSpinning(false);
                    setAngles((all) => all.map((a, j) => (j === i ? value : a)));
                  }}
                />
              </div>
              <h2>{title}</h2>
              <p>{about}</p>
            </li>
          );
        })}
      </ul>
      <button className="btn" onClick={toggle}>{spinning ? "Remettre de face" : "Tout faire tourner"}</button>
    </main>
  );
}
