import { useEffect, useState, useCallback } from "react";
import { useSearchParams } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import ConversationList from "@/components/chat/ConversationList";
import Thread from "@/components/chat/Thread";
import { MessageCircle } from "lucide-react";
import { cn } from "@/lib/utils";

export default function Messages() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [user, setUser] = useState(null);
  const [conversations, setConversations] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const [activeConv, setActiveConv] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newTarget, setNewTarget] = useState(null);
  const [sending, setSending] = useState(false);
  const [loading, setLoading] = useState(true);

  const loadConversations = useCallback(async () => {
    if (!user) return [];
    const [asVisitor, asArtist] = await Promise.all([
      base44.entities.Conversation.filter({ visitor_id: user.id }, "-last_message_at", 100),
      base44.entities.Conversation.filter({ artist_user_id: user.id }, "-last_message_at", 100),
    ]);
    const map = new Map();
    [...asVisitor, ...asArtist].forEach((c) => map.set(c.id, c));
    const list = Array.from(map.values()).sort(
      (a, b) => new Date(b.last_message_at || b.created_date) - new Date(a.last_message_at || a.created_date)
    );
    setConversations(list);
    return list;
  }, [user]);

  const loadMessages = useCallback(async (convId) => {
    const msgs = await base44.entities.Message.filter({ conversation_id: convId }, "created_date", 200);
    setMessages(msgs);
  }, []);

  // current user
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const u = await base44.auth.me();
        if (active) setUser(u);
      } catch {
        /* ignore */
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  // load conversations + resolve ?to / ?c params
  useEffect(() => {
    if (!user) return;
    let active = true;
    (async () => {
      const list = await loadConversations();
      if (!active) return;
      const to = searchParams.get("to");
      const c = searchParams.get("c");
      if (c) {
        setActiveId(c);
        setNewTarget(null);
      } else if (to) {
        const existing = list.find((cv) => cv.artist_profile_id === to);
        if (existing) {
          setActiveId(existing.id);
          setNewTarget(null);
        } else {
          setActiveId(null);
          setMessages([]);
          try {
            const p = await base44.entities.ArtistProfile.get(to);
            if (active) setNewTarget(p);
          } catch {
            /* ignore */
          }
        }
      } else {
        setNewTarget(null);
      }
    })();
    return () => {
      active = false;
    };
  }, [user, searchParams, loadConversations]);

  // active thread: load messages, mark read, subscribe to new messages
  useEffect(() => {
    if (!activeId || !user) {
      setMessages([]);
      setActiveConv(null);
      return;
    }
    let active = true;
    (async () => {
      const conv =
        conversations.find((c) => c.id === activeId) ||
        (await base44.entities.Conversation.get(activeId));
      if (!active || !conv) return;
      setActiveConv(conv);
      await loadMessages(activeId);
      const isArtist = conv.artist_user_id === user.id;
      const field = isArtist ? "artist_unread" : "visitor_unread";
      if (conv[field] > 0) {
        await base44.entities.Conversation.update(conv.id, { [field]: 0 });
        setConversations((prev) =>
          prev.map((c) => (c.id === conv.id ? { ...c, [field]: 0 } : c))
        );
      }
    })();
    const unsub = base44.entities.Message.subscribe((event) => {
      if (event?.data?.conversation_id === activeId) loadMessages(activeId);
    });
    return () => {
      active = false;
      unsub && unsub();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeId, user, loadMessages]);

  // inbox live updates
  useEffect(() => {
    if (!user) return;
    const unsubC = base44.entities.Conversation.subscribe(() => loadConversations());
    const unsubM = base44.entities.Message.subscribe(() => loadConversations());
    return () => {
      unsubC && unsubC();
      unsubM && unsubM();
    };
  }, [user, loadConversations]);

  const send = async (text) => {
    const trimmed = (text || "").trim();
    if (!trimmed || sending) return;
    setSending(true);
    try {
      const payload = activeId
        ? { conversation_id: activeId, text: trimmed }
        : newTarget
          ? {
              artist_user_id: newTarget.user_id,
              artist_profile_id: newTarget.id,
              artist_name: newTarget.display_name,
              text: trimmed,
            }
          : null;
      if (!payload) return;
      const res = await base44.functions.invoke("sendMessage", payload);
      const conv = res.data?.conversation;
      if (conv) {
        setActiveId(conv.id);
        setNewTarget(null);
        setSearchParams({ c: conv.id });
        await loadMessages(conv.id);
        await loadConversations();
      }
    } catch {
      /* ignore */
    } finally {
      setSending(false);
    }
  };

  const selectConversation = (c) => {
    setActiveId(c.id);
    setNewTarget(null);
    setSearchParams({ c: c.id });
  };

  const backToList = () => {
    setActiveId(null);
    setActiveConv(null);
    setNewTarget(null);
    setSearchParams({});
  };

  if (loading)
    return <div className="max-w-3xl mx-auto px-4 py-16 text-stone-400">Loading…</div>;

  const showThread = activeConv || newTarget;

  return (
    <div className="md:px-4 md:py-6 h-[calc(100vh-4rem)]">
      <div className="h-full md:max-w-5xl md:mx-auto md:h-[calc(100vh-7rem)] md:border md:border-stone-200 md:rounded-2xl md:overflow-hidden bg-white grid grid-cols-1 md:grid-cols-[320px_1fr]">
        <div
          className={cn(
            "border-r border-stone-200 flex flex-col min-h-0",
            showThread ? "hidden md:flex" : "flex"
          )}
        >
          <div className="px-4 py-3 border-b border-stone-200 font-semibold text-stone-900">Messages</div>
          <ConversationList
            conversations={conversations}
            activeId={activeId}
            onSelect={selectConversation}
            currentUser={user}
          />
        </div>
        <div className={cn("min-h-0", showThread ? "flex flex-col" : "hidden md:flex")}>
          {showThread ? (
            <Thread
              conv={activeConv}
              messages={messages}
              currentUser={user}
              onSend={send}
              sending={sending}
              onBack={backToList}
              newTarget={newTarget}
            />
          ) : (
            <div className="hidden md:flex h-full items-center justify-center text-stone-300">
              <MessageCircle className="w-10 h-10" />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}