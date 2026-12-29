"use client";

import QRCode from "qrcode";
import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { CATEGORIES, EVENT, type Category } from "@/data/ceremony";
import type { Player } from "@/lib/protocol";
import { LAST_STEP, sceneAt, winnersOf, type Scene, type Tally } from "@/lib/steps";
import { useCeremony } from "@/lib/useCeremony";
import { useDelayed } from "@/lib/useDelayed";
import { Awards } from "./Awards";
import { Confetti } from "./Confetti";
import { Portrait } from "./Portrait";
import { Statuette } from "./Statuette";

const CODE_KEY = "oscars.host";
const DRUMROLL = 3000;
// Absorbe les doubles appuis de la télécommande.
const STEP_COOLDOWN = 700;

function nextLabel(scene: Scene) {
  switch (scene.kind) {
    case "lobby": return "Lancer la cérémonie";
    case "vote": return "Clore les votes";
    case "envelope": return "Ouvrir l'enveloppe";
    case "reveal": return scene.index === CATEGORIES.length - 1 ? "Voir le palmarès" : "Catégorie suivante";
    case "end": return "Terminé";
  }
}

export function BigScreen() {
  const codeRef = useRef("");
  const [code, setCode] = useState("");
  const { state, isHost, error, connected, send, clearError } = useCeremony(() => {
    codeRef.current ||= localStorage.getItem(CODE_KEY) ?? "";
    return codeRef.current ? { type: "host", code: codeRef.current } : null;
  });

  useEffect(() => {
    if (isHost) localStorage.setItem(CODE_KEY, codeRef.current);
  }, [isHost]);

  const step = state?.step ?? 0;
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

  if (!state) return <main className="screen screen-center"><p>Ouverture des portes…</p></main>;

  if (!isHost) {
    const submit = (event: FormEvent) => {
      event.preventDefault();
      clearError();
      codeRef.current = code;
      send({ type: "host", code });
    };
    return (
      <main className="screen screen-center">
        <form className="paper join" onSubmit={submit}>
          <h1>Régie</h1>
          <label htmlFor="code">Code de la régie</label>
          <input id="code" type="password" value={code} onChange={(e) => setCode(e.target.value)} required autoFocus />
          {error === "bad_code" && <p className="form-error" role="alert">Ce code ne correspond pas.</p>}
          <button className="btn" disabled={!connected}>Prendre la main</button>
        </form>
      </main>
    );
  }

  const scene = sceneAt(step);

  return (
    <main className="screen">
      <div className="stage" key={step}>
        {scene.kind === "lobby" && <Lobby players={state.players} />}
        {scene.kind === "vote" && <Voting category={scene.category} index={scene.index} players={state.players} />}
        {scene.kind === "envelope" && (
          <section className="envelope-scene">
            <h1>{scene.category.title}</h1>
            <Envelope />
            <p>L&apos;enveloppe, s&apos;il vous plaît.</p>
          </section>
        )}
        {scene.kind === "reveal" && <Reveal category={scene.category} tally={state.results[scene.category.id]} />}
        {scene.kind === "end" && (
          <section className="end">
            <Confetti />
            <Statuette />
            <div>
              <h1>Palmarès</h1>
              <Awards results={state.results} />
            </div>
          </section>
        )}
      </div>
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
  const fullscreen = () =>
    document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();

  return (
    <nav className="controls" aria-label="Régie">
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
        </>
      )}
      <span className="controls-status" role="status">{connected ? "" : "Connexion perdue, on réessaie…"}</span>
      <button onClick={() => move(-1)} disabled={step === 0 || !connected}>Retour</button>
      <button className="btn" onClick={() => move(1)} disabled={step === LAST_STEP || !connected}>{nextLabel(scene)}</button>
    </nav>
  );
}

function JoinCode() {
  const [svg, setSvg] = useState("");
  const [host, setHost] = useState("");
  useEffect(() => {
    setHost(window.location.host);
    QRCode.toString(window.location.origin, { type: "svg", margin: 1, color: { dark: "#24100f", light: "#f6ead0" } }).then(setSvg);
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
      <Statuette />
      <div className="lobby-title">
        <h1>{EVENT.title}</h1>
        <p>{EVENT.subtitle}</p>
        <ul className="guests" aria-label="Invités inscrits">
          {players.map((p) => <li key={p.name} data-online={p.online}>{p.name}</li>)}
        </ul>
        {players.length === 0 && <p className="hint">Scannez le code pour prendre place.</p>}
      </div>
      <JoinCode />
    </section>
  );
}

function Voting({ category, index, players }: { category: Category; index: number; players: Player[] }) {
  const voted = players.filter((p) => p.voted).length;
  // Un absent qui n'a pas voté ne bloque pas le compteur.
  const expected = players.filter((p) => p.voted || p.online).length;
  return (
    <section className="voting">
      <header>
        <div>
          <p className="counter">Catégorie {index + 1} sur {CATEGORIES.length}</p>
          <h1>{category.title}</h1>
          <p className="question">{category.question}</p>
        </div>
        <JoinCode />
      </header>
      <ul className="nominees">
        {category.nominees.map((n) => (
          <li key={n.id} className="paper">
            <Portrait nominee={n} />
            <strong>{n.name}</strong>
            {n.reason && <span>{n.reason}</span>}
          </li>
        ))}
      </ul>
      <footer>
        <p className="vote-count" role="status">
          {expected > 0 && voted === expected ? "Tout le monde a voté" : `${voted} sur ${expected} ont voté`}
        </p>
        <ul className="guests" aria-label="Votants">
          {players.filter((p) => p.voted || p.online).map((p) => <li key={p.name} data-voted={p.voted}>{p.name}</li>)}
        </ul>
      </footer>
    </section>
  );
}

function Envelope({ open = false }: { open?: boolean }) {
  return (
    <div className="envelope" data-open={open} aria-hidden>
      <span className="envelope-flap" />
      <span className="envelope-seal">★</span>
    </div>
  );
}

function Reveal({ category, tally = {} }: { category: Category; tally?: Tally }) {
  const shown = useDelayed(DRUMROLL);
  if (!shown) {
    return (
      <section className="envelope-scene">
        <h1>Et l&apos;Oscar est décerné à…</h1>
        <Envelope open />
        <p>{category.title}</p>
      </section>
    );
  }

  const winners = winnersOf(category, tally);
  const total = Object.values(tally).reduce((a, b) => a + b, 0);
  const ranking = [...category.nominees].sort((a, b) => (tally[b.id] ?? 0) - (tally[a.id] ?? 0));

  return (
    <section className="reveal">
      {winners.length > 0 && <Confetti />}
      <p className="counter">{category.title}{winners.length > 1 && ", ex æquo"}</p>
      <div className="winners">
        {winners.map((w) => (
          <div key={w.id} className="winner">
            <Portrait nominee={w} />
            <h1>{w.name}</h1>
            {w.reason && <p>{w.reason}</p>}
          </div>
        ))}
        {winners.length === 0 && <h1>Personne n&apos;a voté</h1>}
      </div>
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
    </section>
  );
}
