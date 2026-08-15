import { useState } from "react";
import { base44 } from "@/api/base44Client";
import Countdown from "@/components/Countdown";
import { Loader2, Plus, X, Users, BellRing } from "lucide-react";

export default function ActiveWindowCard({ win, studio, onClose }) {
  const [extending, setExtending] = useState(false);
  const [closing, setClosing] = useState(false);
  const [error, setError] = useState("");

  const extend = async (mins) => {
    setExtending(true);
    setError("");
    try {
      await base44.functions.invoke("extendWindow", {
        window_id: win.id,
        additional_minutes: mins,
      });
      onClose && onClose(); // refresh
    } catch (e) {
      setError(e?.response?.data?.error || "Couldn't extend");
    } finally {
      setExtending(false);
    }
  };

  const close = async () => {
    setClosing(true);
    setError("");
    try {
      await base44.functions.invoke("closeWindow", { window_id: win.id });
      onClose && onClose();
    } catch (e) {
      setError(e?.response?.data?.error || "Couldn't close");
    } finally {
      setClosing(false);
    }
  };

  return (
    <div className="rounded-2xl border border-emerald-300 bg-emerald-50 p-5">
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2 text-emerald-800 font-semibold">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            {studio.name} is open
          </div>
          {win.note && <p className="text-sm text-emerald-700 mt-1 italic">"{win.note}"</p>}
        </div>
        <div className="text-right">
          <div className="text-xs text-emerald-700">closes in</div>
          <Countdown win={win} className="text-2xl font-semibold text-emerald-800" />
        </div>
      </div>

      <div className="mt-4 flex items-center gap-4 text-sm text-emerald-700">
        {win.notified_count > 0 && (
          <span className="inline-flex items-center gap-1">
            <BellRing className="w-4 h-4" /> {win.notified_count} notified
          </span>
        )}
        <span className="inline-flex items-center gap-1">
          <Users className="w-4 h-4" /> {win.intent_count || 0} heading over
        </span>
      </div>

      {error && <div className="mt-3 text-sm text-rose-600 bg-rose-50 rounded-lg p-2">{error}</div>}

      <div className="mt-4 flex items-center gap-2">
        <span className="text-sm text-emerald-800">Extend:</span>
        {[30, 60].map((m) => (
          <button
            key={m}
            onClick={() => extend(m)}
            disabled={extending}
            className="inline-flex items-center gap-1 rounded-full bg-white border border-emerald-300 px-3 py-1.5 text-sm text-emerald-800 hover:bg-emerald-100 transition disabled:opacity-60"
          >
            <Plus className="w-3.5 h-3.5" /> {m}m
          </button>
        ))}
        <button
          onClick={close}
          disabled={closing}
          className="ml-auto inline-flex items-center gap-1 rounded-full bg-stone-900 text-white px-4 py-1.5 text-sm hover:bg-stone-800 transition disabled:opacity-60"
        >
          {closing ? <Loader2 className="w-4 h-4 animate-spin" /> : <X className="w-4 h-4" />}
          Close now
        </button>
      </div>
    </div>
  );
}