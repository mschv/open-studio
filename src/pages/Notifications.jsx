import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { Bell, BellOff, CheckCheck } from "lucide-react";
import { cn } from "@/lib/utils";

export default function Notifications() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      const list = await base44.entities.Notification.list("-created_date", 100);
      setItems(list);
    } catch {
      /* ignore */
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    const unsub = base44.entities.Notification.subscribe(() => load());
    return unsub;
  }, []);

  const markAll = async () => {
    const unread = items.filter((n) => !n.read);
    if (!unread.length) return;
    await base44.entities.Notification.bulkUpdate(
      unread.map((n) => ({ id: n.id, read: true }))
    );
    load();
  };

  const open = (n) => {
    if (!n.read) base44.entities.Notification.update(n.id, { read: true });
    if (n.related_studio_id) window.location.href = `/studio/${n.related_studio_id}`;
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-6">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-stone-900">Alerts</h1>
          <p className="text-sm text-stone-500">
            When artists you follow open, and updates on studios you're heading to.
          </p>
        </div>
        {items.some((n) => !n.read) && (
          <button
            onClick={markAll}
            className="inline-flex items-center gap-1.5 text-sm text-stone-600 hover:text-stone-900"
          >
            <CheckCheck className="w-4 h-4" /> Mark all read
          </button>
        )}
      </div>

      {loading ? (
        <p className="text-stone-400 text-sm">Loading…</p>
      ) : items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-10 text-center">
          <div className="w-12 h-12 rounded-full bg-stone-100 grid place-items-center mx-auto mb-3">
            <BellOff className="w-6 h-6 text-stone-400" />
          </div>
          <h3 className="font-semibold text-stone-800">No alerts yet</h3>
          <p className="text-sm text-stone-500 mt-1 max-w-sm mx-auto">
            Follow a few artists and you'll be notified here the moment they open their studio.
          </p>
          <Link to="/" className="inline-block mt-4 text-sm text-stone-900 underline">
            Discover artists
          </Link>
        </div>
      ) : (
        <div className="space-y-2">
          {items.map((n) => (
            <button
              key={n.id}
              onClick={() => open(n)}
              className={cn(
                "w-full text-left rounded-2xl border p-4 transition flex gap-3",
                n.read
                  ? "bg-white border-stone-200"
                  : n.priority === "critical"
                  ? "bg-rose-50 border-rose-200"
                  : "bg-stone-50 border-stone-200"
              )}
            >
              <div
                className={cn(
                  "mt-0.5 w-2 h-2 rounded-full shrink-0",
                  n.read ? "bg-transparent" : n.priority === "critical" ? "bg-rose-500" : "bg-stone-900"
                )}
              />
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <p className="font-medium text-stone-900">{n.title}</p>
                  {n.priority === "critical" && (
                    <span className="text-[10px] uppercase tracking-wide text-rose-600 font-semibold">
                      Urgent
                    </span>
                  )}
                </div>
                <p className="text-sm text-stone-600 mt-0.5">{n.body}</p>
                <p className="text-xs text-stone-400 mt-1">
                  {new Date(n.created_date).toLocaleString([], {
                    month: "short",
                    day: "numeric",
                    hour: "numeric",
                    minute: "2-digit",
                  })}
                </p>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}