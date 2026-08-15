import { createClientFromRequest } from "npm:@base44/sdk@0.8.40";
import { nowIso } from "../../shared/notifications.ts";

// Sends a chat message in a per-artist conversation thread.
// - Visitor starting a new/reusing a thread: pass artist_user_id + artist_profile_id (+ artist_name).
// - Replying in an existing thread: pass conversation_id (works for either participant).
// Creates the message, updates the conversation's last-message fields + recipient unread,
// and drops a Notification for the recipient so the bell badge fires.
export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json();
    const { conversation_id, artist_user_id, artist_profile_id, artist_name, text } = body;
    const trimmed = (text || "").trim();
    if (!trimmed) return Response.json({ error: "Message text required" }, { status: 400 });

    const senderName = user.full_name || user.email;
    let conversation;

    if (conversation_id) {
      conversation = await base44.entities.Conversation.get(conversation_id);
      if (!conversation) return Response.json({ error: "Conversation not found" }, { status: 404 });
      const isParticipant =
        conversation.artist_user_id === user.id || conversation.visitor_id === user.id;
      if (!isParticipant) return Response.json({ error: "Not your conversation" }, { status: 403 });
    } else {
      if (!artist_user_id || !artist_profile_id)
        return Response.json({ error: "artist_user_id and artist_profile_id required" }, { status: 400 });
      if (artist_user_id === user.id)
        return Response.json({ error: "Can't message yourself" }, { status: 400 });
      const existing = await base44.entities.Conversation.filter({
        artist_user_id,
        visitor_id: user.id,
      });
      conversation = existing[0];
      if (!conversation) {
        conversation = await base44.entities.Conversation.create({
          artist_user_id,
          artist_profile_id,
          artist_name: artist_name || "",
          visitor_id: user.id,
          visitor_name: senderName,
          last_message_at: nowIso(),
          last_message_preview: "",
          last_message_by: "visitor",
          visitor_unread: 0,
          artist_unread: 0,
        });
      }
    }

    const isArtistSender = conversation.artist_user_id === user.id;
    const senderRole = isArtistSender ? "artist" : "visitor";
    const recipientId = isArtistSender ? conversation.visitor_id : conversation.artist_user_id;

    const message = await base44.entities.Message.create({
      conversation_id: conversation.id,
      artist_user_id: conversation.artist_user_id,
      visitor_id: conversation.visitor_id,
      sender_id: user.id,
      sender_name: senderName,
      sender_role: senderRole,
      body: trimmed,
    });

    const unreadField = isArtistSender ? "visitor_unread" : "artist_unread";
    const nextUnread = (isArtistSender ? conversation.visitor_unread : conversation.artist_unread || 0) + 1;

    await base44.entities.Conversation.update(conversation.id, {
      last_message_at: nowIso(),
      last_message_preview: trimmed.slice(0, 120),
      last_message_by: senderRole,
      [unreadField]: nextUnread,
    });

    // NOTE: reusing the existing "intent_received" type because adding a
    // dedicated "message_received" enum value to the Notification entity
    // requires a change on the main branch (branches can't alter existing
    // field definitions). The Notifications UI keys off title/body, not type,
    // so this displays correctly; switch to "message_received" once that
    // enum value is added on main.
    await base44.asServiceRole.entities.Notification.create({
      user_id: recipientId,
      type: "intent_received",
      title: `New message from ${senderName}`,
      body: trimmed.slice(0, 140),
      priority: "normal",
      related_artist_profile_id: conversation.artist_profile_id,
      read: false,
    });

    return Response.json({ conversation, message });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}