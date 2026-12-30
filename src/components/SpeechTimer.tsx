"use client";

import { useEffect, useRef, useState } from "react";
import { JOKES } from "@/data/jokes";
import { prepareSpeechMusic } from "@/lib/speechMusic";
import { useNow } from "@/lib/useNow";

/** Le temps d'applaudir et de se lever. */
const STARTS_AFTER = 10;
const SPEECH = 30;

/** Trente secondes de discours en musique, puis l'orchestre couvre la voix. */
export function SpeechTimer() {
  const now = useNow();
  const [start] = useState(() => Date.now());
  const elapsed = Math.floor((now - start) / 1000) - STARTS_AFTER;
  const started = now > 0 && elapsed >= 0;
  const over = elapsed >= SPEECH;
  const music = useRef<ReturnType<typeof prepareSpeechMusic> | null>(null);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prepared = prepareSpeechMusic(box.current!);
    music.current = prepared;
    return () => prepared.stop();
  }, []);
  useEffect(() => {
    if (started) music.current?.play();
  }, [started]);
  useEffect(() => {
    if (over) music.current?.swell();
  }, [over]);

  return (
    <>
    <div ref={box} className="theme" data-live="false" />
    {started && <p className="chip" role="timer" data-over={over}>
      {over ? JOKES.speechOver : <>Discours <strong>0:{String(SPEECH - elapsed).padStart(2, "0")}</strong></>}
    </p>}
    </>
  );
}
