import { createClientFromRequest } from "npm:@base44/sdk@0.8.40";
import { notifyArtistVisitRequest } from "../../shared/visitRequests.ts";

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json();
    const { studio_id, requested_date, start_time, end_time, start_iso, end_iso, note } = body;
    if (!studio_id || !requested_date || !start_time || !end_time) {
      return Response.json({ error: "studio_id, requested_date, start_time, end_time required" }, { status: 400 });
    }

    const studio = await base44.entities.Studio.get(studio_id);
    if (!studio) return Response.json({ error: "Studio not found" }, { status: 404 });

    const profiles = await base44.entities.ArtistProfile.filter({ user_id: studio.artist_user_id });
    const profile = profiles[0];
    if (!profile) return Response.json({ error: "Artist profile not found" }, { status: 404 });

    const visitorName = user.full_name || user.email;

    const request = await base44.entities.VisitRequest.create({
      studio_id,
      artist_profile_id: profile.id,
      artist_user_id: studio.artist_user_id,
      studio_name: studio.name,
      artist_name: profile.display_name,
      neighborhood: studio.neighborhood || "Bushwick",
      approx_lat: studio.approx_lat,
      approx_lng: studio.approx_lng,
      visitor_id: user.id,
      visitor_name: visitorName,
      requested_date,
      start_time,
      end_time,
      start_iso: start_iso || null,
      end_iso: end_iso || null,
      note: note || "",
      status: "pending",
      responded_at: null,
    });

    await notifyArtistVisitRequest(base44, studio, profile, request, visitorName);

    return Response.json({ request });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}