import { useEffect, useMemo } from "react";
import { MapContainer, TileLayer, CircleMarker, Tooltip, useMap, ZoomControl } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { minutesRemaining, timeColor } from "@/lib/studio";

function StudioMarker({ win, isSelected, onSelect }) {
  const mins = minutesRemaining(win);
  const color = timeColor(mins);

  return (
    <CircleMarker
      center={[win.approx_lat, win.approx_lng]}
      radius={isSelected ? 14 : 10}
      pathOptions={{
        color,
        fillColor: color,
        fillOpacity: isSelected ? 0.55 : 0.4,
        weight: isSelected ? 3 : 2,
      }}
      eventHandlers={{ click: () => onSelect && onSelect(win) }}
    >
      <Tooltip permanent direction="right" offset={[8, 0]} className="studio-pin-label">
        {win.studio_name}
      </Tooltip>
    </CircleMarker>
  );
}

const BUSHWICK = [40.6958, -73.9171];

function FitToMarkers({ points, user }) {
  const map = useMap();
  useEffect(() => {
    if (!points.length && !user) return;
    const all = [...points, ...(user ? [user] : [])];
    const lats = all.map((p) => p[0]);
    const lngs = all.map((p) => p[1]);
    const minLat = Math.min(...lats), maxLat = Math.max(...lats);
    const minLng = Math.min(...lngs), maxLng = Math.max(...lngs);
    const pad = 0.004;
    map.fitBounds(
      [
        [minLat - pad, minLng - pad],
        [maxLat + pad, maxLng + pad],
      ],
      { animate: true }
    );
  }, [points.length, user]);
  return null;
}

export default function LiveMap({ windows = [], userLat, userLng, onSelect, selectedId }) {
  const points = useMemo(
    () => windows.map((w) => [w.approx_lat, w.approx_lng]),
    [windows]
  );
  const user = userLat != null ? [userLat, userLng] : null;

  return (
    <MapContainer
      center={BUSHWICK}
      zoom={14}
      scrollWheelZoom
      zoomControl={false}
      className="w-full h-full min-h-[320px] z-0"
      style={{ background: "#eef0ee" }}
    >
      <TileLayer
        url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
        attribution='&copy; OpenStreetMap &copy; CARTO'
      />
      <FitToMarkers points={points} user={user} />

      {windows.map((w) => (
        <StudioMarker
          key={w.id}
          win={w}
          isSelected={selectedId === w.id}
          onSelect={onSelect}
        />
      ))}

      {user && (
        <CircleMarker
          center={user}
          radius={7}
          pathOptions={{ color: "#2563eb", fillColor: "#2563eb", fillOpacity: 0.5, weight: 2 }}
        >
          <Tooltip direction="top" offset={[0, -8]}>
            You are here
          </Tooltip>
        </CircleMarker>
      )}

      {!selectedId && <ZoomControl position="bottomright" />}
    </MapContainer>
  );
}