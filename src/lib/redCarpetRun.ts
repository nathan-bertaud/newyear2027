/** Moteur du mini-jeu : la statuette court sur le tapis rouge. Aucune dépendance à React. */

type Kind = "bucket" | "popcorn" | "post" | "camera";
type Obstacle = { kind: Kind; x: number; w: number; h: number };

const SIZES: Record<Kind, [number, number]> = {
  bucket: [34, 44],
  popcorn: [30, 38],
  post: [18, 56],
  camera: [42, 50],
};
const KINDS = Object.keys(SIZES) as Kind[];

const GRAVITY = 2700;
const HELD_GRAVITY = 1700;
const JUMP = 830;
const START_SPEED = 330;
const MAX_SPEED = 780;
const ACCELERATION = 13;
/** Distance à partir de laquelle deux obstacles peuvent se suivre collés. */
const DOUBLES_FROM = 120;
const RUNNER = { x: 44, w: 26, h: 66 };
const METERS_PER_PX = 0.02;

export type Run = { press: () => void; release: () => void; stop: () => void };

export function startRun(canvas: HTMLCanvasElement, onScore: (m: number) => void, onOver: (m: number) => void): Run {
  const ctx = canvas.getContext("2d")!;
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
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);

  let y = 0, vy = 0, held = false, speed = START_SPEED, distance = 0, nextGap = 420, shown = -1;
  let obstacles: Obstacle[] = [];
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

  const drawRunner = () => {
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
  };

  const drawObstacle = ({ kind, x, w, h }: Obstacle) => {
    const top = ground - h;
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
      if (Math.sin(distance / 40) > 0.75) disc("rgb(255 250 230 / .85)", x + 21, top - 2, 9);
    }
  };

  const draw = () => {
    ctx.clearRect(0, 0, W, H);
    // Halos lointains, plus lents que le tapis.
    for (let i = 0; i < 7; i++) {
      const span = W + 120;
      const px = ((((i * 97 - distance * 0.12) % span) + span) % span) - 60;
      disc(i % 3 ? "rgb(244 196 120 / .13)" : "rgb(214 60 76 / .2)", px, 34 + ((i * 53) % Math.max(60, ground - 120)), 12 + (i % 4) * 8);
    }
    ctx.fillStyle = "#8c1523";
    ctx.fillRect(0, ground, W, H - ground);
    ctx.fillStyle = "#e3c07c";
    ctx.fillRect(0, ground, W, 2);
    ctx.fillRect(0, H - 9, W, 2);
    ctx.fillStyle = "rgb(255 225 190 / .16)";
    for (let px = -(distance % 74); px < W; px += 74) ctx.fillRect(px, ground + 16, 34, 3);
    obstacles.forEach(drawObstacle);
    drawRunner();
  };

  const hits = (o: Obstacle) =>
    RUNNER.x + RUNNER.w - 5 > o.x + 4 && RUNNER.x + 5 < o.x + o.w - 4 && y < o.h - 7;

  const tick = (now: number) => {
    const dt = Math.min(0.034, (now - last) / 1000);
    last = now;
    speed = Math.min(MAX_SPEED, speed + ACCELERATION * dt);
    distance += speed * dt;

    if (y > 0 || vy > 0) {
      vy -= (held && vy > 0 ? HELD_GRAVITY : GRAVITY) * dt;
      y = Math.max(0, y + vy * dt);
      if (y === 0) vy = 0;
    }

    obstacles.forEach((o) => (o.x -= speed * dt));
    obstacles = obstacles.filter((o) => o.x + o.w > -20);
    nextGap -= speed * dt;
    if (nextGap <= 0) {
      const kind = KINDS[Math.floor(Math.random() * KINDS.length)];
      const [w, h] = SIZES[kind];
      obstacles.push({ kind, x: W + 20, w, h });
      if (distance * METERS_PER_PX > DOUBLES_FROM && Math.random() < 0.3) {
        obstacles.push({ kind: "popcorn", x: W + 24 + w, w: SIZES.popcorn[0], h: SIZES.popcorn[1] });
        nextGap += w;
      }
      // Toujours de quoi retomber et repartir.
      nextGap += speed * (0.78 + Math.random() * 0.7) + 40;
    }

    const meters = Math.floor(distance * METERS_PER_PX);
    if (meters !== shown) onScore((shown = meters));
    draw();
    if (obstacles.some(hits)) {
      observer.disconnect();
      onOver(meters);
      return;
    }
    frame = requestAnimationFrame(tick);
  };
  frame = requestAnimationFrame(tick);

  return {
    press() {
      held = true;
      if (y === 0) vy = JUMP;
    },
    release() {
      held = false;
    },
    stop() {
      cancelAnimationFrame(frame);
      observer.disconnect();
    },
  };
}
