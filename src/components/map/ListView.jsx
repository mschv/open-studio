import { Map, Search, X } from "lucide-react";
import StudioListItem from "@/components/StudioListItem";
import FilterChips from "@/components/map/FilterChips";
import OpenNowSheet from "@/components/map/OpenNowSheet";

export default function ListView({
  ranked,
  loading,
  userLat,
  userLng,
  selectedId,
  onSelect,
  setView,
  tags,
  setTags,
  minOpen,
  setMinOpen,
  searchQuery,
  setSearchQuery,
  activeSheet,
  setActiveSheet,
  openAt,
  setOpenAt,
}) {
  const activeFilterCount = tags.length + (minOpen ? 1 : 0);
  const resetFilters = () => {
    setTags([]);
    setMinOpen(0);
  };
  if (loading) {
    return (
      <div className="absolute inset-0 flex items-center justify-center text-stone-400 text-sm">
        Finding open studios…
      </div>
    );
  }
  if (ranked.length === 0) {
    return (
      <div className="absolute inset-0 overflow-y-auto p-4">
        <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-10 text-center">
          <h3 className="font-semibold text-stone-800">No studios open right now</h3>
          <p className="text-sm text-stone-500 mt-1 max-w-sm mx-auto">
            Artists open on a whim — check back this evening, or follow a few artists to get
            notified the moment they open.
          </p>
          <button
            onClick={() => setView("map")}
            className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-stone-900 text-white px-4 py-2 text-sm font-medium"
          >
            <Map className="w-4 h-4" /> Back to map
          </button>
        </div>
      </div>
    );
  }
  return (
    <div className="absolute inset-0 overflow-y-auto">
      {/* Sticky search + filters */}
      <div className="sticky top-0 z-10 bg-background/95 backdrop-blur px-4 pt-3 pb-2 space-y-2">
        <div className="flex items-center gap-2">
          <p className="text-sm text-stone-500 flex-1">
            {ranked.length} studio{ranked.length === 1 ? "" : "s"} live in Bushwick
          </p>
          <button
            onClick={() => setView("map")}
            className="inline-flex items-center gap-1.5 rounded-full bg-white border border-stone-200 px-3 py-1.5 text-sm text-stone-600 hover:bg-stone-50"
          >
            <Map className="w-4 h-4" /> Map
          </button>
        </div>
        {/* Search pill */}
        <div className="flex items-center gap-2 w-full rounded-full bg-white shadow-sm px-4 py-2 border border-stone-100">
          <Search className="w-4 h-4 text-stone-400 shrink-0" />
          <input
            type="text"
            placeholder="Search studios"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="flex-1 bg-transparent text-sm text-stone-700 placeholder:text-stone-400 outline-none"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className="shrink-0 text-stone-400 hover:text-stone-600"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
        {/* Filter chips */}
        <FilterChips
          tags={tags}
          setTags={setTags}
          onOpenNowFilter={() => setActiveSheet("openNow")}
          activeFilterCount={activeFilterCount}
          openAt={openAt}
          showAdvanced={false}
        />
      </div>

      {/* Studio list */}
      <div className="px-4 py-3 space-y-3">
        {ranked.map((w) => (
          <StudioListItem
            key={w.id}
            win={w}
            userLat={userLat}
            userLng={userLng}
            selected={selectedId === w.id}
            onSelect={() => onSelect(w.id)}
          />
        ))}
      </div>

      {/* Filter sheets */}
      <OpenNowSheet
        open={activeSheet === "openNow"}
        onClose={() => setActiveSheet(null)}
        openAt={openAt}
        setOpenAt={setOpenAt}
      />
    </div>
  );
}