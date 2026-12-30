"use client";

import { useEffect, useState } from "react";
import { EVENT } from "@/data/ceremony";
import { duck } from "@/lib/music";
import { fanfare, tick } from "@/lib/sound";
import { useNow } from "@/lib/useNow";
import { GoldBurst } from "./GoldBurst";
import { GoldLeaf } from "./GoldLeaf";
import { GoldName } from "./GoldName";

const TAKEOVER = 10;
const PARTY = 60;
const FANFARE = 5;
const BURST_EVERY = 5;

const two = (n: number) => String(n).padStart(2, "0");

/** Minuit, ou dans `?minuit=20` secondes pour répéter. */
function targetTime() {
  const rehearsal = Number(new URLSearchParams(window.location.search).get("minuit"));
  return rehearsal > 0 ? Date.now() + rehearsal * 1000 : new Date(EVENT.midnight).getTime();
}

/** Discret, puis plein écran pour les dix dernières secondes et la bonne année. */
export function Midnight({ visible }: { visible: boolean }) {
  const now = useNow();
  const [target, setTarget] = useState(0);
  useEffect(() => setTarget(targetTime()), []);

  const left = Math.ceil((target - now) / 1000);
  const ready = visible && now > 0 && target > 0;
  const counting = ready && left > 0 && left <= TAKEOVER;
  const party = ready && left <= 0 && left > -PARTY;

  useEffect(() => {
    if (counting) tick();
  }, [counting, left]);
  useEffect(() => {
    if (party) return fanfare();
  }, [party]);
  // Silence pour le décompte et la fanfare, puis la musique revient.
  const hush = counting || (party && left > -FANFARE);
  useEffect(() => {
    if (hush) return duck(0);
  }, [hush]);

  if (counting) {
    return <div className="midnight" role="timer"><strong key={left}>{left}</strong></div>;
  }
  if (party) {
    return (
      <div className="midnight">
        <div className="rays" aria-hidden />
        <GoldName name={EVENT.newYear} />
        <GoldLeaf />
        <GoldBurst key={Math.floor(-left / BURST_EVERY)} />
      </div>
    );
  }
  if (!ready || left <= 0) return null;
  return (
    <p className="chip" role="timer">
      Minuit dans <strong>{two(Math.floor(left / 3600))}:{two(Math.floor(left / 60) % 60)}:{two(left % 60)}</strong>
    </p>
  );
}
