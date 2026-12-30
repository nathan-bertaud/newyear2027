"use client";

import { useEffect, useRef } from "react";

const COLORS = ["#fff1cd", "#f4deb0", "#d9ba7f", "#b98f4e", "#c4303e"];
const CANNONS_AT = 0.7;
/** Secondes de pluie, puis plus aucun calcul. */
const RAIN = 16;

/** `drag` freine l'explosion ; la pluie tombe à vitesse constante. */
type Shard = { x: number; y: number; vx: number; vy: number; drag: number; size: number; spin: number; angle: number; color: string; delay: number; life: number };

const between = (min: number, max: number) => min + Math.random() * (max - min);

function shard(h: number, x: number, y: number, angle: number, speed: number, delay: number, falls = false): Shard {
  return {
    x, y, delay,
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed,
    drag: falls ? 0 : 2.6,
    size: between(0.004, falls ? 0.008 : 0.011) * h,
    spin: falls ? between(-3, 3) : between(-9, 9),
    angle: between(0, 6),
    color: COLORS[Math.floor(Math.random() * (falls ? 4 : 5))],
    life: falls ? 12 : between(2.2, 4.2),
  };
}

const burstOf = (w: number, h: number) => [
  ...Array.from({ length: 140 }, () => shard(h, w / 2, h * 0.48, between(0, Math.PI * 2), between(0.3, 2.6) * h, 0)),
  ...Array.from({ length: 45 }, () => shard(h, 0, h, between(-1.35, -0.7), between(1.4, 3.2) * h, CANNONS_AT)),
  ...Array.from({ length: 45 }, () => shard(h, w, h, Math.PI + between(0.7, 1.35), between(1.4, 3.2) * h, CANNONS_AT)),
];
const rainOf = (w: number, h: number, from: number) =>
  Array.from({ length: 70 }, () => shard(h, between(0, w), -0.03 * h, Math.PI / 2 + between(-0.12, 0.12), between(0.1, 0.18) * h, from + between(0, RAIN), true));

/** Feuille d'or : explosion et canons, puis pluie. Un seul canvas pour rester fluide. */
export function Gold({ burst = false, rain = false }: { burst?: boolean; rain?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const g = canvas?.getContext("2d");
    if (!canvas || !g || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const w = (canvas.width = window.innerWidth);
    const h = (canvas.height = window.innerHeight);
    let all = [...(burst ? burstOf(w, h) : []), ...(rain ? rainOf(w, h, burst ? 2.5 : 0) : [])];
    let time = 0;
    let last = performance.now();
    let frame = 0;

    const draw = (now: number) => {
      const dt = Math.min(0.04, (now - last) / 1000);
      last = now;
      time += dt;
      g.clearRect(0, 0, w, h);
      all = all.filter((s) => time - s.delay < s.life && s.y < h * 1.05);
      for (const s of all) {
        const age = time - s.delay;
        if (age < 0) continue;
        if (s.drag) {
          const slow = Math.exp(-s.drag * dt);
          s.vx *= slow;
          s.vy = s.vy * slow + 0.9 * h * dt;
        }
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.angle += s.spin * dt;
        // L'écrasement donne l'illusion d'une feuille qui tourne.
        const cos = Math.cos(s.angle), sin = Math.sin(s.angle), flat = Math.cos(s.angle * 2.3);
        g.setTransform(cos, sin, -sin * flat, cos * flat, s.x, s.y);
        g.globalAlpha = Math.min(1, (s.life - age) * 1.5);
        g.fillStyle = s.color;
        g.fillRect(-s.size, -s.size / 2, s.size * 2, s.size);
      }
      g.setTransform(1, 0, 0, 1, 0, 0);
      if (all.length) frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, [burst, rain]);

  return <canvas ref={ref} className="gold" aria-hidden />;
}
