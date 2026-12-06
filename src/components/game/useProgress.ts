import { useEffect, useState } from "react";
import { getProgress, INITIAL_PROGRESS, subscribeProgress, type Progress } from "@/game/progress";

/** Live player progress. "loading" until the browser reads it. */
export function useProgress(): Progress {
  const [p, setP] = useState<Progress>(() => structuredClone(INITIAL_PROGRESS));
  useEffect(() => {
    setP(getProgress());
    return subscribeProgress(setP);
  }, []);
  return p;
}
