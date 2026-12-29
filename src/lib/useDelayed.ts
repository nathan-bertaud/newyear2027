import { useEffect, useState } from "react";

/** Passe à true `ms` après le montage. */
export function useDelayed(ms: number) {
  const [done, setDone] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setDone(true), ms);
    return () => clearTimeout(timer);
  }, [ms]);
  return done;
}
