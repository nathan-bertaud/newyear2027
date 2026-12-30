"use client";

import { useState } from "react";
import { JOKES } from "@/data/jokes";
import type { useHost } from "@/lib/useHost";
import { Curtain } from "./Curtain";
import { Statuette } from "./Statuette";

/** Demande le code tant que le serveur ne l'a pas accepté. */
export function HostLogin({ state, error, connected, login }: Pick<ReturnType<typeof useHost>, "state" | "error" | "connected" | "login">) {
  const [code, setCode] = useState("");
  if (!state) return <main className="screen screen-center"><Curtain /><p>Ouverture des portes… {JOKES.loading}</p></main>;
  return (
    <main className="screen screen-center">
      <Curtain />
      <Statuette />
      <h1>Régie</h1>
      <p className="aside">{JOKES.hostLogin}</p>
      <form className="entry" onSubmit={(event) => { event.preventDefault(); login(code); }}>
        <label htmlFor="code">Code de la régie</label>
        <input id="code" type="password" value={code} onChange={(e) => setCode(e.target.value)} required autoFocus />
        {error === "bad_code" && <p className="form-error" role="alert">Ce code ne correspond pas. Bien tenté.</p>}
        <button className="btn" disabled={!connected}>Prendre la main</button>
      </form>
    </main>
  );
}
