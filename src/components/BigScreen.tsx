"use client";

import QRCode from "qrcode";
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { CATEGORIES, EVENT, type Category } from "@/data/ceremony";
import { JOKES, pick } from "@/data/jokes";
import type { Player } from "@/lib/protocol";
import { LAST_STEP, LETTER, namesOf, PHRASE_AT, sceneAt, scheduleOf, sharesName, winnersOf, type Scene, type Tally } from "@/lib/steps";
import { useHost } from "@/lib/useHost";
import { duck, setAmbience } from "@/lib/music";
import { drumroll, fanfare, readMuted, sadTrombone, setMuted, unlockSound } from "@/lib/sound";
import { useDelayed } from "@/lib/useDelayed";
import { useWakeLock } from "@/lib/useWakeLock";
import { Applause } from "./Applause";
import { Typed } from "./Typed";
import { Awards } from "./Awards";
import { Curtain } from "./Curtain";
import { Envelope } from "./Envelope";
import { Gold } from "./Gold";
import { GoldName } from "./GoldName";
import { Honours } from "./Honours";
import { HostLogin } from "./HostLogin";
import { Midnight } from "./Midnight";
import { Quips } from "./Quips";
import { SpeechTimer } from "./SpeechTimer";
import { Statuette } from "./Statuette";
import { preloadTrophy, Trophy } from "./Trophy";

// À garder en phase avec les animations de .opening et du rideau dans globals.css.
const DRUMROLL = 3600;
/** Secondes entre le nom et sa raison. */
const REASON_AT = 1.9;
/** Le fond musical attend la fin de la fanfare, que le discours enchaîne. */
const FANFARE = 10_500;
const TROMBONE = 4000;
/** Volume du fond musical à chaque étape. */
const AMBIENCE: Record<Scene["kind"], number> = { lobby: 0.7, vote: 0.45, envelope: 0.25, reveal: 0.35, end: 0.7, honours: 0.7 };
// Absorbe les doubles appuis de la télécommande.
const STEP_COOLDOWN = 700;

function nextLabel(scene: Scene) {
  switch (scene.kind) {
    case "lobby": return "Lancer la cérémonie";
    case "vote": return "Clore les votes";
    case "envelope": return "Ouvrir l'enveloppe";
    case "reveal": return scene.index === CATEGORIES.length - 1 ? "Voir le palmarès" : "Catégorie suivante";
    case "end": return "Mentions spéciales";
    case "honours": return "Terminé";
  }
}

export function BigScreen() {
  useWakeLock();
  const onClap = useRef<((name: string) => void) | null>(null);
  const host = useHost((name) => onClap.current?.(name));
  const { state, isHost, connected, send } = host;

  useEffect(() => {
    readMuted();
    window.addEventListener("pointerdown", unlockSound);
    window.addEventListener("keydown", unlockSound);
    return () => {
      window.removeEventListener("pointerdown", unlockSound);
      window.removeEventListener("keydown", unlockSound);
    };
  }, []);

  const step = state?.step ?? 0;
  const ambience = isHost && state ? AMBIENCE[sceneAt(step).kind] : 0;
  useEffect(() => {
    setAmbience(ambience);
    return () => setAmbience(0);
  }, [ambience]);
  const changedAt = useRef(0);
  useEffect(() => {
    changedAt.current = Date.now();
  }, [step]);

  const move = useCallback((delta: number) => {
    const to = step + delta;
    if (!isHost || to < 0 || to > LAST_STEP || Date.now() - changedAt.current < STEP_COOLDOWN) return;
    send({ type: "goto", from: step, to });
  }, [isHost, send, step]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;
      const onButton = event.target instanceof HTMLElement && event.target.closest("button, input");
      if (["ArrowRight", "PageDown"].includes(event.key) || (event.key === " " && !onButton)) {
        event.preventDefault();
        move(1);
      } else if (["ArrowLeft", "PageUp"].includes(event.key)) {
        event.preventDefault();
        move(-1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [move]);

  if (!state || !isHost) return <HostLogin {...host} />;

  const scene = sceneAt(step);

  return (
    <main className="screen" data-scene={scene.kind}>
      <Curtain open={scene.kind === "vote" || scene.kind === "reveal" || scene.kind === "end" || scene.kind === "honours"} />
      <div className="spot" aria-hidden />
      <div className="stage" key={step}>
        {scene.kind === "lobby" && <Lobby players={state.players} />}
        {scene.kind === "vote" && <Voting category={scene.category} players={state.players} closed={state.closed} />}
        {scene.kind === "envelope" && (
          <section className="envelope-scene">
            <h1>{scene.category.title}</h1>
            <Envelope />
            <p>{pick(JOKES.screenEnvelope, scene.index)}</p>
          </section>
        )}
        {scene.kind === "reveal" && <Reveal category={scene.category} index={scene.index} tally={state.results[scene.category.id]} />}
        {scene.kind === "end" && (
          <section className="end">
            <Gold rain />
            <Statuette />
            <div>
              <h1>Palmarès</h1>
              <Awards results={state.results} />
              <p className="aside">{JOKES.screenEnd}</p>
            </div>
          </section>
        )}
        {scene.kind === "honours" && (
          <section className="end honours-scene">
            <h1>Mentions spéciales</h1>
            {state.honours && <Honours honours={state.honours} />}
            <p className="credits">Musique : Kevin MacLeod (incompetech.com), CC BY 4.0</p>
          </section>
        )}
      </div>
      <Midnight visible={scene.kind === "lobby" || scene.kind === "end" || scene.kind === "honours"} />
      {scene.kind === "reveal" && <Applause key={`claps-${step}`} onClap={onClap} />}
      <Controls
        scene={scene}
        step={step}
        connected={connected}
        move={move}
        reset={() => send({ type: "reset" })}
      />
    </main>
  );
}

function Controls({ scene, step, connected, move, reset }: {
  scene: Scene;
  step: number;
  connected: boolean;
  move: (delta: number) => void;
  reset: () => void;
}) {
  const [confirming, setConfirming] = useState(false);
  const [silent, setSilent] = useState(false);
  useEffect(() => setSilent(readMuted()), []);
  const idle = useIdleMouse();
  const fullscreen = () =>
    document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();

  return (
    <>
    {!connected && <p className="offline" role="status">Connexion perdue. {JOKES.offline}</p>}
    <nav
      className="controls"
      data-idle={idle && !confirming}
      aria-label="Régie"
      // Rend le clavier à la cérémonie après un clic souris.
      onClick={(e) => e.detail > 0 && e.target instanceof HTMLElement && e.target.blur()}
    >
      {confirming ? (
        <>
          <span>Effacer tous les votes et les inscrits ?</span>
          <button onClick={() => { reset(); setConfirming(false); }}>Tout effacer</button>
          <button onClick={() => setConfirming(false)}>Annuler</button>
        </>
      ) : (
        <>
          <button onClick={() => setConfirming(true)}>Remettre à zéro</button>
          <button onClick={fullscreen}>Plein écran</button>
          <button onClick={() => { setMuted(!silent); setSilent(!silent); }}>{silent ? "Remettre le son" : "Couper le son"}</button>
        </>
      )}
      <span className="controls-gap" />
      <button onClick={() => move(-1)} disabled={step === 0 || !connected}>Retour</button>
      <button className="btn" onClick={() => move(1)} disabled={step === LAST_STEP || !connected}>{nextLabel(scene)}</button>
    </nav>
    </>
  );
}

/** Vrai après 3 s sans bouger la souris : les commandes quittent l'écran. */
function useIdleMouse() {
  const [idle, setIdle] = useState(false);
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const wake = () => {
      setIdle(false);
      clearTimeout(timer);
      timer = setTimeout(() => setIdle(true), 3000);
    };
    wake();
    window.addEventListener("pointermove", wake);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("pointermove", wake);
    };
  }, []);
  useEffect(() => {
    document.documentElement.classList.toggle("idle", idle);
    return () => document.documentElement.classList.remove("idle");
  }, [idle]);
  return idle;
}

function JoinCode() {
  const [svg, setSvg] = useState("");
  const [host, setHost] = useState("");
  useEffect(() => {
    setHost(window.location.host);
    QRCode.toString(window.location.origin, { type: "svg", margin: 1, color: { dark: "#1b0a0b", light: "#f3ebdd" } }).then(setSvg);
  }, []);
  return (
    <figure className="qr">
      <div role="img" aria-label="QR code pour voter" dangerouslySetInnerHTML={{ __html: svg }} />
      <figcaption>{host}</figcaption>
    </figure>
  );
}

function Lobby({ players }: { players: Player[] }) {
  return (
    <section className="lobby">
      <h1 aria-label={EVENT.title}>
        <span>{EVENT.titleParts[0]}</span>
        <Statuette />
        <span>{EVENT.titleParts[1]}</span>
      </h1>
      <div className="lobby-guests">
        <p>{players.length === 0 ? "Scannez le code pour prendre place" : "Dans la salle"}</p>
        <ul className="guests" aria-label="Invités inscrits">
          {players.map((p) => <li key={p.name} data-dim={!p.online}>{p.name}</li>)}
        </ul>
        <Quips lines={JOKES.screenLobby} />
      </div>
      <JoinCode />
    </section>
  );
}

function Voting({ category, players, closed }: { category: Category; players: Player[]; closed: boolean }) {
  useEffect(() => {
    preloadTrophy(category.statuette);
    new Image().src = "/decor/rayons.webp";
  }, [category]);
  const voted = players.filter((p) => p.voted).length;
  // Un absent qui n'a pas voté ne bloque pas le compteur.
  const present = players.filter((p) => p.voted || p.online);
  const missing = present.filter((p) => !p.voted);
  const lastOnes = !closed && voted > 0 && missing.length > 0 && missing.length <= 2;
  // À beaucoup, seulement les prénoms attendus : le bloc ne doit pas déborder.
  const crowded = present.length > 8;
  const listed = crowded ? missing.slice(0, 5) : present;
  const hidden = crowded ? missing.length - listed.length : 0;
  const count = category.nominees.length;
  const schedule = scheduleOf(category);
  return (
    <section className="voting">
      <div className="programme">
        <h1>{category.title}</h1>
        <p className="question">{category.question}</p>
        <div className="turnout">
          <JoinCode />
          <div>
            {lastOnes ? (
              <p className="last-ones" role="status">
                On n&apos;attend plus que <strong>{missing.map((p) => p.name).join(" et ")}</strong>
              </p>
            ) : (<>
            <p className="vote-count" role="status">
              {closed ? "Votes clos" : present.length > 0 && voted === present.length ? "Tout le monde a voté" : `${voted} sur ${present.length} ont voté`}
            </p>
            <ul className="guests" aria-label="Votants">
              {listed.map((p) => <li key={p.name} data-dim={!p.voted}>{p.name}</li>)}
              {hidden > 0 && <li data-dim>+ {hidden}</li>}
            </ul>
            </>)}
          </div>
        </div>
      </div>
      <ul className="nominees" style={{ "--cols": count > 5 ? 2 : 1 } as CSSProperties}>
        {category.nominees.map((n, i) => (
          <li key={n.id} style={{ "--at": `${schedule[i].at}s`, "--pace": `${schedule[i].pace}s` } as CSSProperties}>
            <strong>{n.name}</strong>
            {n.reason && <Typed text={n.reason} delay={schedule[i].at + PHRASE_AT} />}
          </li>
        ))}
      </ul>
    </section>
  );
}

function Reveal({ category, index, tally = {} }: { category: Category; index: number; tally?: Tally }) {
  const shown = useDelayed(DRUMROLL);
  const winners = winnersOf(category, tally);
  const names = namesOf(winners);
  const hasWinner = winners.length > 0;

  useEffect(() => {
    if (!shown) return drumroll(DRUMROLL);
    return hasWinner ? fanfare() : sadTrombone();
  }, [shown, hasWinner]);
  const settled = useDelayed(DRUMROLL + (hasWinner ? FANFARE : TROMBONE));
  useEffect(() => {
    if (!settled) return duck(0.03);
  }, [settled]);

  if (!shown) {
    return (
      <>
        <section className="envelope-scene opening">
          <h1>Et l&apos;Award est décerné à</h1>
          <Envelope open />
        </section>
        <div className="flash flash-in" aria-hidden />
      </>
    );
  }

  // Les votes attendent que la raison la plus longue soit écrite.
  const votesAt = REASON_AT + Math.max(0, ...winners.map((w) => w.reason?.length ?? 0)) * LETTER + 0.8;
  const total = Object.values(tally).reduce((a, b) => a + b, 0);
  const ranking = [...category.nominees].sort((a, b) => (tally[b.id] ?? 0) - (tally[a.id] ?? 0));

  return (
    <>
    <div className="flash flash-out" aria-hidden />
    {hasWinner && <><Gold burst rain /><SpeechTimer /></>}
    <section className="reveal">
      {hasWinner && <div className="rays" aria-hidden />}
      <Trophy id={category.statuette} />
      <div className="verdict" style={{ "--votes-at": `${votesAt}s` } as CSSProperties}>
        <p className="counter">{category.title}{names.length > 1 && ", ex æquo"}</p>
        {names.map((name) => (
          <div key={name} className="winner">
            <GoldName name={name} />
            {winners.map((w) => w.name === name && w.reason && <p key={w.id}><Typed text={w.reason} delay={REASON_AT} /></p>)}
          </div>
        ))}
        {winners.length === 0 && <><h1>Personne n&apos;a voté</h1><p className="aside">{JOKES.noVotes}</p></>}
        {total > 0 && (
          <ol className="ranking">
            {ranking.map((n) => {
              const votes = tally[n.id] ?? 0;
              return (
                <li key={n.id}>
                  <span>{sharesName(category) ? n.reason : n.name}</span>
                  <span className="bar"><i style={{ width: `${(votes / total) * 100}%` }} /></span>
                  <span>{votes} vote{votes > 1 ? "s" : ""}</span>
                </li>
              );
            })}
          </ol>
        )}
        {hasWinner && <p className="aside speech">{pick(JOKES.speech, index)}</p>}
      </div>
    </section>
    </>
  );
}
