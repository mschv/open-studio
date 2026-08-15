import { createClientFromRequest } from "npm:@base44/sdk@0.8.40";
import { notifyArtistIntent } from "../../shared/notifications.ts";

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json();
    const { window_id, eta_minutes } = body;
    if (!window_id) return Response.json({ error: "window_id required" }, { status: 400 });
    const eta = Number(eta_minutes) || 15;

    const win = await base44.entities.AvailabilityWindow.get(window_id);
    if (!win || win.state !== "LIVE") {
      return Response.json({ error: "This studio is no longer open" }, { status: 400 });
    }
    if (new Date(win.closes_at) <= new Date()) {
      return Response.json({ error: "This studio just closed" }, { status: 400 });
    }

    // Capacity enforcement at intent time (design §9.2)
    if (win.capacity != null) {
      const active = await base44.asServiceRole.entities.VisitIntent.filter({
        window_id, status: "active",
      });
      if (active.length >= win.capacity) {
        return Response.json({ error: "This studio is at capacity right now" }, { status: 409 });
      }
    }

    // Already signaled? Just re-release the address.
    const existing = await base44.asServiceRole.entities.VisitIntent.filter({
      window_id, visitor_id: user.id, status: "active",
    });
    if (existing.length) {
      const access = await base44.asServiceRole.entities.StudioAccess.filter({ studio_id: win.studio_id });
      return Response.json({ intent: existing[0], access: access[0] || null, already: true });
    }

    const visitorName = user.full_name || user.email;
    const intent = await base44.entities.VisitIntent.create({
      window_id,
      studio_id: win.studio_id,
      artist_profile_id: win.artist_profile_id,
      artist_user_id: win.artist_user_id,
      visitor_id: user.id,
      visitor_name: visitorName,
      eta_minutes: eta,
      status: "active",
    });

    // Progressive disclosure: reveal exact address to this visitor
    const accessRecs = await base44.asServiceRole.entities.StudioAccess.filter({ studio_id: win.studio_id });
    let access = accessRecs[0] || null;
    if (access) {
      const revealed = access.revealed_to || [];
      if (!revealed.includes(user.id)) {
        revealed.push(user.id);
        await base44.asServiceRole.entities.StudioAccess.update(access.id, { revealed_to: revealed });
        access.revealed_to = revealed;
      }
    }

    await base44.entities.AvailabilityWindow.update(window_id, {
      intent_count: (win.intent_count || 0) + 1,
    });

    await notifyArtistIntent(base44, win, intent, visitorName);

    return Response.json({
      intent,
      access,
      intent_count: (win.intent_count || 0) + 1,
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}