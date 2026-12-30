"use client";

import { useEffect, useState } from "react";
import { JOKES } from "@/data/jokes";
import { orchestra } from "@/lib/sound";
import { useNow } from "@/lib/useNow";

/** Le temps d'applaudir et de se lever. */
const STARTS_AFTER = 10;
const SPEECH = 30;

/** Trente secondes de discours, puis l'orchestre couvre la voix. */
export function SpeechTimer() {
  const now = useNow();
  const [start] = useState(() => Date.now());
  const elapsed = Math.floor((now - start) / 1000) - STARTS_AFTER;
  const over = elapsed >= SPEECH;

  useEffect(() => {
    if (over) return orchestra();
  }, [over]);

  if (elapsed < 0) return null;
  return (
    <p className="chip" role="timer" data-over={over}>
      {over ? JOKES.speechOver : <>Discours <strong>0:{String(SPEECH - elapsed).padStart(2, "0")}</strong></>}
    </p>
  );
}
