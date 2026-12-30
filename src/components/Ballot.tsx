"use client";

import { useEffect, useState, type FormEvent } from "react";
import { EVENT, type Category } from "@/data/ceremony";
import { JOKES, pick } from "@/data/jokes";
import { NAME_MAX, type ErrorCode } from "@/lib/protocol";
import { presentationOf, sceneAt, winnersOf, type Tally } from "@/lib/steps";
import { useCeremony } from "@/lib/useCeremony";
import { useDelayed } from "@/lib/useDelayed";
import { Awards } from "./Awards";
import { Curtain } from "./Curtain";
import { Honours } from "./Honours";
import { MiniGame } from "./MiniGame";
import { Portrait } from "./Portrait";
import { Quips } from "./Quips";
import { Seal } from "./Seal";
import { Statuette } from "./Statuette";

const TOKEN_KEY = "oscars.token";
const NAME_KEY = "oscars.name";

// Laisse le grand écran annoncer le gagnant en premier.
const SPOILER_DELAY = 6500;

const ERRORS: Partial<Record<ErrorCode, string>> = {
  name_invalid: `Il faut un prénom de 1 à ${NAME_MAX} caractères.`,
  name_taken: "Ce prénom est déjà pris. Ajoutez une initiale, ou un titre de noblesse.",
  vote_closed: "Trop tard, les votes sont clos.",
};

function getToken() {
  let token = localStorage.getItem(TOKEN_KEY);
  if (!token) {
    // randomUUID n'existe pas en http sur le réseau local.
    token = Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, "0")).join("");
    localStorage.setItem(TOKEN_KEY, token);
  }
  return token;
}

export function Ballot() {
  const { state, stepStartedAt, you, error, connected, send, clearError } = useCeremony(() => {
    const name = localStorage.getItem(NAME_KEY);
    return name ? { type: "join", token: getToken(), name } : null;
  });
  const [name, setName] = useState("");
  const [renaming, setRenaming] = useState(false);

  // Le serveur a accepté le prénom : on le garde pour les reconnexions.
  useEffect(() => {
    if (!you) return;
    localStorage.setItem(NAME_KEY, you.name);
    setRenaming(false);
  }, [you]);

  if (!state) {
    return (
      <main className="phone phone-center">
        <Curtain />
        <Statuette />
        <p>Ouverture des portes… {JOKES.loading}</p>
      </main>
    );
  }

  const join = (event: FormEvent) => {
    event.preventDefault();
    clearError();
    send({ type: "join", token: getToken(), name });
  };

  if (!you || renaming) {
    return (
      <main className="phone phone-center">
        <Curtain />
        <Statuette />
        <h1>{EVENT.title}</h1>
        <p className="aside">{JOKES.dressCode}</p>
        <form className="entry" onSubmit={join}>
          <label htmlFor="name">Votre prénom</label>
          <input
            id="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={NAME_MAX}
            autoComplete="given-name"
            autoCapitalize="words"
            enterKeyHint="go"
            required
            aria-describedby={error ? "join-error" : undefined}
          />
          {error && <p id="join-error" className="form-error" role="alert">{ERRORS[error]}</p>}
          <button className="btn" disabled={!connected}>{renaming ? "Changer de prénom" : "Entrer dans la salle"}</button>
          {renaming && (
            <button type="button" className="link" onClick={() => { clearError(); setRenaming(false); }}>Annuler</button>
          )}
        </form>
      </main>
    );
  }

  const scene = sceneAt(state.step);

  return (
    <main className="phone">
      <Curtain open />
      <header className="phone-head">
        <span>{EVENT.title}</span>
        <button className="link" onClick={() => { setName(you.name); setRenaming(true); }}>{you.name}</button>
      </header>
      {!connected && <p className="offline" role="status">Connexion perdue. {JOKES.offline}</p>}

      {scene.kind === "lobby" && (
        <section className="phone-message">
          <Statuette />
          <h1>Bienvenue, {you.name}</h1>
          <p>Gardez cette page ouverte. Le premier vote s&apos;affichera ici.</p>
          <Quips lines={JOKES.phoneLobby} />
        </section>
      )}
      {scene.kind === "vote" && (
        <VoteForm
          key={scene.category.id}
          category={scene.category}
          index={scene.index}
          opensAt={stepStartedAt + presentationOf(scene.category)}
          chosen={you.votes[scene.category.id]}
          closed={state.closed}
          disabled={!connected || state.closed}
          onRun={(meters) => send({ type: "run", meters })}
          onVote={(nomineeId) => {
            if (send({ type: "vote", categoryId: scene.category.id, nomineeId })) navigator.vibrate?.(18);
          }}
        />
      )}
      {scene.kind === "envelope" && (
        <section className="phone-message">
          <h1>Les votes sont clos</h1>
          <p>Regardez le grand écran, l&apos;enveloppe arrive.</p>
          <p className="aside">{pick(JOKES.phoneEnvelope, scene.index)}</p>
          <YourVote category={scene.category} chosen={you.votes[scene.category.id]} />
        </section>
      )}
      {scene.kind === "reveal" && (
        <PhoneReveal
          key={scene.category.id}
          category={scene.category}
          index={scene.index}
          tally={state.results[scene.category.id]}
          chosen={you.votes[scene.category.id]}
          disabled={!connected}
          onClap={() => {
            if (send({ type: "clap" })) navigator.vibrate?.(12);
          }}
        />
      )}
      {scene.kind === "end" && (
        <section className="phone-message">
          <h1>Palmarès</h1>
          <Awards results={state.results} />
          <p className="aside">{JOKES.phoneEnd}</p>
        </section>
      )}
      {scene.kind === "honours" && (
        <section className="phone-message">
          <h1>Mentions spéciales</h1>
          {state.honours && <Honours honours={state.honours} />}
        </section>
      )}
    </main>
  );
}

function VoteForm({ category, index, opensAt, chosen, closed, disabled, onRun, onVote }: {
  category: Category;
  index: number;
  opensAt: number;
  chosen?: string;
  closed: boolean;
  disabled: boolean;
  onRun: (meters: number) => void;
  onVote: (nomineeId: string) => void;
}) {
  // Le jeu vit dans le bulletin : il disparaît avec lui dès que les votes sont clos.
  const [playing, setPlaying] = useState(false);
  // Le vote s'ouvre quand le grand écran a présenté le dernier nominé.
  const presented = useDelayed(Math.max(0, useState(() => opensAt - Date.now())[0]));
  if (!presented && !closed) {
    return (
      <section className="phone-message">
        <Statuette />
        <h1>{category.title}</h1>
        <p>Les nominés arrivent sur le grand écran.</p>
        <p className="aside">{pick(JOKES.nominees, index)}</p>
      </section>
    );
  }
  return (
    <section className="ballot">
      <h1>{category.title}</h1>
      <p>{category.question}</p>
      <div className="choices">
        {category.nominees.map((nominee) => (
          <button
            key={nominee.id}
            className="choice"
            aria-pressed={chosen === nominee.id}
            disabled={disabled}
            onClick={() => onVote(nominee.id)}
          >
            <Portrait nominee={nominee} />
            <span className="choice-text">
              <strong>{nominee.name}</strong>
              {nominee.reason && <small>{nominee.reason}</small>}
            </span>
            <span className="seal-slot" aria-hidden>{chosen === nominee.id && <Seal />}</span>
          </button>
        ))}
      </div>
      <p className="ballot-status" role="status">
        {closed
          ? "Résultat déjà annoncé, les votes sont clos."
          : chosen ? "Vote scellé. Vous pouvez encore changer d'avis." : "Touchez un nom pour y poser votre sceau."}
      </p>
      {chosen && <button className="play" onClick={() => setPlaying(true)}>{JOKES.gameButton}</button>}
      {chosen && playing && <MiniGame onRun={onRun} onClose={() => setPlaying(false)} />}
    </section>
  );
}

function YourVote({ category, chosen }: { category: Category; chosen?: string }) {
  const nominee = category.nominees.find((n) => n.id === chosen);
  return <p className="your-vote">{nominee ? `Votre vote : ${nominee.name}` : "Vous n'avez pas voté."}</p>;
}

function PhoneReveal({ category, index, tally, chosen, disabled, onClap }: {
  category: Category;
  index: number;
  tally?: Tally;
  chosen?: string;
  disabled: boolean;
  onClap: () => void;
}) {
  const [claps, setClaps] = useState(0);
  const shown = useDelayed(SPOILER_DELAY);
  if (!shown) {
    return (
      <section className="phone-message">
        <h1>Levez les yeux</h1>
        <p>Ça se passe sur le grand écran.</p>
        <p className="aside">{pick(JOKES.lookUp, index)}</p>
      </section>
    );
  }
  const winners = winnersOf(category, tally);
  const won = winners.some((w) => w.id === chosen);
  return (
    <section className="phone-message">
      <p>{category.title}</p>
      {winners.some((w) => w.image) ? winners.map((w) => <Portrait key={w.id} nominee={w} />) : <Statuette />}
      <h1>{winners.map((w) => w.name).join(" et ") || "Personne"}</h1>
      {chosen && <p>{pick(won ? JOKES.goodPick : JOKES.badPick, index)}</p>}
      <YourVote category={category} chosen={chosen} />
      {winners.length > 0 && (
        <button className="btn clap" disabled={disabled} onClick={() => { onClap(); setClaps((n) => n + 1); }}>
          <span key={claps} data-hit={claps > 0} aria-hidden>👏</span> Applaudir
        </button>
      )}
    </section>
  );
}
