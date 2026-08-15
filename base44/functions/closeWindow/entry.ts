import { createClientFromRequest } from "npm:@base44/sdk@0.8.40";
import { nowIso, notifyEnRouteVisitors } from "../../shared/notifications.ts";

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json();
    const { window_id } = body;
    if (!window_id) return Response.json({ error: "window_id required" }, { status: 400 });

    const win = await base44.entities.AvailabilityWindow.get(window_id);
    if (!win || win.artist_user_id !== user.id) {
      return Response.json({ error: "Not your window" }, { status: 403 });
    }
    if (win.state !== "LIVE") return Response.json({ ok: true, already: true });

    await base44.entities.AvailabilityWindow.update(window_id, {
      state: "CLOSED_BY_ARTIST",
      closed_at: nowIso(),
    });

    const notified = await notifyEnRouteVisitors(base44, win);
    return Response.json({ ok: true, notified_visitors: notified });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}