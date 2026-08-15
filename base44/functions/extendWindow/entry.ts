import { createClientFromRequest } from "npm:@base44/sdk@0.8.40";

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json();
    const { window_id, additional_minutes } = body;
    if (!window_id) return Response.json({ error: "window_id required" }, { status: 400 });
    const add = Number(additional_minutes) || 30;

    const win = await base44.entities.AvailabilityWindow.get(window_id);
    if (!win || win.artist_user_id !== user.id) {
      return Response.json({ error: "Not your window" }, { status: 403 });
    }
    if (win.state !== "LIVE") return Response.json({ error: "Window not live" }, { status: 400 });

    const base = new Date(win.closes_at) > new Date() ? new Date(win.closes_at) : new Date();
    const newCloses = new Date(base.getTime() + add * 60000).toISOString();
    await base44.entities.AvailabilityWindow.update(window_id, { closes_at: newCloses });
    return Response.json({ ok: true, closes_at: newCloses });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}