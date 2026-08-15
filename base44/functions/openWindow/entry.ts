import { createClientFromRequest } from "npm:@base44/sdk@0.8.40";
import { nowIso, computeClosesAt, notifyFollowersOpened } from "../../shared/notifications.ts";

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json();
    const { studio_id, duration_minutes, capacity, visibility, note } = body;
    if (!studio_id) return Response.json({ error: "studio_id required" }, { status: 400 });
    const dur = duration_minutes === undefined ? 60 : duration_minutes;

    const studio = await base44.entities.Studio.get(studio_id);
    if (!studio || studio.artist_user_id !== user.id) {
      return Response.json({ error: "Not your studio" }, { status: 403 });
    }

    const profiles = await base44.entities.ArtistProfile.filter({ user_id: user.id });
    const profile = profiles[0];
    if (!profile) return Response.json({ error: "Create your artist profile first" }, { status: 400 });

    const opensAt = nowIso();
    const closesAt = computeClosesAt(dur);

    const window = await base44.entities.AvailabilityWindow.create({
      studio_id,
      artist_profile_id: profile.id,
      artist_user_id: user.id,
      artist_name: profile.display_name,
      studio_name: studio.name,
      studio_cover_image: studio.cover_image || null,
      neighborhood: studio.neighborhood || "Bushwick",
      approx_lat: studio.approx_lat,
      approx_lng: studio.approx_lng,
      practice_tags: profile.practice_tags || [],
      opens_at: opensAt,
      closes_at: closesAt,
      state: "LIVE",
      capacity: capacity ?? studio.default_capacity ?? null,
      visibility: visibility || "PUBLIC",
      note: note || "",
      closed_at: null,
      notified_count: 0,
      intent_count: 0,
    });

    const counts = await notifyFollowersOpened(base44, profile.id, profile.display_name, window, studio);
    await base44.entities.AvailabilityWindow.update(window.id, { notified_count: counts.followers });

    return Response.json({ window, notified_followers: counts.followers });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}