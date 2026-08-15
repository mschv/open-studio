import { useEffect, useState, useCallback } from "react";
import { Link, Navigate } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import Countdown from "@/components/Countdown";
import { Bookmark, CalendarClock, Trash2, Pencil, Footprints, Users } from "lucide-react";
import { isWindowLive } from "@/lib/studio";
import { Image } from "@/components/ui/image";
import { cn } from "@/lib/utils";

const TABS = [
  { id: "visits", label: "My Visits" },
  { id: "plans", label: "My Plans" },
  { id: "following", label: "Following" },
];

const FALLBACK_VISIT_IMAGES = [
  "https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1501089338750-2974692661a3?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1499781350541-7783f6c6a0c8?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1554907984-15263bfd63bd?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1513364776144-60967b0f800a?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1452860606245-08befc0ff44b?auto=format&fit=crop&w=600&q=80",
];

export default function ArtLoverProfile() {
  const [user, setUser] = useState(null);
  const [persona, setPersona] = useState(null);
  const [savedStudios, setSavedStudios] = useState([]);
  const [follows, setFollows] = useState([]);
  const [followers, setFollowers] = useState([]);
  const [plans, setPlans] = useState([]);
  const [requests, setRequests] = useState([]);
  const [futurePlans, setFuturePlans] = useState([]);
  const [liveWindows, setLiveWindows] = useState([]);
  const [visitedStudios, setVisitedStudios] = useState({});
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("visits");

  const load = useCallback(async () => {
    try {
      const u = await base44.auth.me();
      setUser(u);
      setPersona(u.persona || "art_lover");
      const [saved, fols, folsBack, intents, reqs] = await Promise.all([
        base44.entities.SavedStudio.filter({ user_id: u.id }, "-created_date", 50),
        base44.entities.Follow.filter({ follower_id: u.id }, "-created_date", 50),
        base44.entities.Follow.filter({ artist_user_id: u.id }, "-created_date", 50),
        base44.entities.VisitIntent.filter({ visitor_id: u.id }, "-created_date", 50),
        base44.entities.VisitRequest.filter({ visitor_id: u.id }, "-created_date", 50),
      ]);
      setSavedStudios(saved);
      setFollows(fols);
      setFollowers(folsBack);
      setPlans(intents);
      setRequests(reqs);
      const myPlans = await base44.entities.Plan.filter({ user_id: u.id }, "scheduled_date", 50);
      setFuturePlans(myPlans);
      // fetch studio space photos for past visits
      const pastVisits = intents.filter((p) => p.status !== "active");
      const studioIds = [...new Set(pastVisits.map((p) => p.studio_id))];
      const studioMap = {};
      await Promise.all(
        studioIds.map(async (sid) => {
          try {
            const s = await base44.entities.Studio.get(sid);
            studioMap[sid] = s;
          } catch { /* ignore */ }
        })
      );
      setVisitedStudios(studioMap);
      if (fols.length) {
        const live = await base44.entities.AvailabilityWindow.filter({ state: "LIVE" }, "-opens_at", 50);
        const followedArtistIds = new Set(fols.map((f) => f.artist_user_id));
        setLiveWindows(live.filter((w) => followedArtistIds.has(w.artist_user_id) && isWindowLive(w)));
      } else {
        setLiveWindows([]);
      }
    } catch {
      /* ignore */
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
    const u1 = base44.entities.SavedStudio.subscribe(() => load());
    const u2 = base44.entities.Follow.subscribe(() => load());
    const u3 = base44.entities.VisitIntent.subscribe(() => load());
    const u4 = base44.entities.VisitRequest.subscribe(() => load());
    const u5 = base44.entities.Plan.subscribe(() => load());
    return () => { u1(); u2(); u3(); u4(); u5(); };
  }, [load]);

  const unsave = async (studio_id) => {
    const rec = savedStudios.find((s) => s.studio_id === studio_id);
    if (rec) await base44.entities.SavedStudio.delete(rec.id);
  };

  if (loading) return <div className="max-w-2xl mx-auto px-4 py-16 text-stone-400">Loading…</div>;
  if (persona === "artist") return <Navigate to="/my-studio" replace />;

  const past = plans.filter((p) => p.status !== "active");
  const upcoming = plans.filter((p) => p.status === "active");
  const displayName = user?.full_name || user?.email?.split("@")[0] || "Art lover";

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <div className="relative px-5 pt-5">
        <div className="flex justify-end">
          <button
            type="button"
            className="w-9 h-9 rounded-full bg-stone-100 flex items-center justify-center text-stone-600 hover:bg-stone-200 transition"
            title="Edit profile"
          >
            <Pencil className="w-4 h-4" />
          </button>
        </div>

        {/* Profile identity */}
        <div className="flex items-center gap-4 mt-2">
          <div className="w-16 h-16 rounded-2xl bg-stone-100 border border-stone-200 flex items-center justify-center overflow-hidden">
            <span className="text-2xl font-semibold text-stone-400">
              {displayName.charAt(0).toUpperCase()}
            </span>
          </div>
          <div>
            <h1 className="text-2xl font-bold text-black tracking-tight">{displayName}</h1>
            <div className="flex items-center gap-4 mt-1 text-sm">
              <button onClick={() => setTab("following")} className="text-stone-500 hover:text-stone-900">
                <span className="font-semibold text-stone-900">{follows.length}</span> Following
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Tab navigation */}
      <div className="px-5 mt-6">
        <div className="flex w-full items-center gap-1 overflow-x-auto no-scrollbar rounded-full bg-stone-100 p-1">
          {TABS.map((t) => {
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={cn(
                  "flex-shrink-0 px-3 rounded-full py-2 text-sm font-medium transition",
                  active
                    ? "bg-white text-black shadow-sm"
                    : "text-stone-400 hover:text-stone-700"
                )}
              >
                {t.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab content */}
      <div className="px-5 pt-6 pb-16">
        {tab === "visits" && (
          <section className="space-y-8">
            {/* Visit plans */}
            <div>
              <h2 className="flex items-center gap-2 font-semibold text-stone-900 mb-3">
                <Footprints className="w-4 h-4" /> Visit plans
              </h2>
              {upcoming.length === 0 ? (
                <p className="text-sm text-stone-500">No active visits. When you signal intent to visit a studio, it'll show up here.</p>
              ) : (
                <div className="space-y-2">
                  {upcoming.map((p) => (
                    <Link key={p.id} to={`/studio/${p.studio_id}`} className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 p-3">
                      <div>
                        <div className="font-medium text-emerald-900">{p.artist_name || "Studio visit"}</div>
                        <div className="text-sm text-emerald-700 flex items-center gap-1"><Footprints className="w-3.5 h-3.5" /> ETA {p.eta_minutes} min · en route</div>
                      </div>
                      <span className="text-xs font-medium text-emerald-700 uppercase">Active</span>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            {/* Requested visits */}
            <div>
              <h2 className="flex items-center gap-2 font-semibold text-stone-900 mb-3">
                <CalendarClock className="w-4 h-4" /> Studio visit requests
              </h2>
              {requests.length === 0 ? (
                <p className="text-sm text-stone-500">No visit requests yet. Visit an artist's page to request a studio time.</p>
              ) : (
                <div className="space-y-2">
                  {requests.map((r) => (
                    <Link key={r.id} to={`/studio/${r.studio_id}`} className="flex items-center justify-between rounded-xl border border-stone-200 bg-white p-3">
                      <div className="min-w-0">
                        <div className="font-medium text-stone-900 truncate">{r.studio_name}</div>
                        <div className="text-sm text-stone-500 truncate">{r.artist_name}</div>
                        <div className="text-xs text-stone-500 mt-0.5">{r.requested_date} · {r.start_time}–{r.end_time}</div>
                        {r.note && <div className="text-xs text-stone-400 italic mt-0.5">"{r.note}"</div>}
                      </div>
                      {r.status === "accepted" && <span className="text-xs font-medium text-emerald-700 bg-emerald-50 px-2 py-1 rounded-full">Confirmed</span>}
                      {r.status === "pending" && <span className="text-xs font-medium text-amber-700 bg-amber-50 px-2 py-1 rounded-full">Awaiting</span>}
                      {r.status === "rejected" && <span className="text-xs font-medium text-stone-500 bg-stone-100 px-2 py-1 rounded-full">Declined</span>}
                    </Link>
                  ))}
                </div>
              )}
            </div>

            {/* Past visits */}
            <div>
              <h2 className="flex items-center gap-2 font-semibold text-stone-900 mb-4">
                <CalendarClock className="w-4 h-4" /> My Visits
              </h2>
              {past.length === 0 ? (
                <p className="text-sm text-stone-500">No visits yet. When you visit a studio, it'll appear here as a memory.</p>
              ) : (
                <div className="grid grid-cols-2 gap-3">
                  {past.map((p, idx) => {
                    const studio = visitedStudios[p.studio_id];
                    const cover = studio?.space_images?.[0] || studio?.cover_image || FALLBACK_VISIT_IMAGES[idx % FALLBACK_VISIT_IMAGES.length];
                    return (
                      <Link key={p.id} to={`/studio/${p.studio_id}`} className="block group">
                        <div className="aspect-[4/5] rounded-xl overflow-hidden bg-stone-100 relative">
                          <Image src={cover} alt={studio?.name || "studio"} className="w-full h-full" fittingType="fill" />
                        </div>
                        <div className="mt-2">
                          <p className="text-sm font-medium text-stone-900 truncate">{studio?.name || "Studio visit"}</p>
                          <p className="text-xs text-stone-500 truncate">{p.artist_name || studio?.artist_name}</p>
                          <p className="text-[11px] text-stone-400 mt-0.5">
                            {new Date(p.created_date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                          </p>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          </section>
        )}

        {tab === "plans" && (
          <section>
            <h2 className="flex items-center gap-2 font-semibold text-stone-900 mb-4">
              <CalendarClock className="w-4 h-4" /> My Plans
            </h2>
            {futurePlans.length === 0 ? (
              <p className="text-sm text-stone-500">
                No upcoming plans yet. When you schedule a studio hop, it'll appear here.
              </p>
            ) : (
              <div className="space-y-3">
                {futurePlans.map((p) => {
                  const d = new Date(p.scheduled_date);
                  return (
                    <Link
                      key={p.id}
                      to={`/plan/${p.id}`}
                      className="block rounded-2xl border border-stone-200 bg-white p-4 hover:bg-stone-50 transition"
                    >
                      <div className="flex items-center gap-2 text-xs font-medium text-stone-400 uppercase tracking-wide">
                        {d.toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                        <span className="text-stone-300">·</span>
                        {d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}
                      </div>
                      <p className="font-medium text-stone-900 mt-1">{p.title}</p>
                      <p className="text-sm text-stone-500 mt-0.5">
                        {(p.studio_ids || []).length} stop{(p.studio_ids || []).length === 1 ? "" : "s"}
                      </p>
                    </Link>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {tab === "following" && (
          <section>
            <h2 className="flex items-center gap-2 font-semibold text-stone-900 mb-4">
              <Users className="w-4 h-4" /> Following
            </h2>
            {follows.length === 0 ? (
              <p className="text-sm text-stone-500">You're not following any artists yet. Discover studios and follow artists to see them here.</p>
            ) : (
              <div className="space-y-2">
                {follows.map((f) => (
                  <Link key={f.id} to={`/artist/${f.artist_profile_id}`} className="flex items-center justify-between rounded-xl border border-stone-200 bg-white p-3 hover:bg-stone-50 transition">
                    <div className="min-w-0">
                      <div className="font-medium text-stone-900 truncate">{f.artist_name}</div>
                    </div>
                    <span className="text-xs text-stone-400">View profile</span>
                  </Link>
                ))}
              </div>
            )}
          </section>
        )}

      </div>
    </div>
  );
}