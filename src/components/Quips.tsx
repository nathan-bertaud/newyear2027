"use client";

import { useEffect, useState } from "react";
import { pick } from "@/data/jokes";

/** Fait défiler des phrases, une toutes les 8 s. */
export function Quips({ lines }: { lines: string[] }) {
  const [index, setIndex] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => setIndex((i) => i + 1), 8000);
    return () => clearInterval(timer);
  }, []);
  return <p className="quips" key={index}>{pick(lines, index)}</p>;
}
