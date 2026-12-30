"use client";

import { useEffect, useRef } from "react";

const COLORS = ["#fff1cd", "#f4deb0", "#d9ba7f", "#b98f4e", "#c4303e"];
const CANNONS_AT = 0.7;

type Shard = { x: number; y: number; vx: number; vy: number; size: number; spin: number; angle: number; color: string; delay: number; life: number };

const between = (min: number, max: number) => min + Math.random() * (max - min);

function shards(w: number, h: number): Shard[] {
  const shard = (x: number, y: number, angle: number, speed: number, delay: number): Shard => ({
    x, y, delay,
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed,
    size: between(0.004, 0.011) * h,
    spin: between(-9, 9),
    angle: between(0, 6),
    color: COLORS[Math.floor(Math.random() * COLORS.length)],
    life: between(2.2, 4.2),
  });
  return [
    ...Array.from({ length: 200 }, () => shard(w / 2, h * 0.48, between(0, Math.PI * 2), between(0.3, 2.6) * h, 0)),
    ...Array.from({ length: 70 }, () => shard(0, h, between(-1.35, -0.7), between(1.4, 3.2) * h, CANNONS_AT)),
    ...Array.from({ length: 70 }, () => shard(w, h, Math.PI + between(0.7, 1.35), between(1.4, 3.2) * h, CANNONS_AT)),
  ];
}

/** Explosion de feuille d'or au centre, puis deux canons depuis les coins. */
export function GoldBurst() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const g = canvas?.getContext("2d");
    if (!canvas || !g || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const w = (canvas.width = window.innerWidth);
    const h = (canvas.height = window.innerHeight);
    const all = shards(w, h);
    let time = 0;
    let last = performance.now();
    let frame = 0;

    const draw = (now: number) => {
      const dt = Math.min(0.04, (now - last) / 1000);
      last = now;
      time += dt;
      g.clearRect(0, 0, w, h);
      let alive = false;
      for (const s of all) {
        const age = time - s.delay;
        if (age > s.life) continue;
        alive = true;
        if (age < 0) continue;
        const drag = Math.exp(-2.6 * dt);
        s.vx *= drag;
        s.vy = s.vy * drag + 0.9 * h * dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.angle += s.spin * dt;
        g.save();
        g.translate(s.x, s.y);
        g.rotate(s.angle);
        // L'écrasement donne l'illusion d'une feuille qui tourne.
        g.scale(1, Math.cos(s.angle * 2.3));
        g.globalAlpha = Math.min(1, (s.life - age) * 1.5);
        g.fillStyle = s.color;
        g.fillRect(-s.size, -s.size / 2, s.size * 2, s.size);
        g.restore();
      }
      if (alive) frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, []);

  return <canvas ref={ref} className="gold-burst" aria-hidden />;
}
