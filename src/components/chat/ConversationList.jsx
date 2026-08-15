import { cn } from "@/lib/utils";

export default function ConversationList({ conversations, activeId, onSelect, currentUser }) {
  if (!conversations.length) {
    return (
      <div className="flex-1 p-6 text-center text-sm text-stone-400">
        No conversations yet. Message a studio to start one.
      </div>
    );
  }
  return (
    <div className="flex-1 overflow-y-auto">
      {conversations.map((c) => {
        const isArtist = c.artist_user_id === currentUser?.id;
        const otherName = isArtist ? c.visitor_name : c.artist_name;
        const unread = isArtist ? c.artist_unread || 0 : c.visitor_unread || 0;
        const active = c.id === activeId;
        return (
          <button
            key={c.id}
            onClick={() => onSelect(c)}
            className={cn(
              "w-full text-left px-4 py-3 border-b border-stone-100 flex items-center gap-3 transition",
              active ? "bg-stone-100" : "hover:bg-stone-50"
            )}
          >
            <div className="w-10 h-10 rounded-full bg-stone-200 grid place-items-center text-stone-600 font-medium shrink-0">
              {(otherName || "?").charAt(0).toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <span className="font-medium text-stone-900 truncate">{otherName || "Unknown"}</span>
                {c.last_message_at && (
                  <span className="text-xs text-stone-400 shrink-0">
                    {new Date(c.last_message_at).toLocaleDateString([], { month: "short", day: "numeric" })}
                  </span>
                )}
              </div>
              <p className="text-sm text-stone-500 truncate">{c.last_message_preview || "—"}</p>
            </div>
            {unread > 0 && (
              <span className="min-w-5 h-5 px-1 rounded-full bg-rose-500 text-white text-[10px] grid place-items-center font-medium shrink-0">
                {unread > 9 ? "9+" : unread}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}