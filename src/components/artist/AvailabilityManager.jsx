import { useEffect, useState, useCallback } from "react";
import { base44 } from "@/api/base44Client";
import { Plus, Trash2, CalendarPlus } from "lucide-react";

export default function AvailabilityManager({ studios }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [studioId, setStudioId] = useState(studios[0]?.id || "");
  const [date, setDate] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    if (!studios.length) {
      setLoading(false);
      return;
    }
    try {
      const all = [];
      for (const s of studios) {
        const list = await base44.entities.StudioAvailability.filter(
          { studio_id: s.id },
          "date",
          100
        );
        all.push(...list);
      }
      all.sort((a, b) => (a.date + a.start_time).localeCompare(b.date + b.start_time));
      setItems(all);
    } catch {
      /* ignore */
    } finally {
      setLoading(false);
    }
  }, [studios]);

  useEffect(() => {
    load();
    const u = base44.entities.StudioAvailability.subscribe(() => load());
    return u;
  }, [load]);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (!studioId || !date || !startTime || !endTime) {
      setError("Pick a studio, date, and time range.");
      return;
    }
    if (endTime <= startTime) {
      setError("End time must be after start time.");
      return;
    }
    setSaving(true);
    try {
      const s = studios.find((x) => x.id === studioId);
      await base44.entities.StudioAvailability.create({
        studio_id: studioId,
        artist_profile_id: s.artist_profile_id,
        artist_user_id: s.artist_user_id,
        studio_name: s.name,
        artist_name: s.artist_name,
        neighborhood: s.neighborhood || "Bushwick",
        approx_lat: s.approx_lat,
        approx_lng: s.approx_lng,
        date,
        start_time: startTime,
        end_time: endTime,
        status: "open",
        note: note || "",
      });
      setNote("");
      setStartTime("");
      setEndTime("");
    } catch (err) {
      setError(err.message || "Could not save.");
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id) => {
    await base44.entities.StudioAvailability.delete(id);
  };

  const today = new Date().toISOString().slice(0, 10);
  const upcoming = items.filter((i) => i.date >= today);

  return (
    <div className="space-y-4">
      <form onSubmit={submit} className="rounded-2xl border border-stone-200 bg-white p-4 space-y-3">
        {studios.length > 1 && (
          <div>
            <label className="block text-xs font-medium text-stone-500 mb-1">Studio</label>
            <select
              value={studioId}
              onChange={(e) => setStudioId(e.target.value)}
              className="w-full rounded-lg border border-stone-200 px-3 py-2 text-sm bg-white"
            >
              {studios.map((s) => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
          </div>
        )}
        <div className="grid grid-cols-3 gap-2">
          <div>
            <label className="block text-xs font-medium text-stone-500 mb-1">Date</label>
            <input
              type="date"
              min={today}
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full rounded-lg border border-stone-200 px-2 py-2 text-sm bg-white"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-stone-500 mb-1">From</label>
            <input
              type="time"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              className="w-full rounded-lg border border-stone-200 px-2 py-2 text-sm bg-white"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-stone-500 mb-1">To</label>
            <input
              type="time"
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              className="w-full rounded-lg border border-stone-200 px-2 py-2 text-sm bg-white"
            />
          </div>
        </div>
        <input
          type="text"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Optional note (e.g. glazing all afternoon)"
          className="w-full rounded-lg border border-stone-200 px-3 py-2 text-sm bg-white"
        />
        {error && <p className="text-xs text-rose-500">{error}</p>}
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-1.5 rounded-full bg-stone-900 text-white px-4 py-2 text-sm disabled:opacity-50"
        >
          <CalendarPlus className="w-4 h-4" /> {saving ? "Publishing…" : "Publish hours"}
        </button>
      </form>

      {loading ? (
        <p className="text-sm text-stone-400">Loading…</p>
      ) : upcoming.length === 0 ? (
        <p className="text-sm text-stone-500">No published hours yet. Add the times you're available above.</p>
      ) : (
        <div className="space-y-2">
          {upcoming.map((i) => (
            <div key={i.id} className="flex items-center justify-between rounded-xl border border-stone-200 bg-white p-3">
              <div className="min-w-0">
                <div className="text-sm font-medium text-stone-900">
                  {i.date} · {i.start_time}–{i.end_time}
                </div>
                {studios.length > 1 && <div className="text-xs text-stone-500">{i.studio_name}</div>}
                {i.note && <div className="text-xs text-stone-400 italic">"{i.note}"</div>}
              </div>
              <button
                onClick={() => remove(i.id)}
                className="text-stone-400 hover:text-rose-500 p-2"
                title="Remove"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}