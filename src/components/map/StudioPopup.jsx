import { Popup } from "react-leaflet";
import { Link } from "react-router-dom";
import { MapPin } from "lucide-react";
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

export default function StudioPopup({ win }) {
  const mins = minutesRemaining(win);
  const color = timeColor(mins);
  const statusText = mins <= 15 ? "Closing soon" : `Open · ${formatCountdown(mins)} left`;

  return (
    <Popup className="studio-popup" closeButton={false} autoPan={false}>
      <div className="w-[200px] -m-1">
        <div className="relative h-20 rounded-lg overflow-hidden bg-stone-100">
          <img
            src={win.studio_cover_image || stockFor(win)}
            alt={win.studio_name}
            className="w-full h-full object-cover"
          />
          <span
            className="absolute top-1.5 left-1.5 px-2 py-0.5 rounded-full text-[10px] font-semibold text-white"
            style={{ backgroundColor: color }}
          >
            {statusText}
          </span>
        </div>
        <h3 className="mt-1.5 font-bold text-stone-900 text-sm leading-tight truncate">
          {win.studio_name}
        </h3>
        <p className="text-xs text-stone-500 truncate">{win.artist_name}</p>
        <div className="mt-0.5 flex items-center gap-1 text-[10px] text-stone-500">
          <MapPin className="w-3 h-3" />
          {win.neighborhood || "Bushwick"}
        </div>
        <Link
          to={`/studio/${win.studio_id}`}
          className="mt-2 block text-center rounded-lg bg-stone-900 py-1.5 text-xs font-semibold hover:bg-stone-700"
          style={{ color: "#ffffff" }}
        >
          View studio
        </Link>
      </div>
    </Popup>
  );
}