import { useMemo } from "react";
import { motion } from "framer-motion";
import { X, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

function formatDateInput(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function roundMinutesTo15(date) {
  const d = new Date(date);
  const mins = d.getMinutes();
  d.setMinutes((Math.round(mins / 15) * 15) % 60, 0, 0);
  return d;
}

function formatTimeValue(d) {
  const rounded = roundMinutesTo15(d);
  const h = String(rounded.getHours()).padStart(2, "0");
  const m = String(rounded.getMinutes()).padStart(2, "0");
  return `${h}:${m}`;
}

function formatTimeLabel(timeStr) {
  const [h, m] = timeStr.split(":").map(Number);
  const period = h >= 12 ? "PM" : "AM";
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${String(m).padStart(2, "0")} ${period}`;
}

const TIME_OPTIONS = (() => {
  const opts = [];
  for (let h = 0; h < 24; h++) {
    for (let m = 0; m < 60; m += 15) {
      const str = `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
      opts.push({ value: str, label: formatTimeLabel(str) });
    }
  }
  return opts;
})();

export default function OpenNowSheet({ open, onClose, openAt, setOpenAt }) {
  const isNow = !openAt;
  const today = useMemo(() => new Date(), []);

  const dateValue = openAt ? formatDateInput(openAt) : formatDateInput(today);
  const timeValue = openAt ? formatTimeValue(openAt) : formatTimeValue(today);

  const pickNow = () => setOpenAt(null);

  const pickDate = (dateStr) => {
    const [y, m, d] = dateStr.split("-").map(Number);
    const base = openAt || roundMinutesTo15(today);
    const newDate = new Date(y, m - 1, d, base.getHours(), base.getMinutes(), 0, 0);
    setOpenAt(newDate);
  };

  const pickTime = (timeStr) => {
    const [h, m] = timeStr.split(":").map(Number);
    const base = openAt || today;
    const newDate = new Date(base);
    newDate.setHours(h, m, 0, 0);
    setOpenAt(newDate);
  };

  return (
    <>
      <motion.div
        initial={false}
        animate={{ opacity: open ? 1 : 0 }}
        transition={{ duration: 0.2 }}
        onClick={onClose}
        className="absolute inset-0 bg-black/50 z-[1100]"
        style={{ pointerEvents: open ? "auto" : "none" }}
      />
      <motion.div
        initial={false}
        animate={{ opacity: open ? 1 : 0, scale: open ? 1 : 0.95 }}
        transition={{ duration: 0.2 }}
        className="absolute left-3 right-3 top-1/2 -translate-y-1/2 z-[1101] bg-white rounded-2xl shadow-2xl flex flex-col"
        style={{ pointerEvents: open ? "auto" : "none", transformOrigin: "center" }}
      >
        {/* Drag handle */}
        <div className="flex justify-center pt-2 pb-1 shrink-0">
          <div className="w-10 h-1 rounded-full bg-stone-300" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between px-4 pb-2 shrink-0">
          <h2 className="font-bold text-stone-900 text-base">When are you visiting?</h2>
          <button
            onClick={onClose}
            className="w-7 h-7 rounded-full bg-stone-100 grid place-items-center text-stone-500 hover:bg-stone-200"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="px-4 pb-4 space-y-3 shrink-0">
          {/* Open right now */}
          <button
            onClick={pickNow}
            className={cn(
              "w-full rounded-xl border py-2.5 text-sm font-semibold transition",
              isNow
                ? "bg-green-600 text-white border-green-600"
                : "bg-white text-stone-600 border-stone-200 hover:bg-stone-50"
            )}
          >
            Open right now
          </button>

          {/* Date + Time fields */}
          <div className="grid grid-cols-2 gap-2">
            {/* Date */}
            <div>
              <label className="text-xs font-semibold text-stone-500 uppercase tracking-wide mb-1 block">
                Date
              </label>
              <input
                type="date"
                value={dateValue}
                onChange={(e) => pickDate(e.target.value)}
                className="w-full rounded-xl border border-stone-200 px-3 py-2 text-sm text-stone-700 outline-none focus:border-stone-400"
              />
            </div>

            {/* Time */}
            <div>
              <label className="text-xs font-semibold text-stone-500 uppercase tracking-wide mb-1 block">
                Time
              </label>
              <div className="relative">
                <select
                  value={timeValue}
                  onChange={(e) => pickTime(e.target.value)}
                  className="w-full rounded-xl border border-stone-200 px-3 py-2 text-sm text-stone-700 outline-none focus:border-stone-400 appearance-none pr-8"
                >
                  {TIME_OPTIONS.map((t) => (
                    <option key={t.value} value={t.value}>
                      {t.label}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-4 h-4 text-stone-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>
          </div>
        </div>

        {/* Apply button */}
        <div className="px-4 py-3 border-t border-stone-100 shrink-0">
          <button
            onClick={onClose}
            className="w-full rounded-xl bg-stone-900 text-white py-2.5 text-sm font-semibold hover:bg-stone-700"
          >
            Apply
          </button>
        </div>
      </motion.div>
    </>
  );
}