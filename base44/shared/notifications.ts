// Shared helpers for window lifecycle + notification delivery.
// Functions receive the base44 client (created per request) and operate
// cross-user via asServiceRole so notifications reach the right recipients.

export function nowIso() {
  return new Date().toISOString();
}

// Server-authoritative close time. "open" => 4-hour cap (design §6.1).
export function computeClosesAt(durationMinutes) {
  const now = new Date();
  const mins = durationMinutes === "open" ? 240 : Number(durationMinutes);
  return new Date(now.getTime() + mins * 60000).toISOString();
}

// Notify followers that an artist just opened. Returns { followers }.
export async function notifyFollowersOpened(base44, artistProfileId, artistName, window, studio) {
  const follows = await base44.asServiceRole.entities.Follow.filter(
    { artist_profile_id: artistProfileId }, "-created_date", 500
  );
  if (!follows.length) return { followers: 0 };
  const notes = follows.map((f) => ({
    user_id: f.follower_id,
    type: "followed_artist_opened",
    title: `${artistName} just opened their studio`,
    body: window.note
      ? window.note
      : `${studio.name} is open in ${studio.neighborhood || "Bushwick"} for visitors now.`,
    priority: "high",
    related_window_id: window.id,
    related_studio_id: studio.id,
    related_artist_profile_id: artistProfileId,
    read: false,
  }));
  await base44.asServiceRole.entities.Notification.bulkCreate(notes);
  return { followers: follows.length };
}

// Notify en-route visitors that a window closed early. Returns count.
export async function notifyEnRouteVisitors(base44, window) {
  const intents = await base44.asServiceRole.entities.VisitIntent.filter(
    { window_id: window.id, status: "active" }
  );
  if (!intents.length) return 0;
  const notes = intents.map((i) => ({
    user_id: i.visitor_id,
    type: "window_closed",
    title: "Studio closed early",
    body: `${window.studio_name} just closed. Here are other open studios nearby on the map.`,
    priority: "critical",
    related_window_id: window.id,
    related_studio_id: window.studio_id,
    related_artist_profile_id: window.artist_profile_id,
    read: false,
  }));
  await base44.asServiceRole.entities.Notification.bulkCreate(notes);
  await base44.asServiceRole.entities.VisitIntent.updateMany(
    { window_id: window.id, status: "active" },
    { $set: { status: "cancelled" } }
  );
  return intents.length;
}

// Notify the artist that a visitor signaled intent.
export async function notifyArtistIntent(base44, window, intent, visitorName) {
  await base44.asServiceRole.entities.Notification.create({
    user_id: window.artist_user_id,
    type: "intent_received",
    title: "Someone is on the way",
    body: `${visitorName} is heading over — ETA ${intent.eta_minutes} min.`,
    priority: "high",
    related_window_id: window.id,
    related_studio_id: window.studio_id,
    related_artist_profile_id: window.artist_profile_id,
    read: false,
  });
}