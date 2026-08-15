import { useEffect, useState, useCallback } from "react";
import { Navigate } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import ProfileForm from "@/components/artist/ProfileForm";
import StudioForm from "@/components/artist/StudioForm";
import FollowListSheet from "@/components/profile/FollowListSheet";
import AboutTab from "@/components/profile/AboutTab";
import WorkTab from "@/components/profile/WorkTab";
import HoursTab from "@/components/profile/HoursTab";
import { isWindowLive } from "@/lib/studio";
import { Image } from "@/components/ui/image";
import { cn } from "@/lib/utils";
import { Pencil, Check, Plus, MapPin, UserRound } from "lucide-react";

const TABS = [
  { id: "about", label: "About" },
  { id: "work", label: "Work" },
  { id: "hours", label: "Hours" },
];

function EmptySection({ icon: Icon, title, hint, cta, onCta }) {
  return (
    <div className="text-center py-12">
      <div className="w-12 h-12 rounded-full bg-stone-100 grid place-items-center mx-auto mb-3">
        <Icon className="w-5 h-5 text-stone-400" />
      </div>
      <p className="text-sm font-medium text-stone-900">{title}</p>
      <p className="text-sm text-stone-500 mt-1 max-w-xs mx-auto">{hint}</p>
      {cta && (
        <button
          onClick={onCta}
          className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-stone-900 text-white px-4 py-2 text-sm font-medium hover:bg-stone-800 transition"
        >
          <Plus className="w-4 h-4" /> {cta}
        </button>
      )}
    </div>
  );
}

export default function MyStudio() {
  const [user, setUser] = useState(null);
  const [persona, setPersona] = useState(null);
  const [profile, setProfile] = useState(null);
  const [studios, setStudios] = useState([]);
  const [windows, setWindows] = useState([]);
  const [access, setAccess] = useState({});
  const [followers, setFollowers] = useState([]);
  const [following, setFollowing] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("about");
  const [editing, setEditing] = useState(null); // null | 'about' | 'hours'
  const [addingStudio, setAddingStudio] = useState(false);
  const [sheet, setSheet] = useState(null);

  const load = useCallback(async () => {
    try {
      const u = await base44.auth.me();
      setUser(u);
      setPersona(u.persona || "art_lover");
      const prof = await base44.entities.ArtistProfile.filter({ user_id: u.id });
      const p = prof[0] || null;
      setProfile(p);
      const ss = p
        ? await base44.entities.Studio.filter({ artist_profile_id: p.id }, "-created_date", 50)
        : [];
      setStudios(ss);
      const live = await base44.entities.AvailabilityWindow.filter(
        { artist_user_id: u.id, state: "LIVE" },
        "-opens_at",
        20
      );
      setWindows(live.filter(isWindowLive));
      const acc = {};
      for (const s of ss) {
        const a = await base44.entities.StudioAccess.filter({ studio_id: s.id });
        if (a[0]) acc[s.id] = a[0];
      }
      setAccess(acc);
      if (p) {
        const fols = await base44.entities.Follow.filter({ artist_profile_id: p.id }, "-created_date", 500);
        setFollowers(fols);
      } else {
        setFollowers([]);
      }
      const followingList = await base44.entities.Follow.filter({ follower_id: u.id }, "-created_date", 500);
      setFollowing(followingList);
    } catch {
      /* ignore */
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
    const unsub = base44.entities.AvailabilityWindow.subscribe(() => load());
    return unsub;
  }, [load]);

  if (loading)
    return <div className="max-w-2xl mx-auto px-4 py-16 text-stone-400">Loading…</div>;

  if (persona === "art_lover") return <Navigate to="/my-profile" replace />;

  const displayName = profile?.display_name || user?.full_name || user?.email?.split("@")[0] || "Artist";
  const avatar = profile?.avatar;
  const initial = displayName.charAt(0).toUpperCase();

  const sheetItems =
    sheet === "followers"
      ? followers.map((f) => ({ name: f.follower_name || "Someone" }))
      : following.map((f) => ({ name: f.artist_name, to: `/artist/${f.artist_profile_id}` }));

  const aboutEmpty =
    !profile ||
    (!profile.bio &&
      (!profile.practice_tags || profile.practice_tags.length === 0) &&
      !studios[0] &&
      !profile.website &&
      !profile.instagram);
  const hoursEmpty = studios.length === 0;

  // Edit About (profile details + work images) — appears only when editing the About section
  if (editing === "about") {
    return (
      <div className="min-h-screen bg-white">
        <div className="max-w-xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-xl font-semibold tracking-tight text-stone-900">Edit profile</h1>
            <button
              onClick={() => setEditing(null)}
              className="inline-flex items-center gap-1.5 rounded-full bg-stone-900 text-white px-4 py-2 text-sm"
            >
              <Check className="w-4 h-4" /> Done
            </button>
          </div>
          <ProfileForm existing={profile} onSaved={() => { load(); setEditing(null); }} />
        </div>
      </div>
    );
  }

  // Edit Hours / studio
  if (editing === "hours") {
    return (
      <div className="min-h-screen bg-white">
        <div className="max-w-xl mx-auto px-4 py-6 space-y-5">
          <div className="flex items-center justify-between">
            <h1 className="text-xl font-semibold tracking-tight text-stone-900">Studio & hours</h1>
            <button
              onClick={() => setEditing(null)}
              className="inline-flex items-center gap-1.5 rounded-full bg-stone-900 text-white px-4 py-2 text-sm"
            >
              <Check className="w-4 h-4" /> Done
            </button>
          </div>
          {studios.map((s) => (
            <StudioForm key={s.id} existing={s} accessExisting={access[s.id]} onSaved={load} />
          ))}
          {addingStudio ? (
            <StudioForm
              existing={null}
              onSaved={() => { setAddingStudio(false); load(); }}
              onCancel={() => setAddingStudio(false)}
            />
          ) : (
            <button
              onClick={() => setAddingStudio(true)}
              className="w-full rounded-2xl border border-dashed border-stone-300 py-3 text-sm text-stone-500 hover:bg-stone-50 inline-flex items-center justify-center gap-1.5"
            >
              <Plus className="w-4 h-4" /> Add a studio
            </button>
          )}
        </div>
      </div>
    );
  }

  // Profile view — mirrors the Art Lover profile structure
  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <div className="relative px-5 pt-5">
        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => setEditing("about")}
            className="w-9 h-9 rounded-full bg-stone-100 flex items-center justify-center text-stone-600 hover:bg-stone-200 transition"
            title="Edit profile"
          >
            <Pencil className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center gap-4 mt-2">
          <div className="w-16 h-16 rounded-2xl bg-stone-100 border border-stone-200 flex items-center justify-center overflow-hidden">
            {avatar ? (
              <Image src={avatar} alt={displayName} className="w-full h-full" fittingType="fill" />
            ) : (
              <span className="text-2xl font-semibold text-stone-400">{initial}</span>
            )}
          </div>
          <div>
            <h1 className="text-2xl font-bold text-black tracking-tight">{displayName}</h1>
            <div className="flex gap-4 mt-0.5">
              <button onClick={() => setSheet("followers")} className="text-left">
                <span className="font-semibold text-stone-900">{followers.length}</span>
                <span className="text-sm text-stone-500 ml-1">followers</span>
              </button>
              <button onClick={() => setSheet("following")} className="text-left">
                <span className="font-semibold text-stone-900">{following.length}</span>
                <span className="text-sm text-stone-500 ml-1">following</span>
              </button>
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
        {tab === "about" &&
          (aboutEmpty ? (
            <EmptySection
              icon={UserRound}
              title="No details yet"
              hint="Add your bio, practice, and links so visitors know what you're about."
              cta="Add details"
              onCta={() => setEditing("about")}
            />
          ) : (
            <AboutTab profile={profile} studios={studios} />
          ))}

        {tab === "work" && (
          <WorkTab profile={profile} user={user} onChange={load} />
        )}

        {tab === "hours" &&
          (hoursEmpty ? (
            <EmptySection
              icon={MapPin}
              title="No studio yet"
              hint="Add your studio so you can open for visits and publish hours."
              cta="Add studio"
              onCta={() => setEditing("hours")}
            />
          ) : (
            <div>
              <div className="flex justify-end mb-3">
                <button
                  onClick={() => setEditing("hours")}
                  className="inline-flex items-center gap-1.5 rounded-full border border-stone-200 px-3 py-1.5 text-sm text-stone-700 hover:bg-stone-50"
                >
                  <Pencil className="w-3.5 h-3.5" /> Edit studio
                </button>
              </div>
              <HoursTab user={user} studios={studios} windows={windows} onChange={load} />
            </div>
          ))}
      </div>

      {sheet && (
        <FollowListSheet
          title={sheet === "followers" ? "Followers" : "Following"}
          items={sheetItems}
          onClose={() => setSheet(null)}
        />
      )}
    </div>
  );
}