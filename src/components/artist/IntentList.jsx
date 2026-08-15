import { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Footprints, Clock, Inbox } from "lucide-react";

export default function IntentList({ windowId }) {
  const [intents, setIntents] = useState([]);

  useEffect(() => {
    if (!windowId) return;
    let active = true;
    const load = async () => {
      const list = await base44.entities.VisitIntent.filter(
        { window_id: windowId, status: "active" },
        "-created_date",
        50
      );
      if (active) setIntents(list);
    };
    load();
    const unsub = base44.entities.VisitIntent.subscribe(() => load());
    return () => {
      active = false;
      unsub();
    };
  }, [windowId]);

  if (!intents.length)
    return (
      <div className="rounded-xl border border-dashed border-stone-200 p-4 text-sm text-stone-400 flex items-center gap-2">
        <Inbox className="w-4 h-4" /> No visitors on the way yet.
      </div>
    );

  return (
    <div className="space-y-2">
      {intents.map((i) => (
        <div
          key={i.id}
          className="flex items-center justify-between rounded-xl border border-stone-200 bg-white px-4 py-3"
        >
          <div>
            <p className="font-medium text-stone-900">{i.visitor_name}</p>
            <p className="text-xs text-stone-400">
              {new Date(i.created_date).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}
            </p>
          </div>
          <div className="flex items-center gap-3 text-sm text-stone-600">
            <span className="inline-flex items-center gap-1">
              <Footprints className="w-4 h-4" /> ETA {i.eta_minutes}m
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}