import { MapPin, Footprints, Users } from "lucide-react";
import { minutesRemaining, formatCountdown, timeColor } from "@/lib/studio";

const STOCK_BY_TAG = {
  ceramics: "https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?w=600&q=80",
  painting: "https://images.unsplash.com/photo-1459908676235-d5f02a50184b?w=600&q=80",
  printmaking: "https://images.unsplash.com/photo-1456456496250-d5e7c0a9b44d?w=600&q=80",
  sculpture: "https://images.unsplash.com/photo-1554188248-986adbb73be4?w=600&q=80",
  photography: "https://images.unsplash.com/photo-1452780212940-6f5c0d14d848?w=600&q=80",
  textiles: "https://images.unsplash.com/photo-1528459801416-a9e53bbf4e17?w=600&q=80",
  "mixed media": "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=600&q=80",
  drawing: "https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=600&q=80",
};

const DEFAULT_STOCK = "https://images.unsplash.com/photo-1452860606245-08befc0ff44b?w=600&q=80";

function stockFor(win) {
  const tag = (win.practice_tags || []).find((t) => STOCK_BY_TAG[t]);
  return tag ? STOCK_BY_TAG[tag] : DEFAULT_STOCK;
}

export default function StudioListItem({ win, userLat, userLng, selected, onSelect }) {
  const mins = minutesRemaining(win);
  const color = timeColor(mins);
  const statusText = mins <= 15 ? "Closing soon" : `Open · ${formatCountdown(mins)} left`;

  return (
    <button
      onClick={onSelect}
      className={`block w-full text-left rounded-2xl border bg-white overflow-hidden transition hover:shadow-md ${
        selected ? "border-stone-900 ring-1 ring-stone-900" : "border-stone-200"
      }`}
    >
      <div className="relative h-44 bg-stone-100">
        <img
          src={win.studio_cover_image || stockFor(win)}
          alt={win.studio_name}
          className="w-full h-full object-cover"
          loading="lazy"
        />
        <span
          className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-xs font-semibold text-white shadow-sm"
          style={{ backgroundColor: color }}
        >
          {statusText}
        </span>
      </div>
      <div className="p-3">
        <h3 className="font-bold text-stone-900 truncate">{win.studio_name}</h3>
        <p className="text-sm text-stone-500 truncate">{win.artist_name}</p>
        <div className="mt-1.5 flex items-center gap-3 flex-wrap text-xs text-stone-500">
          <span className="inline-flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5" />
            {win.neighborhood || "Bushwick"}
          </span>
          {win._walkMin != null && userLat != null && (
            <span className="inline-flex items-center gap-1">
              <Footprints className="w-3.5 h-3.5" />
              {win._walkMin} min walk
            </span>
          )}
          {win.intent_count > 0 && (
            <span className="inline-flex items-center gap-1">
              <Users className="w-3.5 h-3.5" />
              {win.intent_count} heading over
            </span>
          )}
        </div>
        {win.practice_tags?.length > 0 && (
          <div className="mt-2 flex gap-1.5 flex-wrap">
            {win.practice_tags.slice(0, 3).map((t) => (
              <span
                key={t}
                className="px-2 py-0.5 rounded-full bg-stone-100 text-stone-600 text-xs capitalize"
              >
                {t}
              </span>
            ))}
          </div>
        )}
      </div>
    </button>
  );
}