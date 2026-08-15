import { useEffect, useState, useCallback } from "react";
import { base44 } from "@/api/base44Client";
import { CalendarClock } from "lucide-react";

export default function AvailabilityList({ studioId }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!studioId) {
      setLoading(false);
      return;
    }
    try {
      const list = await base44.entities.StudioAvailability.filter(
        { studio_id: studioId, status: "open" },
        "date",
        50
      );
      const today = new Date().toISOString().slice(0, 10);
      setItems(list.filter((i) => i.date >= today));
    } catch {
      /* ignore */
    } finally {
      setLoading(false);
    }
  }, [studioId]);

  useEffect(() => {
    load();
    const u = base44.entities.StudioAvailability.subscribe(() => load());
    return u;
  }, [load]);

  if (loading) return <p className="text-sm text-stone-400">Loading hours…</p>;
  if (items.length === 0) {
    return (
      <p className="text-sm text-stone-500 flex items-center gap-1.5">
        <CalendarClock className="w-3.5 h-3.5" /> No published hours yet.
      </p>
    );
  }

  return (
    <div className="space-y-1.5">
      {items.map((i) => (
        <div key={i.id} className="flex items-center gap-2 text-sm text-stone-700">
          <CalendarClock className="w-3.5 h-3.5 text-stone-400 shrink-0" />
          <span className="font-medium">{i.date}</span>
          <span className="text-stone-500">{i.start_time}–{i.end_time}</span>
          {i.note && <span className="text-stone-400 italic truncate">· "{i.note}"</span>}
        </div>
      ))}
    </div>
  );
}