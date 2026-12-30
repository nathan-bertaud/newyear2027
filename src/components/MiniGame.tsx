"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { JOKES, pick } from "@/data/jokes";
import { actAt, SHIELD_COST } from "@/lib/carpetWorld";
import { startRun, type Run } from "@/lib/redCarpetRun";

const BEST_KEY = "oscars.record";
// Évite de relancer sans le vouloir en tapotant au moment de la chute.
const RESTART_GUARD = 500;

const readBest = () => Number(localStorage.getItem(BEST_KEY)) || 0;

function saveBest(meters: number) {
  const best = Math.max(readBest(), meters);
  localStorage.setItem(BEST_KEY, String(best));
  return best;
}

export function MiniGame({ onClose, onRun }: { onClose: () => void; onRun: (meters: number) => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const run = useRef<Run | null>(null);
  const overAt = useRef(0);
  const meters = useRef(0);
  const report = useRef(onRun);
  useEffect(() => {
    report.current = onRun;
  });
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(0);
  const [record, setRecord] = useState(false);
  const [falls, setFalls] = useState(0);
  const [phase, setPhase] = useState<"ready" | "running" | "over">("ready");

  useEffect(() => {
    dialog.current?.showModal();
    setBest(readBest());
    return () => {
      run.current?.stop();
      // Partie coupée par la clôture des votes : le record compte quand même.
      saveBest(meters.current);
      report.current(meters.current);
    };
  }, []);

  const start = useCallback(() => {
    if (!canvas.current || Date.now() - overAt.current < RESTART_GUARD) return;
    run.current?.stop();
    setPhase("running");
    run.current = startRun(canvas.current, JOKES.gameActs, {
      onScore: (m) => setScore((meters.current = m)),
      onSaved: () => navigator.vibrate?.([30, 40, 30]),
      onOver: (m) => {
        overAt.current = Date.now();
        navigator.vibrate?.(60);
        setPhase("over");
        setFalls((n) => n + 1);
        setRecord(m > readBest());
        setBest(saveBest(m));
        report.current(m);
      },
    });
  }, []);

  const press = () => (phase === "running" ? run.current?.press() : start());

  return (
    <dialog
      ref={dialog}
      className="game"
      aria-label="Course sur le tapis rouge"
      onClose={onClose}
      onKeyDown={(e) => {
        if (e.key !== " " || e.repeat || (e.target as HTMLElement).closest("button")) return;
        e.preventDefault();
        press();
      }}
      onKeyUp={(e) => e.key === " " && run.current?.release()}
    >
      <header>
        <p><strong>{score} m</strong> <span>Record : {best} m</span></p>
        <button className="link" onClick={() => dialog.current?.close()}>Fermer</button>
      </header>
      <div
        className="game-stage"
        onPointerDown={press}
        onPointerUp={() => run.current?.release()}
        onPointerCancel={() => run.current?.release()}
      >
        <canvas ref={canvas} />
        {phase !== "running" && (
          <div className="game-message" role="status">
            <h2>{phase === "ready" ? "La course au buffet" : `${score} mètres`}</h2>
            {phase === "over" && <p className="game-cue">{record ? "Nouveau record" : JOKES.gameActs[actAt(score)]}</p>}
            <p>{phase === "ready" ? JOKES.gameIntro : pick(JOKES.gameOver, falls - 1)}</p>
            {phase === "ready" && <p>{SHIELD_COST} coupes = une vie</p>}
            <p className="game-cue">{phase === "ready" ? "Touchez pour sauter, deux fois pour rebondir." : "Touchez pour repartir"}</p>
          </div>
        )}
      </div>
    </dialog>
  );
}
