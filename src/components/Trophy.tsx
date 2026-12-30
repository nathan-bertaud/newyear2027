"use client";

import { useState } from "react";
import type { StatuetteId } from "@/data/ceremony";
import { useDelayed } from "@/lib/useDelayed";
import { Statuette } from "./Statuette";

/** Elle se met à tourner une fois l'explosion retombée. */
const STILL = 2500;

const animation = (id: StatuetteId, small?: boolean) => `/statuettes/${id}-anim${small ? "-petit" : ""}.webp`;

/** À charger avant la révélation : l'animation pèse quelques Mo. */
export function preloadTrophy(id?: StatuetteId, small?: boolean) {
  if (id) new Image().src = animation(id, small);
}

/** La statuette de la catégorie, qui tourne sur elle-même. Sans statuette dédiée : l'originale. */
export function Trophy({ id, small }: { id?: StatuetteId; small?: boolean }) {
  // L'image fixe tient la place tant que l'animation charge.
  const [ready, setReady] = useState(false);
  const turning = useDelayed(STILL);
  if (!id) return <Statuette />;
  return (
    <span className="statuette trophy" style={ready ? undefined : { backgroundImage: `url(/statuettes/${id}.webp)` }} aria-hidden>
      {turning && <picture>
        <source media="(prefers-reduced-motion: reduce)" srcSet={`/statuettes/${id}.webp`} />
        <img src={animation(id, small)} alt="" width={640} height={1600} data-ready={ready} onLoad={() => setReady(true)} />
      </picture>}
    </span>
  );
}
