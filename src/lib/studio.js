// Shared client-side helpers for window lifecycle, geo, and ranking.

export function isWindowLive(win) {
  const now = new Date();
  const opens = new Date(win.opens_at);
  const closes = new Date(win.closes_at);
  if (win.state === "LIVE") return closes > now;
  // A scheduled (accepted visit) window counts as live once its slot starts.
  if (win.state === "SCHEDULED") return opens <= now && closes > now;
  return false;
}

export function minutesRemaining(win) {
  return Math.max(0, Math.round((new Date(win.closes_at) - new Date()) / 60000));
}

export function isOpenForAtLeast(win, mins) {
  return minutesRemaining(win) >= mins;
}

// Haversine distance in meters
export function distanceMeters(lat1, lng1, lat2, lng2) {
  const R = 6371000;
  const toRad = (d) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

// Walking time estimate at ~80m/min (design §6.2 v1 approximation)
export function walkingMinutes(distMeters) {
  return Math.max(1, Math.round(distMeters / 80));
}

// Fuzz exact coords to a block-level approximate pin (~120m offset)
export function fuzzLocation(lat, lng, jitter = 0.0012) {
  return {
    lat: lat + (Math.random() - 0.5) * 2 * jitter,
    lng: lng + (Math.random() - 0.5) * 2 * jitter,
  };
}

// Rank windows: reachability + remaining time, de-rank unreachable.
export function rankWindows(windows, userLat, userLng) {
  return windows
    .map((w) => {
      const dist =
        userLat != null ? distanceMeters(userLat, userLng, w.approx_lat, w.approx_lng) : 0;
      const walkMin = walkingMinutes(dist);
      const remain = minutesRemaining(w);
      const unreachable = walkMin + 3 > remain ? 1000 : 0;
      const score = remain - walkMin - unreachable;
      return { ...w, _dist: dist, _walkMin: walkMin, _remain: remain, _score: score };
    })
    .sort((a, b) => b._score - a._score);
}

export function formatCountdown(mins) {
  if (mins <= 0) return "closing";
  if (mins < 60) return `${mins} min`;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return m ? `${h}h ${m}m` : `${h}h`;
}

// Time-left color for map pins and badges
export function timeColor(mins) {
  if (mins <= 15) return "#e0584b";
  if (mins <= 30) return "#e0a04b";
  return "#3fae7a";
}

export const PRACTICE_TAGS = [
  "painting",
  "ceramics",
  "printmaking",
  "sculpture",
  "photography",
  "textiles",
  "drawing",
  "mixed media",
  "installation",
  "digital",
];

export const DURATION_PRESETS = [
  { label: "30 min", value: 30 },
  { label: "1 hr", value: 60 },
  { label: "2 hr", value: 120 },
  { label: "Open-ended", value: "open" },
];