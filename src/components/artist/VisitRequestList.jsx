import { useEffect, useState, useCallback } from "react";
import { base44 } from "@/api/base44Client";
import { Check, X, Inbox } from "lucide-react";

export default function VisitRequestList({ artistUserId }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);

  const load = useCallback(async () => {
    if (!artistUserId) {
      setLoading(false);
      return;
    }
    try {
      const list = await base44.entities.VisitRequest.filter(
        { artist_user_id: artistUserId },
        "-created_date",
        50
      );
      setItems(list);
    } catch {
      /* ignore */
    } finally {
      setLoading(false);
    }
  }, [artistUserId]);

  useEffect(() => {
    load();
    const u = base44.entities.VisitRequest.subscribe(() => load());
    return u;
  }, [load]);

  const respond = async (id, action) => {
    setBusyId(id);
    try {
      await base44.functions.invoke("respondToVisitRequest", { request_id: id, action });
    } catch {
      /* ignore — subscription will reconcile */
    } finally {
      setBusyId(null);
    }
  };

  if (loading) return <p className="text-sm text-stone-400">Loading requests…</p>;
  if (items.length === 0) {
    return (
      <p className="text-sm text-stone-500 flex items-center gap-1.5">
        <Inbox className="w-3.5 h-3.5" /> No visit requests yet.
      </p>
    );
  }

  return (
    <div className="space-y-2">
      {items.map((r) => (
        <div key={r.id} className="rounded-xl border border-stone-200 bg-white p-3">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="text-sm font-medium text-stone-900 truncate">{r.visitor_name}</div>
              <div className="text-xs text-stone-500">
                {r.studio_name} · {r.requested_date} · {r.start_time}–{r.end_time}
              </div>
              {r.note && <div className="text-xs text-stone-400 italic mt-1">"{r.note}"</div>}
            </div>
            {r.status === "accepted" && (
              <span className="text-xs font-medium text-emerald-700 bg-emerald-50 px-2 py-1 rounded-full shrink-0">
                Accepted
              </span>
            )}
            {r.status === "rejected" && (
              <span className="text-xs font-medium text-stone-500 bg-stone-100 px-2 py-1 rounded-full shrink-0">
                Declined
              </span>
            )}
          </div>
          {r.status === "pending" && (
            <div className="flex gap-2 mt-3">
              <button
                onClick={() => respond(r.id, "accept")}
                disabled={busyId === r.id}
                className="inline-flex items-center gap-1 rounded-full bg-stone-900 text-white px-3 py-1.5 text-xs disabled:opacity-50"
              >
                <Check className="w-3.5 h-3.5" /> Accept
              </button>
              <button
                onClick={() => respond(r.id, "reject")}
                disabled={busyId === r.id}
                className="inline-flex items-center gap-1 rounded-full border border-stone-200 text-stone-600 px-3 py-1.5 text-xs hover:bg-stone-50 disabled:opacity-50"
              >
                <X className="w-3.5 h-3.5" /> Decline
              </button>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}