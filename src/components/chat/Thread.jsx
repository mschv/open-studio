import { useEffect, useRef, useState } from "react";
import { ArrowLeft, Send } from "lucide-react";
import { cn } from "@/lib/utils";

export default function Thread({ conv, messages, currentUser, onSend, sending, onBack, newTarget }) {
  const [draft, setDraft] = useState("");
  const scrollRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages.length]);

  const title = conv
    ? conv.artist_user_id === currentUser?.id
      ? conv.visitor_name
      : conv.artist_name
    : newTarget?.display_name;

  const submit = (e) => {
    e.preventDefault();
    if (!draft.trim() || sending) return;
    onSend(draft);
    setDraft("");
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center gap-2 px-4 py-3 border-b border-stone-200 bg-white">
        {onBack && (
          <button onClick={onBack} className="md:hidden p-1 -ml-1 text-stone-500" aria-label="Back">
            <ArrowLeft className="w-5 h-5" />
          </button>
        )}
        <div className="font-semibold text-stone-900 truncate">{title || "New message"}</div>
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-4 space-y-2 bg-stone-50">
        {messages.length === 0 && (
          <p className="text-center text-sm text-stone-400 mt-8">
            {newTarget ? `Start a conversation with ${newTarget.display_name}.` : "No messages yet. Say hi."}
          </p>
        )}
        {messages.map((m) => {
          const mine = m.sender_id === currentUser?.id;
          return (
            <div key={m.id} className={cn("flex", mine ? "justify-end" : "justify-start")}>
              <div
                className={cn(
                  "max-w-[75%] rounded-2xl px-3.5 py-2 text-sm whitespace-pre-line break-words",
                  mine ? "bg-stone-900 text-white" : "bg-white border border-stone-200 text-stone-800"
                )}
              >
                {m.body}
              </div>
            </div>
          );
        })}
      </div>

      <form onSubmit={submit} className="flex items-center gap-2 px-4 py-3 border-t border-stone-200 bg-white">
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Write a message…"
          className="flex-1 rounded-full bg-stone-100 px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-stone-300"
        />
        <button
          type="submit"
          disabled={!draft.trim() || sending}
          className="p-2.5 rounded-full bg-stone-900 text-white disabled:opacity-40 transition"
          aria-label="Send"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
}