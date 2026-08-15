import { minutesRemaining, formatCountdown, timeColor } from "@/lib/studio";
import { useNow } from "@/hooks/useNow";

export default function Countdown({ win, className }) {
  useNow(15000); // re-tick
  const mins = minutesRemaining(win);
  const color = timeColor(mins);
  return (
    <span className={className} style={{ color }}>
      {formatCountdown(mins)}
    </span>
  );
}