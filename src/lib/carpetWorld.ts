/** Règles du mini-jeu, sans dessin ni navigateur. Distances en pixels, `z` = hauteur au-dessus du sol. */

export type Kind = "bucket" | "popcorn" | "post" | "camera" | "drone" | "trolley" | "tower" | "puddle";
export type Obstacle = { kind: Kind; x: number; z: number; w: number; h: number; drift: number };
export type Glass = { x: number; z: number };

type Spec = { w: number; h: number; z?: number; drift?: number };
const SPECS: Record<Kind, Spec> = {
  bucket: { w: 34, h: 44 },
  popcorn: { w: 30, h: 38 },
  post: { w: 18, h: 56 },
  camera: { w: 42, h: 50 },
  // Passe au-dessus d'une tête qui court : il ne faut pas sauter.
  drone: { w: 46, h: 24, z: 86, drift: 60 },
  trolley: { w: 58, h: 46, drift: 110 },
  tower: { w: 28, h: 104 },
  puddle: { w: 130, h: 14 },
};

/** Chaque acte ajoute ses obstacles à ceux des précédents. */
export const ACTS: { from: number; adds: Kind[] }[] = [
  { from: 0, adds: ["bucket", "popcorn", "post", "camera"] },
  { from: 100, adds: ["drone", "drone"] },
  { from: 250, adds: ["trolley", "tower"] },
  { from: 450, adds: ["puddle", "trolley"] },
  { from: 700, adds: ["drone", "tower", "trolley", "puddle"] },
];
export const LAST_ACT = ACTS.length - 1;
export const actAt = (meters: number) => Math.max(0, ACTS.findLastIndex((act) => meters >= act.from));

export const RUNNER = { x: 44, w: 26, h: 66 };
/** Coupes à ramasser pour encaisser une chute. */
export const SHIELD_COST = 20;

const GRAVITY = 2700;
const HELD_GRAVITY = 1700;
const JUMP = 830;
const AIR_JUMP = 660;
const CEILING = 205;
const JUMP_BUFFER = 0.12;
const START_SPEED = 340;
const CRUISE_SPEED = 820;
const TOP_SPEED = 1000;
const METERS_PER_PX = 0.02;
const INVINCIBLE = 1;

export type World = {
  width: number;
  y: number;
  vy: number;
  held: boolean;
  airJump: boolean;
  buffer: number;
  speed: number;
  distance: number;
  time: number;
  nextGap: number;
  obstacles: Obstacle[];
  glasses: Glass[];
  /** Coupes ramassées, plafonnées : à SHIELD_COST, la prochaine chute est pardonnée. */
  filled: number;
  safeUntil: number;
  over: boolean;
};

export const createWorld = (width: number): World => ({
  width, y: 0, vy: 0, held: false, airJump: true, buffer: 0, speed: START_SPEED, distance: 0, time: 0,
  nextGap: 420, obstacles: [], glasses: [], filled: 0, safeUntil: 0, over: false,
});

export const metersOf = (world: World) => Math.floor(world.distance * METERS_PER_PX);

export function press(world: World) {
  world.held = true;
  if (world.y === 0) world.vy = JUMP;
  else if (world.airJump) {
    world.airJump = false;
    world.vy = AIR_JUMP;
  } else world.buffer = JUMP_BUFFER;
}

const between = (min: number, max: number) => min + Math.random() * (max - min);

function add(world: World, kind: Kind, x: number) {
  const { w, h, z = 0, drift = 0 } = SPECS[kind];
  world.obstacles.push({ kind, x, z, w, h, drift });
  return w;
}

function spawn(world: World) {
  const act = actAt(metersOf(world));
  const kinds = ACTS.slice(0, act + 1).flatMap((a) => a.adds);
  const kind = kinds[Math.floor(Math.random() * kinds.length)];
  // Un chariot rattrape l'obstacle précédent : il part de plus loin.
  const x = world.width + 20 + (kind === "trolley" ? 80 : 0);
  let width = add(world, kind, x) + x - world.width - 20;

  if (act >= 1 && ["bucket", "popcorn", "camera"].includes(kind) && Math.random() < 0.25 + act * 0.12) {
    width += 4 + add(world, "popcorn", x + width + 4);
    if (act >= 2 && Math.random() < 0.2 + act * 0.1) width += 4 + add(world, "bucket", x + width + 4);
  }

  // Les actes avancés resserrent les obstacles, mais laissent toujours le temps de retomber.
  const breath = between(0.78 - act * 0.035, 1.45 - act * 0.16) + (kind === "drone" ? 0.12 : 0);
  const gap = width + world.speed * breath + 40;
  world.nextGap += gap;

  if (Math.random() < 0.55) {
    const center = x + width / 2;
    const low = kind === "drone";
    for (const i of [-1, 0, 1]) world.glasses.push({ x: center + i * 44, z: low ? 24 : i ? 100 : 124 });
  } else if (Math.random() < 0.4) {
    for (const i of [0, 1]) world.glasses.push({ x: x + width + (gap - width) / 2 + i * 34, z: 24 });
  }
}

const overlapsX = (x: number, w: number) => RUNNER.x + RUNNER.w - 5 > x + 4 && RUNNER.x + 5 < x + w - 4;

const hits = (world: World, o: Obstacle) =>
  overlapsX(o.x, o.w) && world.y < o.z + o.h - 7 && world.y + RUNNER.h - 6 > o.z;

/** Avance d'un pas. Renvoie ce qui vient d'arriver, pour les effets. */
export function step(world: World, dt: number, spawning = true) {
  const event = { collected: [] as Glass[], saved: false };
  world.time += dt;
  if (world.speed < TOP_SPEED) world.speed += (world.speed < CRUISE_SPEED ? 15 : 4) * dt;
  world.distance += world.speed * dt;
  world.buffer = Math.max(0, world.buffer - dt);

  if (world.y > 0 || world.vy > 0) {
    world.vy -= (world.held && world.vy > 0 ? HELD_GRAVITY : GRAVITY) * dt;
    world.y = Math.max(0, world.y + world.vy * dt);
    if (world.y > CEILING) world.vy = Math.min(world.vy, 0);
    if (world.y === 0) {
      world.airJump = true;
      world.vy = world.buffer > 0 ? JUMP : 0;
      world.buffer = 0;
    }
  }

  for (const o of world.obstacles) o.x -= (world.speed + o.drift) * dt;
  for (const g of world.glasses) g.x -= world.speed * dt;
  world.obstacles = world.obstacles.filter((o) => o.x + o.w > -20);
  if (spawning) {
    world.nextGap -= world.speed * dt;
    if (world.nextGap <= 0) spawn(world);
  }

  world.glasses = world.glasses.filter((g) => {
    const taken = Math.abs(g.x - RUNNER.x - RUNNER.w / 2) < 26 && g.z > world.y - 14 && g.z < world.y + RUNNER.h + 14;
    if (taken) event.collected.push(g);
    return !taken && g.x > -20;
  });
  world.filled = Math.min(SHIELD_COST, world.filled + event.collected.length);

  if (world.time >= world.safeUntil && world.obstacles.some((o) => hits(world, o))) {
    if (world.filled >= SHIELD_COST) {
      world.filled = 0;
      world.safeUntil = world.time + INVINCIBLE;
      event.saved = true;
    } else world.over = true;
  }
  return event;
}
