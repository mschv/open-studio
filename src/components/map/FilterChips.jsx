import { Filter } from "lucide-react";
import { cn } from "@/lib/utils";
import { PRACTICE_TAGS } from "@/lib/studio";

export default function FilterChips({ tags, setTags, onAdvancedFilter, onOpenNowFilter, activeFilterCount, openAt, showAdvanced = true }) {
  const toggleTag = (t) =>
    setTags((prev) => (prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t]));

  const openNowLabel = openAt
    ? openAt.toLocaleString("en-US", { hour: "numeric", minute: "2-digit", hour12: true })
    : "Open now";

  return (
    <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
      <button
        onClick={onOpenNowFilter}
        className={cn(
          "shrink-0 px-3 py-1.5 rounded-full text-xs font-medium transition",
          openAt
            ? "bg-stone-900 text-white"
            : "bg-green-600 text-white hover:bg-green-700"
        )}
      >
        {openNowLabel}
      </button>
      {PRACTICE_TAGS.slice(0, 6).map((t) => {
        const on = tags.includes(t);
        return (
          <button
            key={t}
            onClick={() => toggleTag(t)}
            className={cn(
              "shrink-0 px-3 py-1.5 rounded-full text-xs font-medium border transition capitalize",
              on
                ? "bg-stone-900 text-white border-stone-900"
                : "bg-white text-stone-600 border-stone-200 hover:bg-stone-50"
            )}
          >
            {t}
          </button>
        );
      })}
      {showAdvanced && (
        <button
          onClick={onAdvancedFilter}
          className="relative shrink-0 w-9 h-9 rounded-full bg-white shadow-md border border-stone-100 grid place-items-center text-stone-600 hover:bg-stone-50"
        >
          <Filter className="w-4 h-4" />
          {activeFilterCount > 0 && (
            <span className="absolute -top-0.5 -right-0.5 min-w-4 h-4 px-1 rounded-full bg-stone-900 text-white text-[10px] font-bold grid place-items-center">
              {activeFilterCount}
            </span>
          )}
        </button>
      )}
    </div>
  );
}