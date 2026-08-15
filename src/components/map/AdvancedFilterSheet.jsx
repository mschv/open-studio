import { motion } from "framer-motion";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";
import { PRACTICE_TAGS } from "@/lib/studio";

export default function AdvancedFilterSheet({
  open,
  onClose,
  tags,
  setTags,
  minOpen,
  setMinOpen,
  onReset,
}) {
  const toggleTag = (t) =>
    setTags((prev) => (prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t]));

  return (
    <>
      <motion.div
        initial={false}
        animate={{ opacity: open ? 1 : 0 }}
        transition={{ duration: 0.2 }}
        onClick={onClose}
        className="absolute inset-0 bg-black/20 z-[1100]"
        style={{ pointerEvents: open ? "auto" : "none" }}
      />
      <motion.div
        initial={false}
        animate={{ y: open ? 0 : "100%" }}
        transition={{ type: "spring", damping: 30, stiffness: 300 }}
        className="absolute bottom-0 left-0 right-0 z-[1101] bg-white rounded-t-2xl shadow-2xl max-h-[60%] flex flex-col"
      >
        <div className="flex justify-center pt-2 pb-1 shrink-0">
          <div className="w-10 h-1 rounded-full bg-stone-300" />
        </div>
        <div className="flex items-center justify-between px-4 pb-2 shrink-0">
          <h2 className="font-semibold text-stone-900">Filters</h2>
          <button
            onClick={onClose}
            className="w-7 h-7 rounded-full bg-stone-100 grid place-items-center text-stone-500 hover:bg-stone-200"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="overflow-y-auto flex-1 px-4 pb-4">
          <div className="mb-4">
            <h3 className="text-xs font-semibold text-stone-500 uppercase tracking-wide mb-2">
              Categories
            </h3>
            <div className="flex gap-2 flex-wrap">
              {PRACTICE_TAGS.map((t) => {
                const on = tags.includes(t);
                return (
                  <button
                    key={t}
                    onClick={() => toggleTag(t)}
                    className={cn(
                      "px-3 py-1.5 rounded-full text-xs font-medium border transition capitalize",
                      on
                        ? "bg-stone-900 text-white border-stone-900"
                        : "bg-white text-stone-600 border-stone-200 hover:bg-stone-50"
                    )}
                  >
                    {t}
                  </button>
                );
              })}
            </div>
          </div>
          <div className="mb-4">
            <h3 className="text-xs font-semibold text-stone-500 uppercase tracking-wide mb-2">
              Open for at least
            </h3>
            <select
              value={minOpen}
              onChange={(e) => setMinOpen(Number(e.target.value))}
              className="w-full rounded-lg border border-stone-200 px-3 py-2 bg-white text-sm"
            >
              <option value={0}>Any time</option>
              <option value={30}>30 min</option>
              <option value={60}>1 hr</option>
              <option value={90}>1.5 hr</option>
              <option value={120}>2 hr</option>
            </select>
          </div>
        </div>
        <div className="flex gap-2 px-4 py-3 border-t border-stone-100 shrink-0">
          <button
            onClick={onReset}
            className="flex-1 rounded-xl border border-stone-200 py-2.5 text-sm font-medium text-stone-600 hover:bg-stone-50"
          >
            Reset
          </button>
          <button
            onClick={onClose}
            className="flex-1 rounded-xl bg-stone-900 text-white py-2.5 text-sm font-semibold hover:bg-stone-700"
          >
            Apply
          </button>
        </div>
      </motion.div>
    </>
  );
}