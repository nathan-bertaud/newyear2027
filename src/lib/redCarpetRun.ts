/** Affichage et boucle du mini-jeu. Les règles sont dans carpetWorld.ts. Aucune dépendance à React. */

import { actAt, createWorld, LAST_ACT, metersOf, press, RUNNER, SHIELD_COST, step, type Obstacle } from "./carpetWorld";

/** Ambiance de chaque acte : tapis, halos, voile de fond. */
const MOODS = [
  { carpet: "#8c1523", glow: "244 196 120", veil: "transparent" },
  { carpet: "#7a1638", glow: "235 235 255", veil: "rgb(70 70 120 / .16)" },
  { carpet: "#4d2417", glow: "240 150 80", veil: "rgb(120 60 20 / .2)" },
  { carpet: "#5a1a6b", glow: "214 90 230", veil: "rgb(110 20 130 / .24)" },
  { carpet: "#5c0d18", glow: "160 30 46", veil: "rgb(0 0 0 / .3)" },
];
const ROMAN = ["I", "II", "III", "IV", "V"];
const BANNER = 2.4;
/** Dernier acte : la lumière baisse 2 s toutes les 6 s. */
const BLACKOUT = { every: 6, lasts: 2 };

type Spark = { x: number; y: number; vx: number; vy: number; life: number };

export type RunEvents = {
  onScore: (meters: number) => void;
  onSaved: () => void;
  onOver: (meters: number) => void;
};
export type Run = { press: () => void; release: () => void; stop: () => void };

export function startRun(canvas: HTMLCanvasElement, actNames: string[], { onScore, onSaved, onOver }: RunEvents): Run {
  const ctx = canvas.getContext("2d")!;
  const font = getComputedStyle(document.documentElement).getPropertyValue("--font-display") || "serif";
  let W = 0, H = 0, ground = 0;
  const resize = () => {
    const box = canvas.getBoundingClientRect();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    W = box.width;
    H = box.height;
    ground = H - 46;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  const world = createWorld(W);
  const observer = new ResizeObserver(() => {
    resize();
    world.width = W;
  });
  observer.observe(canvas);

  let shown = -1, act = 0, actSince = 0, dark = 0;
  let sparks: Spark[] = [];
  let last = performance.now();
  let frame = 0;

  const gold = (x: number, w: number) => {
    const g = ctx.createLinearGradient(x, 0, x + w, 0);
    g.addColorStop(0, "#9a6a28");
    g.addColorStop(0.4, "#ffe9b5");
    g.addColorStop(1, "#b57f35");
    return g;
  };
  const shape = (fill: string | CanvasGradient, points: number[][]) => {
    ctx.fillStyle = fill;
    ctx.beginPath();
    points.forEach(([px, py]) => ctx.lineTo(px, py));
    ctx.closePath();
    ctx.fill();
  };
  const disc = (fill: string | CanvasGradient, cx: number, cy: number, r: number) => {
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
  };
  const block = (fill: string | CanvasGradient, bx: number, by: number, w: number, h: number, r = 3) => {
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.roundRect(bx, by, w, h, r);
    ctx.fill();
  };

  const burst = (x: number, z: number, count: number, force: number) => {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      sparks.push({ x, y: ground - z, vx: Math.cos(angle) * force * Math.random(), vy: Math.sin(angle) * force * Math.random(), life: 0.5 });
    }
  };

  const drawGlass = (x: number, base: number) => {
    shape("#f6d77e", [[x - 7, base - 20], [x + 7, base - 20], [x + 1.5, base - 9], [x - 1.5, base - 9]]);
    block("#fff6dc", x - 8, base - 23, 16, 4, 2);
    block("#f3ebdd", x - 1, base - 10, 2, 8, 0);
    block("#f3ebdd", x - 5, base - 3, 10, 2, 1);
  };

  const drawRunner = () => {
    const { y, distance } = world;
    // Clignote le temps de l'invincibilité.
    ctx.globalAlpha = world.time < world.safeUntil && Math.sin(world.time * 28) > 0 ? 0.35 : 1;
    const { x, w } = RUNNER;
    const base = ground - y;
    const cx = x + w / 2;
    const fill = gold(x - 4, w + 8);
    const stride = y > 0 ? 0.7 : Math.sin(distance / 16);
    ctx.strokeStyle = fill;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.lineWidth = 7;
    for (const side of [1, -1]) {
      ctx.beginPath();
      ctx.moveTo(cx, base - 24);
      ctx.lineTo(cx + side * stride * 6 + 3, base - 13);
      ctx.lineTo(cx + side * stride * 12, base - 4 - Math.max(0, -side * stride) * 5);
      ctx.stroke();
    }
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(cx - 6, base - 41);
    ctx.lineTo(cx - 10 - stride * 4, base - 31);
    ctx.moveTo(cx + 6, base - 41);
    ctx.lineTo(cx + 13, base - 33);
    ctx.stroke();
    shape(fill, [[cx - 11, base - 45], [cx + 11, base - 45], [cx + 7, base - 22], [cx - 7, base - 22]]);
    // Le champagne, toujours.
    block("#1f5a3c", cx + 10, base - 44, 7, 15, 2);
    block("#f3ebdd", cx + 12, base - 50, 3, 7, 1);
    disc(fill, cx + 1, base - 53, 7);
    shape(fill, [[cx - 7, base - 57], [cx + 8, base - 58], [cx - 2, base - 80]]);
    disc("#ffe9b5", cx - 2, base - 80, 3);
    ctx.globalAlpha = 1;
    if (world.filled >= SHIELD_COST) {
      ctx.strokeStyle = `rgb(255 233 181 / ${0.6 + Math.sin(world.time * 5) * 0.25})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(cx, base - 40, 30, 48, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  };

  const drawObstacle = ({ kind, x, z, w, h }: Obstacle) => {
    const top = ground - z - h;
    if (kind === "bucket") {
      block("#1f5a3c", x + 14, top, 8, 24, 3);
      block("#e9c987", x + 14, top, 8, 8, 2);
      shape("#cfd3da", [[x, top + 16], [x + w, top + 16], [x + w - 5, ground], [x + 5, ground]]);
      shape("#f4f6f9", [[x + 5, top + 16], [x + 12, top + 16], [x + 13, ground], [x + 9, ground]]);
      block("#8f95a0", x - 2, top + 14, w + 4, 4, 2);
    } else if (kind === "popcorn") {
      for (const [dx, dy] of [[5, 7], [13, 3], [21, 4], [26, 8], [16, 9]]) disc("#fff0c4", x + dx, top + dy, 6);
      shape("#f3ebdd", [[x, top + 12], [x + w, top + 12], [x + w - 4, ground], [x + 4, ground]]);
      for (const i of [0, 2, 4]) {
        const a = w / 5, b = (w - 8) / 5;
        shape("#b3202f", [[x + i * a, top + 12], [x + (i + 1) * a, top + 12], [x + 4 + (i + 1) * b, ground], [x + 4 + i * b, ground]]);
      }
    } else if (kind === "post") {
      const fill = gold(x, w);
      block(fill, x + w / 2 - 3, top + 8, 6, h - 8, 2);
      block(fill, x, ground - 5, w, 5, 2);
      disc(fill, x + w / 2, top + 6, 6);
      ctx.strokeStyle = "#c22b3b";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(x + w / 2, top + 16);
      ctx.quadraticCurveTo(x + w / 2 + 10, top + 34, x + w / 2 + 18, top + 30);
      ctx.stroke();
    } else if (kind === "drone") {
      const spin = Math.abs(Math.sin(world.time * 40)) * 9 + 3;
      for (const rotor of [x + 9, x + w - 9]) {
        block("#a79a90", rotor - 1, top + 3, 2, 8, 0);
        block("rgb(243 235 221 / .75)", rotor - spin, top + 1, spin * 2, 2, 1);
      }
      block("#3a3236", x + 4, top + 9, w - 8, 9, 4);
      disc("#14090b", x + w / 2, top + 19, 5);
      disc(Math.sin(world.time * 12) > 0 ? "#ff5a4a" : "#7d0e19", x + 9, top + 14, 2);
    } else if (kind === "trolley") {
      block("#d8dce2", x, top + 14, w, 4, 2);
      block("#d8dce2", x + 2, ground - 14, w - 4, 4, 2);
      block("#8f95a0", x + 3, top + 14, 3, h - 24, 0);
      block("#8f95a0", x + w - 6, top + 14, 3, h - 24, 0);
      disc("#14090b", x + 10, ground - 5, 5);
      disc("#14090b", x + w - 10, ground - 5, 5);
      for (const i of [0, 1, 2]) disc(["#f3ebdd", "#d9ba7f", "#c4303e"][i], x + 13 + i * 16, top + 8, 7);
      ctx.fillStyle = "rgb(255 240 216 / .4)";
      for (const i of [0, 1, 2]) ctx.fillRect(x + w + 6 + i * 4, top + 18 + i * 9, 16, 2);
    } else if (kind === "tower") {
      ctx.strokeStyle = "#8f95a0";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x + 3, ground);
      ctx.lineTo(x + 7, top + 24);
      ctx.moveTo(x + w - 3, ground);
      ctx.lineTo(x + w - 7, top + 24);
      for (let py = top + 34; py < ground - 6; py += 18) {
        ctx.moveTo(x + 6, py);
        ctx.lineTo(x + w - 6, py + 12);
      }
      ctx.stroke();
      block("#3a3236", x, top, w, 26, 5);
      disc("#fff1cd", x + 9, top + 13, 8);
    } else if (kind === "puddle") {
      ctx.fillStyle = "#e9c25f";
      ctx.beginPath();
      ctx.ellipse(x + w / 2, ground + 3, w / 2, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      for (let i = 0; i < 7; i++) {
        const rise = (world.time * 22 + i * 9) % 16;
        disc(`rgb(255 246 220 / ${0.9 - rise / 20})`, x + 16 + i * 16, ground - rise, 2.5);
      }
    } else {
      ctx.strokeStyle = "#a79a90";
      ctx.lineWidth = 3;
      ctx.beginPath();
      for (const foot of [6, w / 2, w - 6]) {
        ctx.moveTo(x + w / 2, top + 22);
        ctx.lineTo(x + foot, ground);
      }
      ctx.stroke();
      block("#3a3236", x + 6, top + 4, w - 8, 22, 4);
      block("#5b5056", x + 14, top, 14, 6, 2);
      disc("#c9b8a8", x + 8, top + 15, 8);
      disc("#14090b", x + 8, top + 15, 5);
      if (Math.sin(world.distance / 40) > 0.75) disc("rgb(255 250 230 / .85)", x + 21, top - 2, 9);
    }
  };

  const drawHud = () => {
    const width = 74;
    drawGlass(18, 34);
    block("rgb(255 240 216 / .2)", 32, 18, width, 7, 4);
    if (world.filled > 0) block(world.filled >= SHIELD_COST ? "#fff1cd" : "#d9ba7f", 32, 18, (width * world.filled) / SHIELD_COST, 7, 4);

    const age = world.time - actSince;
    if (age > BANNER || world.over) return;
    ctx.globalAlpha = Math.min(1, age * 4, (BANNER - age) * 2);
    ctx.textAlign = "center";
    ctx.fillStyle = "#f4deb0";
    ctx.font = `17px ${font}`;
    ctx.fillText(`Acte ${ROMAN[act]}`, W / 2, 62);
    ctx.fillStyle = "#f3ebdd";
    ctx.font = `30px ${font}`;
    ctx.fillText(actNames[act], W / 2, 92);
    ctx.globalAlpha = 1;
  };

  const drawDarkness = () => {
    if (dark < 0.01) return;
    const light = ctx.createRadialGradient(RUNNER.x + 40, ground - 40, 60, RUNNER.x + 40, ground - 40, 250);
    light.addColorStop(0, "rgb(6 1 3 / 0)");
    light.addColorStop(1, `rgb(6 1 3 / ${dark * 0.88})`);
    ctx.fillStyle = light;
    ctx.fillRect(0, 0, W, H);
  };

  const draw = () => {
    const mood = MOODS[act];
    const { distance } = world;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = mood.veil;
    ctx.fillRect(0, 0, W, ground);
    // Halos lointains, plus lents que le tapis.
    for (let i = 0; i < 7; i++) {
      const span = W + 120;
      const px = ((((i * 97 - distance * 0.12) % span) + span) % span) - 60;
      disc(i % 3 ? `rgb(${mood.glow} / .13)` : "rgb(214 60 76 / .2)", px, 34 + ((i * 53) % Math.max(60, ground - 120)), 12 + (i % 4) * 8);
    }
    ctx.fillStyle = mood.carpet;
    ctx.fillRect(0, ground, W, H - ground);
    ctx.fillStyle = "#e3c07c";
    ctx.fillRect(0, ground, W, 2);
    ctx.fillRect(0, H - 9, W, 2);
    ctx.fillStyle = "rgb(255 225 190 / .16)";
    for (let px = -(distance % 74); px < W; px += 74) ctx.fillRect(px, ground + 16, 34, 3);
    for (const g of world.glasses) drawGlass(g.x, ground - g.z + 12 + Math.sin(world.time * 5 + g.x / 50) * 2);
    world.obstacles.forEach(drawObstacle);
    drawRunner();
    for (const s of sparks) disc(`rgb(255 233 181 / ${s.life * 2})`, s.x, s.y, 2.5);
    drawDarkness();
    drawHud();
  };

  const tick = (now: number) => {
    // La première image peut être datée d'avant le départ.
    const dt = Math.min(0.034, Math.max(0, (now - last) / 1000));
    last = now;
    const { collected, saved } = step(world, dt);
    for (const g of collected) burst(g.x, g.z, 5, 110);
    if (saved) {
      burst(RUNNER.x + 13, world.y + 40, 36, 380);
      onSaved();
    }
    for (const s of sparks) {
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.life -= dt;
    }
    sparks = sparks.filter((s) => s.life > 0);

    const meters = metersOf(world);
    if (meters !== shown) onScore((shown = meters));
    if (actAt(meters) !== act) {
      act = actAt(meters);
      actSince = world.time;
    }
    const lightsOut = act === LAST_ACT && (world.time - actSince) % BLACKOUT.every > BLACKOUT.every - BLACKOUT.lasts;
    dark += ((lightsOut ? 1 : 0) - dark) * Math.min(1, dt * 5);

    draw();
    if (world.over) {
      observer.disconnect();
      onOver(meters);
      return;
    }
    frame = requestAnimationFrame(tick);
  };
  frame = requestAnimationFrame(tick);

  return {
    press: () => press(world),
    release() {
      world.held = false;
    },
    stop() {
      cancelAnimationFrame(frame);
      observer.disconnect();
    },
  };
}
