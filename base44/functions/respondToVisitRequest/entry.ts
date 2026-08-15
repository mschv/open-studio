import { createClientFromRequest } from "npm:@base44/sdk@0.8.40";
import { notifyVisitorVisitResponse } from "../../shared/visitRequests.ts";

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json();
    const { request_id, action } = body;
    if (!request_id || !["accept", "reject"].includes(action)) {
      return Response.json({ error: "request_id and action (accept|reject) required" }, { status: 400 });
    }

    const request = await base44.entities.VisitRequest.get(request_id);
    if (!request) return Response.json({ error: "Request not found" }, { status: 404 });
    if (request.artist_user_id !== user.id) {
      return Response.json({ error: "Not your request" }, { status: 403 });
    }
    if (request.status !== "pending") {
      return Response.json({ error: "Request already responded to" }, { status: 400 });
    }

    const accepted = action === "accept";
    const now = new Date();

    await base44.entities.VisitRequest.update(request_id, {
      status: accepted ? "accepted" : "rejected",
      responded_at: now.toISOString(),
    });

    // On accept, create an availability window for the slot so the map and
    // "open right now" surfaces reflect it (SCHEDULED until the slot starts,
    // LIVE if the slot is active right now).
    if (accepted && request.start_iso && request.end_iso) {
      const opensAt = new Date(request.start_iso);
      const closesAt = new Date(request.end_iso);
      const state = opensAt <= now && closesAt > now ? "LIVE" : "SCHEDULED";
      await base44.entities.AvailabilityWindow.create({
        studio_id: request.studio_id,
        artist_profile_id: request.artist_profile_id,
        artist_user_id: request.artist_user_id,
        artist_name: request.artist_name,
        studio_name: request.studio_name,
        neighborhood: request.neighborhood || "Bushwick",
        approx_lat: request.approx_lat,
        approx_lng: request.approx_lng,
        practice_tags: [],
        opens_at: opensAt.toISOString(),
        closes_at: closesAt.toISOString(),
        state,
        capacity: null,
        visibility: "PUBLIC",
        note: request.note ? `Visit with ${request.visitor_name}` : "",
        closed_at: null,
        notified_count: 0,
        intent_count: 0,
      });
    }

    await notifyVisitorVisitResponse(base44, { ...request, status: accepted ? "accepted" : "rejected" }, accepted);

    return Response.json({ ok: true, status: accepted ? "accepted" : "rejected" });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}