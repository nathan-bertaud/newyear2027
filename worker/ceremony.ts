import { DurableObject } from "cloudflare:workers";
import { CATEGORIES } from "../src/data/ceremony";
import { NAME_MAX, type ClientMessage, type Honours, type Leader, type PublicState, type ServerMessage } from "../src/lib/protocol";
import { LAST_STEP, revealedCategories, sceneAt, winnersOf, type Tally } from "../src/lib/steps";

export interface Env {
  CEREMONY: DurableObjectNamespace<Ceremony>;
  HOST_CODE?: string;
}

/** Écart minimal entre deux applaudissements d'un même téléphone. */
const CLAP_EVERY = 120;
const MAX_METERS = 99_999;

type Session = { token?: string; host?: boolean };

export class Ceremony extends DurableObject<Env> {
  private sql: SqlStorage;
  private lastClap = new Map<string, number>();

  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env);
    this.sql = ctx.storage.sql;
    this.sql.exec(`
      CREATE TABLE IF NOT EXISTS players (token TEXT PRIMARY KEY, name TEXT NOT NULL, name_key TEXT NOT NULL UNIQUE);
      CREATE TABLE IF NOT EXISTS votes (
        category_id TEXT NOT NULL, token TEXT NOT NULL, nominee_id TEXT NOT NULL,
        PRIMARY KEY (category_id, token)
      );
      CREATE TABLE IF NOT EXISTS progress (id INTEGER PRIMARY KEY CHECK (id = 1), step INTEGER NOT NULL);
      INSERT OR IGNORE INTO progress VALUES (1, 0);
      CREATE TABLE IF NOT EXISTS step_clock (id INTEGER PRIMARY KEY CHECK (id = 1), at INTEGER NOT NULL);
      INSERT OR IGNORE INTO step_clock VALUES (1, 0);
      CREATE TABLE IF NOT EXISTS revealed (category_id TEXT PRIMARY KEY);
      CREATE TABLE IF NOT EXISTS stats (
        token TEXT PRIMARY KEY, changes INTEGER NOT NULL DEFAULT 0,
        claps INTEGER NOT NULL DEFAULT 0, meters INTEGER NOT NULL DEFAULT 0
      );
    `);
    this.markRevealed(this.step());
    // Répond aux pings sans réveiller l'objet.
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair("ping", "pong"));
  }

  async fetch(request: Request): Promise<Response> {
    if (request.headers.get("Upgrade")?.toLowerCase() !== "websocket") {
      return new Response("WebSocket attendu", { status: 426 });
    }
    const { 0: client, 1: server } = new WebSocketPair();
    this.ctx.acceptWebSocket(server);
    server.serializeAttachment({} satisfies Session);
    this.send(server, { type: "state", state: this.state() });
    return new Response(null, { status: 101, webSocket: client });
  }

  async webSocketMessage(ws: WebSocket, raw: string | ArrayBuffer) {
    if (typeof raw !== "string" || raw.length > 1000) return;
    let msg: ClientMessage | null;
    try {
      msg = JSON.parse(raw);
    } catch {
      return;
    }
    const session = ws.deserializeAttachment() as Session;

    switch (msg?.type) {
      case "join":
        return this.join(ws, session, msg.token, msg.name);
      case "host":
        if (!this.env.HOST_CODE || msg.code !== this.env.HOST_CODE) {
          return this.send(ws, { type: "error", code: "bad_code" });
        }
        ws.serializeAttachment({ ...session, host: true });
        return this.send(ws, { type: "host_ok" });
      case "vote":
        return this.vote(ws, session, msg.categoryId, msg.nomineeId);
      case "clap":
        return this.clap(session);
      case "run":
        return this.run(session, msg.meters);
      case "goto":
        // `from` évite de sauter une étape sur un double clic.
        if (!session.host || msg.from !== this.step() || !Number.isInteger(msg.to)) return;
        this.setStep(Math.min(LAST_STEP, Math.max(0, msg.to)));
        return this.broadcastState();
      case "reset":
        if (!session.host) return;
        this.sql.exec("DELETE FROM votes");
        this.sql.exec("DELETE FROM players");
        this.sql.exec("DELETE FROM revealed");
        this.sql.exec("DELETE FROM stats");
        this.setStep(0);
        this.broadcast({ type: "reset" });
        return this.broadcastState();
    }
  }

  async webSocketClose(ws: WebSocket) {
    this.broadcastState(ws);
  }

  async webSocketError(ws: WebSocket) {
    this.broadcastState(ws);
  }

  private join(ws: WebSocket, session: Session, token: unknown, rawName: unknown) {
    if (typeof token !== "string" || token.length < 16 || token.length > 64 || typeof rawName !== "string") return;
    const name = rawName.normalize("NFC").replace(/\s+/g, " ").trim();
    if (!name || name.length > NAME_MAX) return this.send(ws, { type: "error", code: "name_invalid" });

    const key = name.toLocaleLowerCase("fr");
    const taken = this.sql.exec("SELECT 1 FROM players WHERE name_key = ? AND token <> ?", key, token).toArray();
    if (taken.length) return this.send(ws, { type: "error", code: "name_taken" });

    this.sql.exec(
      `INSERT INTO players (token, name, name_key) VALUES (?, ?, ?)
       ON CONFLICT (token) DO UPDATE SET name = excluded.name, name_key = excluded.name_key`,
      token, name, key,
    );
    ws.serializeAttachment({ ...session, token });
    this.sendYou(token);
    this.broadcastState();
  }

  private vote(ws: WebSocket, session: Session, categoryId: string, nomineeId: string) {
    const { token } = session;
    if (!token || !this.sql.exec("SELECT 1 FROM players WHERE token = ?", token).toArray().length) return;

    const scene = sceneAt(this.step());
    if (scene.kind !== "vote" || scene.category.id !== categoryId || this.isRevealed(categoryId)) {
      return this.send(ws, { type: "error", code: "vote_closed" });
    }
    if (!scene.category.nominees.some((n) => n.id === nomineeId)) return;

    const [previous] = this.sql
      .exec<{ id: string }>("SELECT nominee_id AS id FROM votes WHERE category_id = ? AND token = ?", categoryId, token)
      .toArray();
    if (previous && previous.id !== nomineeId) {
      this.sql.exec("INSERT INTO stats (token, changes) VALUES (?, 1) ON CONFLICT (token) DO UPDATE SET changes = changes + 1", token);
    }
    this.sql.exec("INSERT OR REPLACE INTO votes (category_id, token, nominee_id) VALUES (?, ?, ?)", categoryId, token, nomineeId);
    this.sendYou(token);
    this.broadcastState();
  }

  /** Transmis aux seuls grands écrans. */
  private clap({ token }: Session) {
    if (!token || sceneAt(this.step()).kind !== "reveal") return;
    const now = Date.now();
    if (now - (this.lastClap.get(token) ?? 0) < CLAP_EVERY) return;
    const [player] = this.sql.exec<{ name: string }>("SELECT name FROM players WHERE token = ?", token).toArray();
    if (!player) return;
    this.lastClap.set(token, now);
    this.sql.exec("INSERT INTO stats (token, claps) VALUES (?, 1) ON CONFLICT (token) DO UPDATE SET claps = claps + 1", token);
    for (const ws of this.ctx.getWebSockets()) {
      if ((ws.deserializeAttachment() as Session | null)?.host) this.send(ws, { type: "clap", name: player.name });
    }
  }

  /** Garde le meilleur score de chacun. */
  private run({ token }: Session, meters: unknown) {
    if (!token || !Number.isInteger(meters) || (meters as number) <= 0 || (meters as number) > MAX_METERS) return;
    if (!this.sql.exec("SELECT 1 FROM players WHERE token = ?", token).toArray().length) return;
    this.sql.exec(
      "INSERT INTO stats (token, meters) VALUES (?, ?) ON CONFLICT (token) DO UPDATE SET meters = MAX(meters, excluded.meters)",
      token, meters as number,
    );
  }

  private honours(results: Record<string, Tally>): Honours {
    const stats = this.sql
      .exec<{ name: string; changes: number; claps: number; meters: number }>(
        "SELECT p.name, s.changes, s.claps, s.meters FROM stats s JOIN players p ON p.token = s.token ORDER BY p.rowid",
      )
      .toArray();
    const picks = new Map<string, number>();
    const votes = this.sql
      .exec<{ name: string; c: string; n: string }>(
        "SELECT p.name, v.category_id AS c, v.nominee_id AS n FROM votes v JOIN players p ON p.token = v.token ORDER BY p.rowid",
      )
      .toArray();
    for (const category of CATEGORIES) {
      const winners = new Set(winnersOf(category, results[category.id]).map((w) => w.id));
      for (const v of votes) {
        if (v.c === category.id && winners.has(v.n)) picks.set(v.name, (picks.get(v.name) ?? 0) + 1);
      }
    }
    return {
      runners: stats
        .filter((s) => s.meters > 0)
        .sort((a, b) => b.meters - a.meters)
        .slice(0, 3)
        .map(({ name, meters }) => ({ name, meters })),
      picks: leaderOf([...picks]),
      changes: leaderOf(stats.map((s) => [s.name, s.changes])),
      claps: leaderOf(stats.map((s) => [s.name, s.claps])),
    };
  }

  private markRevealed(step: number) {
    for (const { id } of revealedCategories(step)) this.sql.exec("INSERT OR IGNORE INTO revealed VALUES (?)", id);
  }

  private isRevealed(categoryId: string) {
    return this.sql.exec("SELECT 1 FROM revealed WHERE category_id = ?", categoryId).toArray().length > 0;
  }

  private step() {
    return Math.min(LAST_STEP, this.sql.exec<{ step: number }>("SELECT step FROM progress").one().step);
  }

  private setStep(step: number) {
    this.sql.exec("UPDATE progress SET step = ?", step);
    this.sql.exec("UPDATE step_clock SET at = ?", Date.now());
    this.markRevealed(step);
  }

  private state(leaving?: WebSocket): PublicState {
    const step = this.step();
    const scene = sceneAt(step);
    const categoryId = "category" in scene ? scene.category.id : "";

    const online = new Set<string>();
    for (const ws of this.ctx.getWebSockets()) {
      const token = ws === leaving ? undefined : (ws.deserializeAttachment() as Session | null)?.token;
      if (token) online.add(token);
    }

    const players = this.sql
      .exec<{ token: string; name: string; voted: number }>(
        `SELECT p.token, p.name, v.token IS NOT NULL AS voted FROM players p
         LEFT JOIN votes v ON v.token = p.token AND v.category_id = ? ORDER BY p.rowid`,
        categoryId,
      )
      .toArray()
      .map((p) => ({ name: p.name, online: online.has(p.token), voted: p.voted === 1 }));

    const results: Record<string, Tally> = {};
    for (const category of revealedCategories(step)) {
      results[category.id] = Object.fromEntries(
        this.sql
          .exec<{ id: string; n: number }>(
            "SELECT nominee_id AS id, COUNT(*) AS n FROM votes WHERE category_id = ? GROUP BY nominee_id",
            category.id,
          )
          .toArray()
          .map((r) => [r.id, r.n]),
      );
    }
    const honours = scene.kind === "honours" ? this.honours(results) : undefined;
    const elapsed = Date.now() - this.sql.exec<{ at: number }>("SELECT at FROM step_clock").one().at;
    return { step, elapsed, closed: this.isRevealed(categoryId), players, results, honours };
  }

  /** Envoie son propre bulletin à un joueur, sur tous ses onglets. */
  private sendYou(token: string) {
    const { name } = this.sql.exec<{ name: string }>("SELECT name FROM players WHERE token = ?", token).one();
    const known = new Set(CATEGORIES.map((c) => c.id));
    const votes = Object.fromEntries(
      this.sql
        .exec<{ c: string; n: string }>("SELECT category_id AS c, nominee_id AS n FROM votes WHERE token = ?", token)
        .toArray()
        .filter((v) => known.has(v.c))
        .map((v) => [v.c, v.n]),
    );
    for (const ws of this.ctx.getWebSockets()) {
      if ((ws.deserializeAttachment() as Session | null)?.token === token) this.send(ws, { type: "you", name, votes });
    }
  }

  private broadcastState(leaving?: WebSocket) {
    this.broadcast({ type: "state", state: this.state(leaving) });
  }

  private broadcast(msg: ServerMessage) {
    for (const ws of this.ctx.getWebSockets()) this.send(ws, msg);
  }

  private send(ws: WebSocket, msg: ServerMessage) {
    try {
      ws.send(JSON.stringify(msg));
    } catch {
      // Socket en cours de fermeture.
    }
  }
}

function leaderOf(entries: [name: string, value: number][]): Leader | null {
  const value = Math.max(0, ...entries.map(([, v]) => v));
  return value === 0 ? null : { value, names: entries.filter(([, v]) => v === value).map(([name]) => name) };
}

/** Une seule cérémonie, donc un seul objet. */
export function connectToCeremony(request: Request, env: Env) {
  return env.CEREMONY.get(env.CEREMONY.idFromName("main")).fetch(request);
}
