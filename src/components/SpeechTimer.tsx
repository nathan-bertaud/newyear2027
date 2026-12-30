"use client";

import { useEffect, useRef, useState } from "react";
import { JOKES } from "@/data/jokes";
import { startSpeechMusic } from "@/lib/music";
import { useNow } from "@/lib/useNow";

/** Le temps d'applaudir et de se lever. */
const STARTS_AFTER = 10;
const SPEECH = 60;

/** Une minute de discours en musique, puis l'orchestre couvre la voix. */
export function SpeechTimer() {
  const now = useNow();
  const [start] = useState(() => Date.now());
  const elapsed = Math.floor((now - start) / 1000) - STARTS_AFTER;
  const started = now > 0 && elapsed >= 0;
  const left = SPEECH - elapsed;
  const over = left <= 0;
  const music = useRef<ReturnType<typeof startSpeechMusic> | null>(null);

  useEffect(() => {
    if (!started) return;
    const playing = startSpeechMusic();
    music.current = playing;
    return () => playing.stop();
  }, [started]);
  useEffect(() => {
    if (over) music.current?.swell();
  }, [over]);

  if (!started) return null;
  return (
    <p className="chip" role="timer" data-over={over}>
      {over ? JOKES.speechOver : <>Discours <strong>{Math.floor(left / 60)}:{String(left % 60).padStart(2, "0")}</strong></>}
    </p>
  );
}
