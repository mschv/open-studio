import { useEffect, useState } from "react";

// Returns a Date that re-ticks every `intervalMs` so countdowns and
// expiry filters stay fresh without manual refresh.
export function useNow(intervalMs = 30000) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), intervalMs);
    return () => clearInterval(id);
  }, [intervalMs]);
  return now;
}