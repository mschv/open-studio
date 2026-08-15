import { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Send, CheckCircle2 } from "lucide-react";

function toIso(dateStr, timeStr) {
  if (!dateStr || !timeStr) return null;
  const [y, m, d] = dateStr.split("-").map(Number);
  const [hh, mm] = timeStr.split(":").map(Number);
  const dt = new Date(y, m - 1, d, hh, mm);
  return Number.isNaN(dt.getTime()) ? null : dt.toISOString();
}

export default function VisitRequestForm({ studios, profile }) {
  const [studioId, setStudioId] = useState(studios[0]?.id || "");
  const [date, setDate] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  const today = new Date().toISOString().slice(0, 10);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (!studioId || !date || !startTime || !endTime) {
      setError("Choose a studio, date, and time.");
      return;
    }
    if (endTime <= startTime) {
      setError("End time must be after start time.");
      return;
    }
    setSubmitting(true);
    try {
      await base44.functions.invoke("requestVisit", {
        studio_id: studioId,
        requested_date: date,
        start_time: startTime,
        end_time: endTime,
        start_iso: toIso(date, startTime),
        end_iso: toIso(date, endTime),
        note,
      });
      setDone(true);
      setNote("");
      setStartTime("");
      setEndTime("");
    } catch (err) {
      setError(err.response?.data?.error || err.message || "Could not send request.");
    } finally {
      setSubmitting(false);
    }
  };

  if (done) {
    return (
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 flex items-start gap-3">
        <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
        <div>
          <p className="text-sm font-medium text-emerald-900">Request sent</p>
          <p className="text-sm text-emerald-700 mt-0.5">
            {profile.display_name} will review your visit request. You'll get an alert when they
            respond, and confirmed visits show up in your tour plan.
          </p>
          <button
            onClick={() => setDone(false)}
            className="mt-2 text-xs font-medium text-emerald-800 underline"
          >
            Request another time
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-3">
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
          <label className="block text-xs font-medium text-stone-500 mb-1">Day</label>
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
      <div>
        <label className="block text-xs font-medium text-stone-500 mb-1">Add a note (optional)</label>
        <textarea
          value={note}
          onChange={(e) => setNote(e.target.value)}
          rows={2}
          placeholder="e.g. Would love to see your new ceramics series"
          className="w-full rounded-lg border border-stone-200 px-3 py-2 text-sm bg-white resize-none"
        />
      </div>
      {error && <p className="text-xs text-rose-500">{error}</p>}
      <button
        type="submit"
        disabled={submitting}
        className="inline-flex items-center gap-1.5 rounded-full bg-stone-900 text-white px-4 py-2 text-sm disabled:opacity-50"
      >
        <Send className="w-4 h-4" /> {submitting ? "Sending…" : "Request visit"}
      </button>
    </form>
  );
}