import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { X, MapPin, Footprints, Users } from "lucide-react";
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

export default function StudioBottomSheet({ studio, onClose }) {
  const [lastStudio, setLastStudio] = useState(studio);

  useEffect(() => {
    if (studio) setLastStudio(studio);
  }, [studio]);

  const display = studio || lastStudio;
  const isOpen = !!studio;
  const mins = display ? minutesRemaining(display) : 0;
  const color = timeColor(mins);
  const statusText = mins <= 15 ? "Closing soon" : `Open · ${formatCountdown(mins)} left`;

  return (
    <>
      <motion.div
        initial={false}
        animate={{ opacity: isOpen ? 1 : 0 }}
        transition={{ duration: 0.2 }}
        onClick={onClose}
        className="absolute inset-0 bg-black/20 z-[1100]"
        style={{ pointerEvents: isOpen ? "auto" : "none" }}
      />
      <motion.div
        initial={false}
        animate={{ y: isOpen ? 0 : "100%" }}
        transition={{ type: "spring", damping: 30, stiffness: 300 }}
        className="absolute bottom-0 left-0 right-0 z-[1101] bg-white rounded-t-2xl shadow-2xl max-h-[45%] flex flex-col"
      >
        {display && (
          <>
            <div className="flex justify-center pt-2 pb-1 shrink-0">
              <div className="w-10 h-1 rounded-full bg-stone-300" />
            </div>
            <button
              onClick={onClose}
              className="absolute top-2 right-3 w-7 h-7 rounded-full bg-stone-100 grid place-items-center text-stone-500 hover:bg-stone-200"
            >
              <X className="w-4 h-4" />
            </button>
            <div className="overflow-y-auto flex-1 px-4 pb-4">
              <div className="relative h-32 rounded-xl overflow-hidden bg-stone-100 mb-3">
                <img
                  src={display.studio_cover_image || stockFor(display)}
                  alt={display.studio_name}
                  className="w-full h-full object-cover"
                />
                <span
                  className="absolute top-2 left-2 px-2.5 py-1 rounded-full text-xs font-semibold text-white"
                  style={{ backgroundColor: color }}
                >
                  {statusText}
                </span>
              </div>
              <h2 className="text-lg font-bold text-stone-900">{display.studio_name}</h2>
              <p className="text-sm text-stone-500">{display.artist_name}</p>
              <div className="mt-1.5 flex items-center gap-3 flex-wrap text-xs text-stone-500">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5" />
                  {display.neighborhood || "Bushwick"}
                </span>
                {display._walkMin != null && (
                  <span className="inline-flex items-center gap-1">
                    <Footprints className="w-3.5 h-3.5" />
                    {display._walkMin} min walk
                  </span>
                )}
                {display.intent_count > 0 && (
                  <span className="inline-flex items-center gap-1">
                    <Users className="w-3.5 h-3.5" />
                    {display.intent_count} heading over
                  </span>
                )}
              </div>
              {display.note && (
                <p className="mt-2 text-sm text-stone-600 italic">"{display.note}"</p>
              )}
              {display.practice_tags?.length > 0 && (
                <div className="mt-2 flex gap-1.5 flex-wrap">
                  {display.practice_tags.map((t) => (
                    <span
                      key={t}
                      className="px-2 py-0.5 rounded-full bg-stone-100 text-stone-600 text-xs capitalize"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              )}
              <Link
                to={`/studio/${display.studio_id}`}
                className="mt-3 block text-center rounded-xl bg-stone-900 text-white py-3 font-semibold hover:bg-stone-700 transition"
              >
                View studio
              </Link>
            </div>
          </>
        )}
      </motion.div>
    </>
  );
}