"use client";

import { useEffect, useRef, type RefObject } from "react";
import { clapSound } from "@/lib/sound";

const MAX_ON_SCREEN = 70;

/** Les applaudissements des téléphones montent du bas de l'écran. */
export function Applause({ onClap }: { onClap: RefObject<((name: string) => void) | null> }) {
  const layer = useRef<HTMLDivElement>(null);

  // Hors de React : plusieurs dizaines de claps par seconde sont possibles.
  useEffect(() => {
    onClap.current = (name) => {
      const box = layer.current;
      if (!box || box.childElementCount >= MAX_ON_SCREEN) return;
      const clap = document.createElement("span");
      const label = document.createElement("small");
      label.textContent = name;
      clap.append("👏", label);
      clap.style.left = `${3 + Math.random() * 90}%`;
      clap.style.setProperty("--sway", `${(Math.random() - 0.5) * 14}vw`);
      clap.style.setProperty("--tilt", `${(Math.random() - 0.5) * 50}deg`);
      clap.onanimationend = () => clap.remove();
      box.append(clap);
      clapSound();
    };
    return () => {
      onClap.current = null;
    };
  }, [onClap]);

  return <div ref={layer} className="applause" aria-hidden />;
}
