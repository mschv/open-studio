import { useState } from "react";
import { base44 } from "@/api/base44Client";
import { DURATION_PRESETS } from "@/lib/studio";
import { Loader2, DoorOpen, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

export default function OpenWindowPanel({ studio, onOpened }) {
  const [duration, setDuration] = useState(60);
  const [note, setNote] = useState("");
  const [visibility, setVisibility] = useState("PUBLIC");
  const [capacity, setCapacity] = useState(studio.default_capacity ?? "");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const open = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await base44.functions.invoke("openWindow", {
        studio_id: studio.id,
        duration_minutes: duration,
        capacity: capacity === "" ? null : Number(capacity),
        visibility,
        note,
      });
      setResult(res.data);
      onOpened && onOpened();
    } catch (e) {
      setError(e?.response?.data?.error || e.message || "Couldn't open");
    } finally {
      setLoading(false);
    }
  };

  if (result) {
    return (
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-center">
        <Sparkles className="w-6 h-6 text-emerald-600 mx-auto mb-2" />
        <p className="font-medium text-emerald-800">Your studio is live</p>
        <p className="text-sm text-emerald-700 mt-1">
          Notified {result.notified_followers} follower{result.notified_followers === 1 ? "" : "s"}.
        </p>
        <button
          onClick={() => setResult(null)}
          className="mt-3 text-sm text-emerald-700 underline"
        >
          Dismiss
        </button>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-stone-200 bg-white p-5">
      <div className="flex items-center gap-2 mb-4">
        <DoorOpen className="w-5 h-5 text-stone-900" />
        <h3 className="font-semibold text-stone-900">Open your studio</h3>
      </div>

      <p className="text-xs text-stone-500 mb-2">How long are you open?</p>
      <div className="grid grid-cols-4 gap-2 mb-4">
        {DURATION_PRESETS.map((p) => (
          <button
            key={p.value}
            onClick={() => setDuration(p.value)}
            className={cn(
              "rounded-xl py-2.5 text-sm border transition",
              duration === p.value
                ? "bg-stone-900 text-white border-stone-900"
                : "bg-white border-stone-200 hover:bg-stone-50"
            )}
          >
            {p.label}
          </button>
        ))}
      </div>

      <input
        value={note}
        onChange={(e) => setNote(e.target.value)}
        placeholder="What are you up to? e.g. glazing all afternoon, come watch"
        maxLength={140}
        className="w-full rounded-xl border border-stone-200 px-3 py-2.5 text-sm mb-3 focus:outline-none focus:ring-1 focus:ring-stone-400"
      />

      <div className="grid grid-cols-2 gap-3 mb-4">
        <div>
          <label className="text-xs text-stone-500 block mb-1">Visitors at once</label>
          <input
            type="number"
            min={1}
            value={capacity}
            onChange={(e) => setCapacity(e.target.value)}
            placeholder="∞"
            className="w-full rounded-xl border border-stone-200 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-stone-400"
          />
        </div>
        <div>
          <label className="text-xs text-stone-500 block mb-1">Who can see</label>
          <select
            value={visibility}
            onChange={(e) => setVisibility(e.target.value)}
            className="w-full rounded-xl border border-stone-200 px-3 py-2 text-sm bg-white focus:outline-none focus:ring-1 focus:ring-stone-400"
          >
            <option value="PUBLIC">Everyone</option>
            <option value="FOLLOWERS_ONLY">Followers only</option>
          </select>
        </div>
      </div>

      {error && <div className="mb-3 text-sm text-rose-600 bg-rose-50 rounded-lg p-2">{error}</div>}

      <button
        onClick={open}
        disabled={loading}
        className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-stone-900 text-white py-3 font-medium hover:bg-stone-800 disabled:opacity-60 transition"
      >
        {loading ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" /> Opening…
          </>
        ) : (
          <>
            <DoorOpen className="w-4 h-4" /> Open now
          </>
        )}
      </button>
      <p className="text-xs text-stone-400 text-center mt-2">You can close instantly, anytime — no questions asked.</p>
    </div>
  );
}