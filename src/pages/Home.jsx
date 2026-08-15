import { useEffect, useMemo, useState } from "react";
import { base44 } from "@/api/base44Client";
import { isWindowLive, rankWindows } from "@/lib/studio";
import { useNow } from "@/hooks/useNow";
import MapView from "@/components/map/MapView";
import ListView from "@/components/map/ListView";
import StudioBottomSheet from "@/components/map/StudioBottomSheet";

export default function Home() {
  useNow(20000);
  const [windows, setWindows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState(null);
  const [view, setView] = useState("map");
  const [userLat, setUserLat] = useState(null);
  const [userLng, setUserLng] = useState(null);
  const [locating, setLocating] = useState(false);
  const [tags, setTags] = useState([]);
  const [minOpen, setMinOpen] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeSheet, setActiveSheet] = useState(null); // null | 'filter' | 'openNow'
  const [openAt, setOpenAt] = useState(null);

  const loadWindows = async () => {
    try {
      const list = await base44.entities.AvailabilityWindow.filter(
        { state: { $in: ["LIVE", "SCHEDULED"] } },
        "-opens_at",
        300
      );
      setWindows(list);
    } catch {
      /* ignore */
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadWindows();
    const unsub = base44.entities.AvailabilityWindow.subscribe((event) => {
      setWindows((prev) => {
        if (event.type === "delete") return prev.filter((w) => w.id !== event.id);
        const idx = prev.findIndex((w) => w.id === event.id);
        const next = [...prev];
        if (idx >= 0) next[idx] = { ...next[idx], ...event.data };
        else next.push(event.data);
        return next;
      });
    });
    return unsub;
  }, []);

  const live = useMemo(
    () =>
      windows
        .filter((w) => {
          if (openAt) {
            const t = openAt.getTime();
            return new Date(w.opens_at).getTime() <= t && new Date(w.closes_at).getTime() > t;
          }
          return isWindowLive(w);
        })
        .filter((w) => (!openAt && minOpen ? minutesLeft(w) >= minOpen : true))
        .filter((w) => (tags.length ? tags.every((t) => w.practice_tags?.includes(t)) : true))
        .filter((w) => {
          if (!searchQuery) return true;
          const q = searchQuery.toLowerCase();
          return (
            w.studio_name?.toLowerCase().includes(q) ||
            w.artist_name?.toLowerCase().includes(q) ||
            w.practice_tags?.some((t) => t.toLowerCase().includes(q))
          );
        }),
    [windows, minOpen, tags, searchQuery, openAt]
  );

  const ranked = useMemo(() => rankWindows(live, userLat, userLng), [live, userLat, userLng]);
  const selected = ranked.find((w) => w.id === selectedId);

  const handlePinSelect = (id) => {
    setSelectedId(id);
  };

  const locate = () => {
    setLocating(true);
    navigator.geolocation?.getCurrentPosition(
      (pos) => {
        setUserLat(pos.coords.latitude);
        setUserLng(pos.coords.longitude);
        setLocating(false);
      },
      () => setLocating(false),
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  return (
    <div className="relative w-full h-[calc(100dvh-4rem)] overflow-hidden">
      {view === "map" ? (
        <MapView
          ranked={ranked}
          userLat={userLat}
          userLng={userLng}
          view={view}
          setView={setView}
          selectedId={selectedId}
          onPinSelect={handlePinSelect}
          activeSheet={activeSheet}
          setActiveSheet={setActiveSheet}
          tags={tags}
          setTags={setTags}
          minOpen={minOpen}
          setMinOpen={setMinOpen}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          locate={locate}
          locating={locating}
          openAt={openAt}
          setOpenAt={setOpenAt}
        />
      ) : (
        <ListView
          ranked={ranked}
          loading={loading}
          userLat={userLat}
          userLng={userLng}
          selectedId={selectedId}
          onSelect={(id) => setSelectedId(id)}
          setView={setView}
          tags={tags}
          setTags={setTags}
          minOpen={minOpen}
          setMinOpen={setMinOpen}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          activeSheet={activeSheet}
          setActiveSheet={setActiveSheet}
          openAt={openAt}
          setOpenAt={setOpenAt}
        />
      )}
    </div>
  );
}

function minutesLeft(w) {
  return Math.max(0, Math.round((new Date(w.closes_at) - new Date()) / 60000));
}