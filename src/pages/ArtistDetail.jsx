import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { Image } from "@/components/ui/image";
import Countdown from "@/components/Countdown";
import { ArrowLeft, Heart, MapPin, MessageCircle } from "lucide-react";
import { isWindowLive } from "@/lib/studio";
import AvailabilityList from "@/components/AvailabilityList";
import VisitRequestForm from "@/components/VisitRequestForm";
import AboutTab from "@/components/profile/AboutTab";
import WorkTab from "@/components/profile/WorkTab";
import { cn } from "@/lib/utils";

const TABS = [
  { id: "about", label: "About" },
  { id: "work", label: "Work" },
  { id: "hours", label: "Hours" },
];

export default function ArtistDetail() {
  const { id } = useParams();
  const [profile, setProfile] = useState(null);
  const [studios, setStudios] = useState([]);
  const [windows, setWindows] = useState([]);
  const [user, setUser] = useState(null);
  const [following, setFollowing] = useState(false);
  const [followerCount, setFollowerCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("about");

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const u = await base44.auth.me();
        if (active) setUser(u);
        const p = await base44.entities.ArtistProfile.get(id);
        if (active) setProfile(p);
        const ss = p
          ? await base44.entities.Studio.filter({ artist_user_id: p.user_id }, "-created_date", 50)
          : [];
        if (active) setStudios(ss);
        const studioIds = ss.map((s) => s.id);
        const live = [];
        for (const sid of studioIds) {
          const ws = await base44.entities.AvailabilityWindow.filter(
            { studio_id: sid, state: "LIVE" },
            "-opens_at",
            5
          );
          live.push(...ws.filter(isWindowLive));
        }
        if (active) setWindows(live);
        const fols = await base44.entities.Follow.filter({ artist_profile_id: id }, "-created_date", 500);
        if (active) setFollowerCount(fols.length);
        if (u) {
          const f = await base44.entities.Follow.filter({ follower_id: u.id, artist_profile_id: id });
          if (active) setFollowing(f.length > 0);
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

  const toggleFollow = async () => {
    if (!profile || !user) return;
    if (following) {
      const f = await base44.entities.Follow.filter({
        follower_id: user.id,
        artist_profile_id: profile.id,
      });
      if (f[0]) await base44.entities.Follow.delete(f[0].id);
      setFollowing(false);
      setFollowerCount((c) => Math.max(0, c - 1));
    } else {
      await base44.entities.Follow.create({
        follower_id: user.id,
        follower_name: user.full_name || user.email,
        artist_profile_id: profile.id,
        artist_user_id: profile.user_id,
        artist_name: profile.display_name,
      });
      setFollowing(true);
      setFollowerCount((c) => c + 1);
    }
  };

  if (loading) return <div className="max-w-2xl mx-auto px-4 py-16 text-stone-400">Loading…</div>;
  if (!profile)
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <p className="text-stone-500">Artist not found.</p>
        <Link to="/" className="text-stone-900 underline mt-2 inline-block">Back</Link>
      </div>
    );

  const isOwner = user?.id === profile.user_id;
  const displayName = profile.display_name;
  const avatar = profile.avatar;
  const initial = displayName.charAt(0).toUpperCase();

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <div className="relative px-5 pt-5">
        <Link
          to="/"
          className="absolute left-5 top-5 inline-flex items-center gap-1.5 text-sm text-stone-500 hover:text-stone-900"
        >
          <ArrowLeft className="w-4 h-4" /> Discover
        </Link>

        {!isOwner && (
          <div className="flex justify-end gap-2">
            <Link
              to={`/messages?to=${profile.id}`}
              className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm border bg-white text-stone-700 border-stone-200 hover:bg-stone-50 transition"
            >
              <MessageCircle className="w-4 h-4" /> Message
            </Link>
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
          </div>
        )}
        {isOwner && <div className="h-9" />}

        <div className="flex items-center gap-4 mt-6">
          <div className="w-16 h-16 rounded-2xl bg-stone-100 border border-stone-200 flex items-center justify-center overflow-hidden">
            {avatar ? (
              <Image src={avatar} alt={displayName} className="w-full h-full" fittingType="fill" />
            ) : (
              <span className="text-2xl font-semibold text-stone-400">{initial}</span>
            )}
          </div>
          <div>
            <h1 className="text-2xl font-bold text-black tracking-tight">{displayName}</h1>
            <div className="flex items-center gap-4 mt-0.5">
              <span className="text-sm">
                <span className="font-semibold text-stone-900">{followerCount}</span>
                <span className="text-stone-500 ml-1">followers</span>
              </span>
              {profile.neighborhood && (
                <span className="text-sm text-stone-500 flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5" /> {profile.neighborhood}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Tab navigation */}
      <div className="px-5 mt-6">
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

      {/* Tab content */}
      <div className="px-5 pt-6 pb-16">
        {tab === "about" && <AboutTab profile={profile} studios={studios} />}

        {tab === "work" && <WorkTab profile={profile} user={user} readOnly />}

        {tab === "hours" && (
          <div className="space-y-7">
            {/* Open now */}
            <section>
              <h2 className="font-semibold text-stone-900 mb-3">Open now</h2>
              {windows.length === 0 ? (
                <p className="text-sm text-stone-500">
                  No open studios right now. Check the published hours below or request a visit.
                </p>
              ) : (
                <div className="space-y-2">
                  {windows.map((w) => (
                    <Link
                      key={w.id}
                      to={`/studio/${w.studio_id}`}
                      className="flex items-center justify-between rounded-2xl border border-emerald-200 bg-emerald-50 p-4 hover:bg-emerald-100 transition"
                    >
                      <div>
                        <div className="font-medium text-emerald-900">{w.studio_name}</div>
                        {w.note && <div className="text-sm text-emerald-700 italic">"{w.note}"</div>}
                      </div>
                      <Countdown win={w} className="text-emerald-800 font-medium" />
                    </Link>
                  ))}
                </div>
              )}
            </section>

            {/* Published hours */}
            {studios.length > 0 && (
              <section>
                <h2 className="font-semibold text-stone-900 mb-3">Studio hours</h2>
                <div className="space-y-3">
                  {studios.map((s) => (
                    <div key={s.id} className="rounded-2xl border border-stone-200 bg-white p-4">
                      <div className="font-medium text-stone-900 mb-2">{s.name}</div>
                      <AvailabilityList studioId={s.id} />
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Request a visit */}
            {!isOwner && studios.length > 0 && (
              <section className="rounded-2xl border border-stone-200 bg-white p-4">
                <h2 className="font-semibold text-stone-900 mb-1">Request a studio visit</h2>
                <p className="text-sm text-stone-500 mb-3">
                  Pick a day and time — {profile.display_name} will accept or decline.
                </p>
                <VisitRequestForm studios={studios} profile={profile} />
              </section>
            )}
          </div>
        )}
      </div>
    </div>
  );
}