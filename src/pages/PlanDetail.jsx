import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import {
  MapContainer,
  TileLayer,
  CircleMarker,
  Tooltip,
  Popup,
  Polyline,
  useMap,
  ZoomControl,
} from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { ArrowLeft, Clock, Users, Tag, MapPin } from "lucide-react";
import { cn } from "@/lib/utils";

const BUSHWICK = [40.6958, -73.9171];

function FitToRoute({ points }) {
  const map = useMap();
  useEffect(() => {
    if (!points.length) return;
    const lats = points.map((p) => p[0]);
    const lngs = points.map((p) => p[1]);
    const minLat = Math.min(...lats),
      maxLat = Math.max(...lats);
    const minLng = Math.min(...lngs),
      maxLng = Math.max(...lngs);
    const pad = 0.003;
    map.fitBounds(
      [
        [minLat - pad, minLng - pad],
        [maxLat + pad, maxLng + pad],
      ],
      { animate: true }
    );
  }, [points.length]);
  return null;
}

export default function PlanDetail() {
  const { id } = useParams();
  const [plan, setPlan] = useState(null);
  const [studios, setStudios] = useState([]);
  const [profiles, setProfiles] = useState({});
  const [selectedIdx, setSelectedIdx] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const p = await base44.entities.Plan.get(id);
        if (!active) return;
        setPlan(p);
        const ids = p.studio_ids || [];
        const loaded = [];
        const profMap = {};
        await Promise.all(
          ids.map(async (sid) => {
            try {
              const s = await base44.entities.Studio.get(sid);
              loaded.push(s);
              if (s.artist_profile_id) {
                try {
                  const prof = await base44.entities.ArtistProfile.get(s.artist_profile_id);
                  profMap[s.id] = prof;
                } catch { /* ignore */ }
              }
            } catch { /* ignore */ }
          })
        );
        if (!active) return;
        // preserve order from studio_ids
        const ordered = ids
          .map((sid) => loaded.find((s) => s.id === sid))
          .filter(Boolean);
        setStudios(ordered);
        setProfiles(profMap);
      } catch {
        /* ignore */
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [id]);

  if (loading)
    return <div className="max-w-3xl mx-auto px-4 py-16 text-stone-400">Loading…</div>;
  if (!plan)
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <p className="text-stone-500">This plan could not be found.</p>
        <Link to="/my-profile" className="text-stone-900 underline mt-2 inline-block">
          Back to profile
        </Link>
      </div>
    );

  const points = studios
    .filter((s) => s.approx_lat && s.approx_lng)
    .map((s) => [s.approx_lat, s.approx_lng]);
  const routePositions = points;

  const fmtDate = (d) =>
    new Date(d).toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
    });
  const fmtTime = (d) =>
    new Date(d).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });

  return (
    <div className="max-w-3xl mx-auto px-4 py-6">
      <Link
        to="/my-profile"
        className="inline-flex items-center gap-1.5 text-sm text-stone-500 hover:text-stone-900 mb-4"
      >
        <ArrowLeft className="w-4 h-4" /> Back to profile
      </Link>

      <div className="mb-4">
        <p className="text-xs font-medium text-stone-400 uppercase tracking-wide">
          {fmtDate(plan.scheduled_date)} · {fmtTime(plan.scheduled_date)}
        </p>
        <h1 className="text-2xl font-semibold tracking-tight text-stone-900 mt-1">
          {plan.title}
        </h1>
      </div>

      {/* Map */}
      <div className="rounded-2xl overflow-hidden border border-stone-200 bg-stone-100">
        <MapContainer
          center={BUSHWICK}
          zoom={14}
          scrollWheelZoom
          zoomControl={false}
          className="w-full h-[420px] z-0"
          style={{ background: "#eef0ee" }}
        >
          <TileLayer
            url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
            attribution="&copy; OpenStreetMap &copy; CARTO"
          />
          <FitToRoute points={points} />

          {routePositions.length > 1 && (
            <Polyline
              positions={routePositions}
              pathOptions={{ color: "#1c1917", weight: 3, dashArray: "6 8", opacity: 0.7 }}
            />
          )}

          {studios.map((s, i) => {
            if (!s.approx_lat || !s.approx_lng) return null;
            const isSelected = selectedIdx === i;
            return (
              <CircleMarker
                key={s.id}
                center={[s.approx_lat, s.approx_lng]}
                radius={isSelected ? 15 : 11}
                pathOptions={{
                  color: "#1c1917",
                  fillColor: isSelected ? "#1c1917" : "#ffffff",
                  fillOpacity: isSelected ? 0.85 : 0.9,
                  weight: 2,
                }}
                eventHandlers={{ click: () => setSelectedIdx(i) }}
              >
                <Tooltip permanent direction="top" offset={[0, -10]} className="studio-pin-label">
                  {i + 1}. {s.name}
                </Tooltip>
                <Popup className="studio-popup">
                  <div className="w-52">
                    <div className="flex items-center gap-2">
                      <span className="w-6 h-6 rounded-full bg-stone-900 text-white text-xs font-medium grid place-items-center">
                        {i + 1}
                      </span>
                      <h3 className="font-semibold text-stone-900 text-sm">{s.name}</h3>
                    </div>
                    {(profiles[s.id]?.display_name || s.artist_name) && (
                      <p className="text-xs text-stone-500 mt-1 ml-8">
                        {profiles[s.id]?.display_name || s.artist_name}
                      </p>
                    )}
                    <p className="text-xs text-stone-500 mt-2 flex items-center gap-1">
                      <MapPin className="w-3 h-3" /> {s.neighborhood || "Bushwick"}, Brooklyn
                    </p>
                    {profiles[s.id]?.practice_tags?.length > 0 && (
                      <p className="text-xs text-stone-600 mt-1 capitalize">
                        {profiles[s.id].practice_tags.join(", ")}
                      </p>
                    )}
                    <Link
                      to={`/studio/${s.id}`}
                      className="mt-3 inline-flex items-center justify-center w-full rounded-full bg-stone-900 text-white text-xs font-medium py-2 hover:bg-stone-800"
                    >
                      View studio
                    </Link>
                  </div>
                </Popup>
              </CircleMarker>
            );
          })}

          <ZoomControl position="bottomright" />
        </MapContainer>
      </div>

      {/* Selected stop detail */}
      {selectedIdx != null && studios[selectedIdx] ? (
        <StopDetail
          studio={studios[selectedIdx]}
          profile={profiles[studios[selectedIdx].id]}
          index={selectedIdx}
          planDate={plan.scheduled_date}
          onClose={() => setSelectedIdx(null)}
        />
      ) : (
        <p className="mt-4 text-sm text-stone-500 text-center">
          Tap a pin on the map to see stop details.
        </p>
      )}

      {/* Itinerary list */}
      <div className="mt-6">
        <h2 className="font-semibold text-stone-900 mb-3">Itinerary</h2>
        <div className="space-y-2">
          {studios.map((s, i) => {
            const isSelected = selectedIdx === i;
            return (
              <button
                key={s.id}
                onClick={() => setSelectedIdx(i)}
                className={cn(
                  "w-full flex items-center gap-3 rounded-xl border p-3 text-left transition",
                  isSelected
                    ? "border-stone-900 bg-stone-50"
                    : "border-stone-200 bg-white hover:bg-stone-50"
                )}
              >
                <span className="w-7 h-7 rounded-full bg-stone-900 text-white text-sm font-medium grid place-items-center shrink-0">
                  {i + 1}
                </span>
                <div className="min-w-0">
                  <p className="font-medium text-stone-900 truncate">{s.name}</p>
                  <p className="text-sm text-stone-500 truncate">
                    {profiles[s.id]?.display_name || s.artist_name}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function StopDetail({ studio, profile, index, planDate, onClose }) {
  const capacity = studio.default_capacity;
  const tags = profile?.practice_tags || [];
  return (
    <div className="mt-4 rounded-2xl border border-stone-300 bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-stone-900 text-white text-xs font-medium grid place-items-center">
              {index + 1}
            </span>
            <h3 className="font-semibold text-stone-900">{studio.name}</h3>
          </div>
          {profile && (
            <Link to={`/artist/${profile.id}`} className="text-sm text-stone-500 hover:underline ml-8">
              {profile.display_name}
            </Link>
          )}
        </div>
        <button onClick={onClose} className="text-stone-400 hover:text-stone-700 text-sm">
          ✕
        </button>
      </div>

      <div className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="flex items-center gap-2 text-sm text-stone-700">
          <Clock className="w-4 h-4 text-stone-400" />
          {new Date(planDate).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}
        </div>
        <div className="flex items-center gap-2 text-sm text-stone-700">
          <Users className="w-4 h-4 text-stone-400" />
          {capacity ? `Up to ${capacity} people` : "Unlimited"}
        </div>
        <div className="flex items-start gap-2 text-sm text-stone-700">
          <Tag className="w-4 h-4 text-stone-400 mt-0.5" />
          <span className="capitalize">{tags.length ? tags.join(", ") : "—"}</span>
        </div>
      </div>

      {studio.address_line && (
        <div className="mt-3 flex items-center gap-2 text-sm text-stone-600">
          <MapPin className="w-4 h-4 text-stone-400" />
          {studio.address_line}
        </div>
      )}
    </div>
  );
}