// Shared helpers for the studio visit-request flow.
// Functions receive the base44 client (created per request) and operate
// cross-user via asServiceRole so notifications reach the right recipient.

// Notify the artist that a visit request was received.
export async function notifyArtistVisitRequest(base44, studio, profile, request, visitorName) {
  const when = `${request.requested_date} · ${request.start_time}–${request.end_time}`;
  await base44.asServiceRole.entities.Notification.create({
    user_id: request.artist_user_id,
    type: "intent_received",
    title: "New studio visit request",
    body: request.note
      ? `${visitorName} wants to visit ${studio.name} on ${when}: "${request.note}"`
      : `${visitorName} wants to visit ${studio.name} on ${when}.`,
    priority: "high",
    related_studio_id: studio.id,
    related_artist_profile_id: profile.id,
    read: false,
  });
}

// Notify the visitor of the artist's decision.
export async function notifyVisitorVisitResponse(base44, request, accepted) {
  const when = `${request.requested_date} · ${request.start_time}–${request.end_time}`;
  if (accepted) {
    await base44.asServiceRole.entities.Notification.create({
      user_id: request.visitor_id,
      type: "followed_artist_opened",
      title: `${request.artist_name} accepted your visit`,
      body: `Your visit to ${request.studio_name} on ${when} is confirmed. It's been added to your tour plan.`,
      priority: "high",
      related_studio_id: request.studio_id,
      related_artist_profile_id: request.artist_profile_id,
      read: false,
    });
  } else {
    await base44.asServiceRole.entities.Notification.create({
      user_id: request.visitor_id,
      type: "window_closed",
      title: `${request.artist_name} can't open then`,
      body: `${request.artist_name} is busy ${when} and can't open the studio. Try requesting another time.`,
      priority: "normal",
      related_studio_id: request.studio_id,
      related_artist_profile_id: request.artist_profile_id,
      read: false,
    });
  }
}