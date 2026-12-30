"use client";

import QRCode from "qrcode";
import { useCallback, useEffect, useRef, useState, type CSSProperties, type FormEvent } from "react";
import { CATEGORIES, EVENT, type Category } from "@/data/ceremony";
import { JOKES, pick } from "@/data/jokes";
import type { Player } from "@/lib/protocol";
import { LAST_STEP, sceneAt, winnersOf, type Scene, type Tally } from "@/lib/steps";
import { useCeremony } from "@/lib/useCeremony";
import { chooseSpeech, duck, savedSpeech, setAmbience } from "@/lib/music";
import { drumroll, fanfare, readMuted, sadTrombone, setMuted, unlockSound } from "@/lib/sound";
import { useDelayed } from "@/lib/useDelayed";
import { useWakeLock } from "@/lib/useWakeLock";
import { Applause } from "./Applause";
import { Awards } from "./Awards";
import { Curtain } from "./Curtain";
import { Envelope } from "./Envelope";
import { GoldBurst } from "./GoldBurst";
import { GoldLeaf } from "./GoldLeaf";
import { GoldName } from "./GoldName";
import { Honours } from "./Honours";
import { Midnight } from "./Midnight";
import { Portrait } from "./Portrait";
import { Quips } from "./Quips";
import { SpeechTimer } from "./SpeechTimer";
import { Statuette } from "./Statuette";

const CODE_KEY = "oscars.host";
// À garder en phase avec les animations de .opening et du rideau dans globals.css.
const DRUMROLL = 3600;
const FANFARE = 5000;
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
  const codeRef = useRef("");
  const onClap = useRef<((name: string) => void) | null>(null);
  const [code, setCode] = useState("");
  const { state, isHost, error, connected, send, clearError } = useCeremony(() => {
    codeRef.current ||= localStorage.getItem(CODE_KEY) ?? "";
    return codeRef.current ? { type: "host", code: codeRef.current } : null;
  }, (name) => onClap.current?.(name));

  useEffect(() => {
    if (isHost) localStorage.setItem(CODE_KEY, codeRef.current);
  }, [isHost]);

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

  if (!state) return <main className="screen screen-center"><Curtain /><p>Ouverture des portes… {JOKES.loading}</p></main>;

  if (!isHost) {
    const submit = (event: FormEvent) => {
      event.preventDefault();
      clearError();
      codeRef.current = code;
      send({ type: "host", code });
    };
    return (
      <main className="screen screen-center">
        <Curtain />
        <Statuette />
        <h1>Régie</h1>
        <p className="aside">{JOKES.hostLogin}</p>
        <form className="entry" onSubmit={submit}>
          <label htmlFor="code">Code de la régie</label>
          <input id="code" type="password" value={code} onChange={(e) => setCode(e.target.value)} required autoFocus />
          {error === "bad_code" && <p className="form-error" role="alert">Ce code ne correspond pas. Bien tenté.</p>}
          <button className="btn" disabled={!connected}>Prendre la main</button>
        </form>
      </main>
    );
  }

  const scene = sceneAt(step);

  return (
    <main className="screen" data-scene={scene.kind}>
      <Curtain open={scene.kind === "vote" || scene.kind === "reveal" || scene.kind === "end" || scene.kind === "honours"} />
      <div className="spot" aria-hidden />
      <div className="stage" key={step}>
        {scene.kind === "lobby" && <Lobby players={state.players} />}
        {scene.kind === "vote" && <Voting category={scene.category} index={scene.index} players={state.players} closed={state.closed} />}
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
            <GoldLeaf />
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
  const picker = useRef<HTMLInputElement>(null);
  const [speech, setSpeech] = useState("");
  useEffect(() => {
    void savedSpeech().then((file) => setSpeech(file?.name ?? ""));
  }, []);
  const changeSpeech = (file: File | null) => {
    setSpeech(file?.name ?? "");
    void chooseSpeech(file);
  };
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
          <button title={speech} onClick={() => (speech ? changeSpeech(null) : picker.current?.click())}>
            {speech ? "Retirer ma musique" : "Musique du discours"}
          </button>
          <input
            ref={picker}
            type="file"
            accept="audio/*"
            hidden
            onChange={(e) => {
              changeSpeech(e.target.files?.[0] ?? null);
              e.target.value = "";
            }}
          />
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

function Voting({ category, index, players, closed }: { category: Category; index: number; players: Player[]; closed: boolean }) {
  const voted = players.filter((p) => p.voted).length;
  // Un absent qui n'a pas voté ne bloque pas le compteur.
  const present = players.filter((p) => p.voted || p.online);
  const missing = present.filter((p) => !p.voted);
  const lastOnes = !closed && voted > 0 && missing.length > 0 && missing.length <= 2;
  const count = category.nominees.length;
  return (
    <section className="voting">
      <div className="programme">
        <p className="counter">Catégorie {index + 1} sur {CATEGORIES.length}</p>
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
              {present.map((p) => <li key={p.name} data-dim={!p.voted}>{p.name}</li>)}
            </ul>
            </>)}
          </div>
        </div>
      </div>
      <ul className="nominees" style={{ "--cols": count > 5 ? Math.ceil(count / 2) : count, "--pace": count > 5 ? "2.2s" : "3.3s" } as CSSProperties}>
        {category.nominees.map((n, i) => (
          <li key={n.id} style={{ "--i": i } as CSSProperties}>
            <Portrait nominee={n} />
            <strong>{n.name}</strong>
            {n.reason && <span>{n.reason}</span>}
          </li>
        ))}
      </ul>
    </section>
  );
}

function Reveal({ category, index, tally = {} }: { category: Category; index: number; tally?: Tally }) {
  const shown = useDelayed(DRUMROLL);
  const winners = winnersOf(category, tally);
  const hasWinner = winners.length > 0;

  useEffect(() => {
    if (!shown) return drumroll(DRUMROLL);
    return hasWinner ? fanfare() : sadTrombone();
  }, [shown, hasWinner]);
  const settled = useDelayed(DRUMROLL + FANFARE);
  useEffect(() => {
    if (!settled) return duck(0.03);
  }, [settled]);

  if (!shown) {
    return (
      <>
        <section className="envelope-scene opening">
          <h1>Et l&apos;Oscar est décerné à</h1>
          <Envelope open />
        </section>
        <div className="flash flash-in" aria-hidden />
      </>
    );
  }

  const total = Object.values(tally).reduce((a, b) => a + b, 0);
  const ranking = [...category.nominees].sort((a, b) => (tally[b.id] ?? 0) - (tally[a.id] ?? 0));

  return (
    <>
    <div className="flash flash-out" aria-hidden />
    {hasWinner && <><GoldBurst /><GoldLeaf /><SpeechTimer /></>}
    <section className="reveal">
      {hasWinner && <div className="rays" aria-hidden />}
      <Statuette />
      <div className="verdict">
        <p className="counter">{category.title}{winners.length > 1 && ", ex æquo"}</p>
        {winners.map((w) => (
          <div key={w.id} className="winner">
            <GoldName name={w.name} />
            {w.reason && <p>{w.reason}</p>}
          </div>
        ))}
        {winners.length === 0 && <><h1>Personne n&apos;a voté</h1><p className="aside">{JOKES.noVotes}</p></>}
        {total > 0 && (
          <ol className="ranking">
            {ranking.map((n) => {
              const votes = tally[n.id] ?? 0;
              return (
                <li key={n.id}>
                  <span>{n.name}</span>
                  <span className="bar"><i style={{ width: `${(votes / total) * 100}%` }} /></span>
                  <span>{votes} vote{votes > 1 ? "s" : ""}</span>
                </li>
              );
            })}
          </ol>
        )}
        {hasWinner && <p className="aside speech">{pick(JOKES.speech, index)}</p>}
      </div>
      {winners.some((w) => w.image) && (
        <div className="winner-photos">
          {winners.filter((w) => w.image).map((w) => <Portrait key={w.id} nominee={w} />)}
        </div>
      )}
    </section>
    </>
  );
}
