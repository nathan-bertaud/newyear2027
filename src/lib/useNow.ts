import { useEffect, useState } from "react";

/** Heure du poste, rafraîchie cinq fois par seconde. 0 avant le montage. */
export function useNow() {
  const [now, setNow] = useState(0);
  useEffect(() => {
    const tick = () => setNow(Date.now());
    tick();
    const timer = setInterval(tick, 200);
    return () => clearInterval(timer);
  }, []);
  return now;
}
