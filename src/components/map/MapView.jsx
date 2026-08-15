import { useState } from "react";
import { Map, List, Locate, Search, X } from "lucide-react";
import LiveMap from "@/components/LiveMap";
import FilterChips from "@/components/map/FilterChips";
import AdvancedFilterSheet from "@/components/map/AdvancedFilterSheet";
import OpenNowSheet from "@/components/map/OpenNowSheet";
import StudioCardOverlay from "@/components/map/StudioCardOverlay";
import { cn } from "@/lib/utils";

export default function MapView({
  ranked,
  userLat,
  userLng,
  view,
  setView,
  selectedId,
  onPinSelect,
  activeSheet,
  setActiveSheet,
  tags,
  setTags,
  minOpen,
  setMinOpen,
  searchQuery,
  setSearchQuery,
  locate,
  locating,
  openAt,
  setOpenAt,
}) {
  const selectedWin = ranked.find((w) => w.id === selectedId) || null;
  const activeFilterCount = tags.length + (minOpen ? 1 : 0);

  const resetFilters = () => {
    setTags([]);
    setMinOpen(0);
  };

  return (
    <div className="absolute inset-0">
      {/* Full-bleed map */}
      <div className="absolute inset-0">
        <LiveMap
          windows={ranked}
          userLat={userLat}
          userLng={userLng}
          selectedId={selectedId}
          onSelect={(w) => onPinSelect(w.id)}
        />
      </div>

      {/* Floating search + controls */}
      <div className="absolute top-3 left-3 right-3 z-[1000] flex flex-col gap-2">
        {/* Search pill with locate button */}
        <div className="flex items-center gap-2 w-full rounded-full bg-white shadow-md px-4 py-2.5 border border-stone-100">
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
          <button
            onClick={locate}
            className={cn(
              "shrink-0 inline-flex items-center justify-center w-7 h-7 rounded-full transition",
              userLat != null
                ? "bg-blue-50 text-blue-700"
                : "text-stone-500 hover:bg-stone-100"
            )}
          >
            <Locate className="w-4 h-4" />
          </button>
        </div>

        {/* Filter chips row */}
        <FilterChips
          tags={tags}
          setTags={setTags}
          onAdvancedFilter={() => setActiveSheet("filter")}
          onOpenNowFilter={() => setActiveSheet("openNow")}
          activeFilterCount={activeFilterCount}
          openAt={openAt}
        />
      </div>

      {/* Bottom-left Map/List toggle */}
      <div className="absolute bottom-6 left-3 z-[1000] inline-flex rounded-full bg-white shadow-md p-1 border border-stone-100">
        <button
          onClick={() => setView("map")}
          className={cn(
            "flex items-center gap-1 px-3 py-1.5 rounded-full text-sm transition",
            view === "map" ? "bg-stone-900 text-white" : "text-stone-600 hover:bg-stone-50"
          )}
        >
          <Map className="w-4 h-4" /> Map
        </button>
        <button
          onClick={() => setView("list")}
          className={cn(
            "flex items-center gap-1 px-3 py-1.5 rounded-full text-sm transition",
            view === "list" ? "bg-stone-900 text-white" : "text-stone-600 hover:bg-stone-50"
          )}
        >
          <List className="w-4 h-4" /> List
        </button>
      </div>

      {/* Open now / date-hour filter sheet */}
      <OpenNowSheet
        open={activeSheet === "openNow"}
        onClose={() => setActiveSheet(null)}
        openAt={openAt}
        setOpenAt={setOpenAt}
      />

      {/* Advanced filter sheet */}
      <AdvancedFilterSheet
        open={activeSheet === "filter"}
        onClose={() => setActiveSheet(null)}
        tags={tags}
        setTags={setTags}
        minOpen={minOpen}
        setMinOpen={setMinOpen}
        onReset={resetFilters}
      />

      {/* Studio detail card overlay */}
      <StudioCardOverlay
        win={selectedWin}
        onClose={() => onPinSelect(null)}
      />

    </div>
  );
}