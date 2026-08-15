import { Link } from "react-router-dom";
import { MapPin, X } from "lucide-react";
import { minutesRemaining, formatCountdown, timeColor } from "@/lib/studio";

const STOCK_BY_TAG = {
  ceramics: "https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?w=400&q=80",
  painting: "https://images.unsplash.com/photo-1459908676235-d5f02a50184b?w=400&q=80",
  printmaking: "https://images.unsplash.com/photo-1456456496250-d5e7c0a9b44d?w=400&q=80",
  sculpture: "https://images.unsplash.com/photo-1554188248-986adbb73be4?w=400&q=80",
  photography: "https://images.unsplash.com/photo-1452780212940-6f5c0d14d848?w=400&q=80",
  textiles: "https://images.unsplash.com/photo-1528459801416-a9e53bbf4e17?w=400&q=80",
  "mixed media": "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=400&q=80",
  drawing: "https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=400&q=80",
};
const DEFAULT_STOCK = "https://images.unsplash.com/photo-1452860606245-08befc0ff44b?w=400&q=80";

function stockFor(win) {
  const tag = (win.practice_tags || []).find((t) => STOCK_BY_TAG[t]);
  return tag ? STOCK_BY_TAG[tag] : DEFAULT_STOCK;
}

export default function StudioCardOverlay({ win, onClose }) {
  if (!win) return null;

  const mins = minutesRemaining(win);
  const color = timeColor(mins);
  const statusText = mins <= 15 ? "Closing soon" : `Open · ${formatCountdown(mins)} left`;

  return (
    <>
      {/* Backdrop */}
      <div
        className="absolute inset-0 z-[1500] bg-black/50"
        onClick={onClose}
      />
      {/* Card */}
      <div className="absolute left-3 right-3 top-1/2 -translate-y-1/2 z-[1600]">
        <div className="relative rounded-2xl bg-white shadow-2xl overflow-hidden mx-auto max-w-[320px]">
          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute top-2 right-2 z-10 w-7 h-7 rounded-full bg-black/40 grid place-items-center text-white hover:bg-black/60"
          >
            <X className="w-4 h-4" />
          </button>

          {/* Cover image */}
          <div className="relative h-32 bg-stone-100">
            <img
              src={win.studio_cover_image || stockFor(win)}
              alt={win.studio_name}
              className="w-full h-full object-cover"
            />
            <span
              className="absolute top-2 left-2 px-2 py-0.5 rounded-full text-[10px] font-semibold text-white"
              style={{ backgroundColor: color }}
            >
              {statusText}
            </span>
          </div>

          {/* Details */}
          <div className="p-3">
            <h3 className="font-bold text-stone-900 text-base leading-tight truncate">
              {win.studio_name}
            </h3>
            <p className="text-sm text-stone-500 truncate">{win.artist_name}</p>
            <div className="mt-1 flex items-center gap-1 text-xs text-stone-500">
              <MapPin className="w-3 h-3" />
              {win.neighborhood || "Bushwick"}
            </div>
            <Link
              to={`/studio/${win.studio_id}`}
              className="mt-3 block text-center rounded-lg bg-stone-900 py-2.5 text-sm font-semibold hover:bg-stone-700"
              style={{ color: "#ffffff" }}
            >
              View studio
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}