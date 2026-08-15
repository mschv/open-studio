import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { Image } from "@/components/ui/image";
import Countdown from "@/components/Countdown";
import {
  MapPin,
  ArrowLeft,
  Heart,
  Bookmark,
  Footprints,
  KeyRound,
  Users,
  Clock,
  Loader2,
  CheckCircle2,
  MessageCircle,
} from "lucide-react";
import { isWindowLive } from "@/lib/studio";
import AvailabilityList from "@/components/AvailabilityList";
import VisitRequestForm from "@/components/VisitRequestForm";
import AboutTab from "@/components/profile/AboutTab";
import WorkTab from "@/components/profile/WorkTab";
import { cn } from "@/lib/utils";

const ETA_PRESETS = [5, 10, 15, 30];
const TABS = [
  { id: "about", label: "About" },
  { id: "work", label: "Work" },
  { id: "hours", label: "Hours" },
];

export default function StudioDetail() {
  const { id } = useParams();
  const [studio, setStudio] = useState(null);
  const [profile, setProfile] = useState(null);
  const [win, setWin] = useState(null);
  const [access, setAccess] = useState(null);
  const [user, setUser] = useState(null);
  const [following, setFollowing] = useState(false);
  const [saved, setSaved] = useState(false);
  const [eta, setEta] = useState(15);
  const [signaling, setSignaling] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("about");

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const u = await base44.auth.me();
        if (active) setUser(u);
        const s = await base44.entities.Studio.get(id);
        if (active) setStudio(s);
        if (s?.artist_profile_id) {
          const p = await base44.entities.ArtistProfile.get(s.artist_profile_id);
          if (active) setProfile(p);
        }
        const wins = await base44.entities.AvailabilityWindow.filter(
          { studio_id: id, state: "LIVE" },
          "-opens_at",
          5
        );
        if (active) setWin(wins.find(isWindowLive) || null);

        // existing intent → already revealed?
        if (u && wins.length) {
          const myIntents = await base44.entities.VisitIntent.filter({
            window_id: wins[0].id,
            visitor_id: u.id,
            status: "active",
          });
          if (myIntents.length) {
            const acc = await base44.entities.StudioAccess.filter({ studio_id: id });
            if (active) setAccess(acc[0] || null);
          }
        }
        // following?
        if (u && s?.artist_profile_id) {
          const f = await base44.entities.Follow.filter({
            follower_id: u.id,
            artist_profile_id: s.artist_profile_id,
          });
          if (active) setFollowing(f.length > 0);
        }
        // saved?
        if (u) {
          const sv = await base44.entities.SavedStudio.filter({ user_id: u.id, studio_id: id });
          if (active) setSaved(sv.length > 0);
        }
      } catch {
        /* ignore */
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [id]);

  const signalIntent = async () => {
    if (!win) return;
    setSignaling(true);
    setError("");
    try {
      const res = await base44.functions.invoke("signalIntent", {
        window_id: win.id,
        eta_minutes: eta,
      });
      setAccess(res.data.access || null);
      setWin({ ...win, intent_count: res.data.intent_count ?? (win.intent_count || 0) + 1 });
    } catch (e) {
      const msg = e?.response?.data?.error || e.message || "Couldn't signal intent";
      setError(msg);
    } finally {
      setSignaling(false);
    }
  };

  const toggleFollow = async () => {
    if (!profile || !user) return;
    if (following) {
      const f = await base44.entities.Follow.filter({
        follower_id: user.id,
        artist_profile_id: profile.id,
      });
      if (f[0]) await base44.entities.Follow.delete(f[0].id);
      setFollowing(false);
    } else {
      await base44.entities.Follow.create({
        follower_id: user.id,
        follower_name: user.full_name || user.email,
        artist_profile_id: profile.id,
        artist_user_id: studio.artist_user_id,
        artist_name: profile.display_name,
      });
      setFollowing(true);
    }
  };

  const toggleSave = async () => {
    if (!user || !studio) return;
    if (saved) {
      const rec = await base44.entities.SavedStudio.filter({ user_id: user.id, studio_id: id });
      if (rec[0]) await base44.entities.SavedStudio.delete(rec[0].id);
      setSaved(false);
    } else {
      await base44.entities.SavedStudio.create({
        user_id: user.id,
        studio_id: id,
        studio_name: studio.name,
        artist_name: profile?.display_name || studio.artist_name || "",
        artist_profile_id: studio.artist_profile_id || "",
        approx_lat: studio.approx_lat,
        approx_lng: studio.approx_lng,
        neighborhood: studio.neighborhood || "Bushwick",
      });
      setSaved(true);
    }
  };

  if (loading)
    return <div className="max-w-3xl mx-auto px-4 py-16 text-center text-stone-400">Loading…</div>;
  if (!studio)
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <p className="text-stone-500">This studio could not be found.</p>
        <Link to="/" className="text-stone-900 underline mt-2 inline-block">
          Back to map
        </Link>
      </div>
    );

  const live = win && isWindowLive(win);
  const freeDisclosure = studio.disclosure_level === "free";
  const isOwner = user?.id === studio.artist_user_id;

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-2xl mx-auto px-5 py-6">
        <Link to="/" className="inline-flex items-center gap-1.5 text-sm text-stone-500 hover:text-stone-900 mb-4">
          <ArrowLeft className="w-4 h-4" /> All open studios
        </Link>

        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h1 className="text-2xl font-semibold tracking-tight text-stone-900">{studio.name}</h1>
            {profile && (
              <Link to={`/artist/${profile.id}`} className="text-stone-600 hover:underline">
                {profile.display_name}
              </Link>
            )}
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {profile && !isOwner && (
              <Link
                to={`/messages?to=${profile.id}`}
                className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm border bg-white text-stone-700 border-stone-200 hover:bg-stone-50 transition"
              >
                <MessageCircle className="w-4 h-4" /> Message
              </Link>
            )}
            {profile && (
              <button
                onClick={toggleFollow}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm border transition",
                  following
                    ? "bg-stone-900 text-white border-stone-900"
                    : "bg-white text-stone-700 border-stone-200 hover:bg-stone-50"
                )}
              >
                <Heart className={cn("w-4 h-4", following && "fill-current")} />
                {following ? "Following" : "Follow"}
              </button>
            )}
            <button
              onClick={toggleSave}
              title={saved ? "Saved" : "Save studio"}
              className={cn(
                "inline-flex items-center justify-center rounded-full w-10 h-10 border transition",
                saved
                  ? "bg-stone-900 text-white border-stone-900"
                  : "bg-white text-stone-600 border-stone-200 hover:bg-stone-50"
              )}
            >
              <Bookmark className={cn("w-4 h-4", saved && "fill-current")} />
            </button>
          </div>
        </div>

        {/* Status banner */}
        {live ? (
          <div className="mt-4 rounded-2xl bg-emerald-50 border border-emerald-200 p-4 flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2 font-medium text-emerald-800">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                Open now
              </div>
              {win.note && <p className="text-sm text-emerald-700 mt-1 italic">"{win.note}"</p>}
            </div>
            <div className="text-right">
              <div className="text-xs text-emerald-700 flex items-center gap-1 justify-end">
                <Clock className="w-3.5 h-3.5" /> closes in
              </div>
              <Countdown win={win} className="text-xl font-semibold text-emerald-800" />
            </div>
          </div>
        ) : (
          <div className="mt-4 rounded-2xl bg-stone-100 border border-stone-200 p-4 text-stone-600 text-sm">
            This studio isn't open right now. Follow {profile?.display_name || "the artist"} to get
            notified the next time they open.
          </div>
        )}

        {/* Location & intent */}
        <div className="mt-4 border-t border-stone-200 pt-4">
          <h2 className="font-semibold text-stone-900 mb-3">Getting there</h2>

          {/* Approximate (always visible) */}
          <div className="rounded-2xl border border-stone-200 bg-white p-4">
            <div className="flex items-center gap-2 text-stone-700">
              <MapPin className="w-4 h-4 text-stone-400" />
              <span className="font-medium">{studio.neighborhood || "Bushwick"}</span>
            </div>
            <p className="text-sm text-stone-500 mt-1">
              Approximate location shown to protect the artist's privacy.
            </p>
          </div>

          {/* Free disclosure — exact address shown without intent */}
          {freeDisclosure && studio.address_line && (
            <div className="mt-3 rounded-2xl border border-stone-300 bg-stone-50 p-4">
              <div className="flex items-center gap-2 text-stone-800 font-medium">
                <KeyRound className="w-4 h-4" /> {studio.address_line}
              </div>
            </div>
          )}

          {/* Revealed via intent */}
          {access ? (
            <div className="mt-3 rounded-2xl border border-emerald-300 bg-emerald-50 p-4">
              <div className="flex items-center gap-2 text-emerald-800 font-medium">
                <CheckCircle2 className="w-4 h-4" /> {access.address_line}
              </div>
              {access.access_notes && (
                <p className="mt-2 text-sm text-emerald-800">
                  <span className="font-medium">Access notes: </span>
                  {access.access_notes}
                </p>
              )}
              <p className="mt-3 text-xs text-emerald-700">
                The artist has been notified you're on the way
                {win ? ` (ETA ${eta} min)` : ""}.
              </p>
            </div>
          ) : (
            live &&
            !freeDisclosure && (
              <div className="mt-3 rounded-2xl border border-stone-200 bg-white p-4">
                <p className="text-sm text-stone-600 mb-3">
                  Tap below to let the artist know you're coming. The exact address and access notes
                  will be revealed — no booking, no commitment.
                </p>
                {error && (
                  <div className="mb-3 text-sm text-rose-600 bg-rose-50 rounded-lg p-2">{error}</div>
                )}
                <div className="flex items-center gap-2 mb-3 flex-wrap">
                  <span className="text-sm text-stone-500">My ETA:</span>
                  {ETA_PRESETS.map((m) => (
                    <button
                      key={m}
                      onClick={() => setEta(m)}
                      className={cn(
                        "px-3 py-1.5 rounded-full text-sm border transition",
                        eta === m
                          ? "bg-stone-900 text-white border-stone-900"
                          : "bg-white border-stone-200 hover:bg-stone-50"
                      )}
                    >
                      {m} min
                    </button>
                  ))}
                </div>
                <button
                  onClick={signalIntent}
                  disabled={signaling}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-stone-900 text-white py-3 font-medium hover:bg-stone-800 disabled:opacity-60 transition"
                >
                  {signaling ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" /> Notifying artist…
                    </>
                  ) : (
                    <>
                      <Footprints className="w-4 h-4" /> I'm on my way — reveal address
                    </>
                  )}
                </button>
              </div>
            )
          )}

          {live && (win.intent_count > 0 || access) && (
            <p className="mt-3 text-xs text-stone-500 flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5" />
              {win.intent_count || 0} visitor{(win.intent_count || 0) === 1 ? "" : "s"} heading over
            </p>
          )}
        </div>

        {/* Artist profile tabs */}
        {profile && (
          <>
            <div className="mt-8">
              <div className="inline-flex w-full items-center justify-between rounded-full bg-stone-100 p-1">
                {TABS.map((t) => {
                  const active = tab === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setTab(t.id)}
                      className={cn(
                        "flex-1 rounded-full py-2 text-sm font-medium transition",
                        active ? "bg-white text-black shadow-sm" : "text-stone-400 hover:text-stone-700"
                      )}
                    >
                      {t.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-6 pb-16">
              {tab === "about" && <AboutTab profile={profile} studios={[studio]} />}

              {tab === "work" && <WorkTab profile={profile} user={user} readOnly />}

              {tab === "hours" && (
                <div className="space-y-6">
                  {win && (
                    <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 flex items-center justify-between">
                      <div className="font-medium text-emerald-900">{studio.name}</div>
                      <Countdown win={win} className="text-emerald-800 font-medium" />
                    </div>
                  )}
                  <div className="rounded-2xl border border-stone-200 bg-white p-4">
                    <div className="font-medium text-stone-900 mb-2">{studio.name}</div>
                    <AvailabilityList studioId={studio.id} />
                  </div>
                  {!isOwner && profile && (
                    <div className="rounded-2xl border border-stone-200 bg-white p-4">
                      <h2 className="font-semibold text-stone-900 mb-1">Request a studio visit</h2>
                      <p className="text-sm text-stone-500 mb-3">
                        Pick a day and time — {profile.display_name} will accept or decline.
                      </p>
                      <VisitRequestForm studios={[studio]} profile={profile} />
                    </div>
                  )}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}