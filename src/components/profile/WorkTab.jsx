import { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Image } from "@/components/ui/image";
import { Plus, Images, CameraOff } from "lucide-react";
import ArtworkPublishForm from "@/components/profile/ArtworkPublishForm";

export default function WorkTab({ profile, user, onChange, readOnly }) {
  const [artworks, setArtworks] = useState([]);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    if (!profile) {
      setArtworks([]);
      return;
    }
    let active = true;
    const load = async () => {
      try {
        const items = await base44.entities.Artwork.filter(
          { artist_profile_id: profile.id },
          "-created_date",
          100
        );
        if (active) setArtworks(items);
      } catch {
        /* ignore */
      }
    };
    load();
    const unsub = base44.entities.Artwork.subscribe(() => load());
    return () => {
      active = false;
      unsub();
    };
  }, [profile?.id]);

  if (showForm && !readOnly) {
    return (
      <ArtworkPublishForm
        profile={profile}
        user={user}
        onPublished={() => {
          setShowForm(false);
          onChange && onChange();
        }}
        onCancel={() => setShowForm(false)}
      />
    );
  }

  if (artworks.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="w-12 h-12 rounded-full bg-stone-100 grid place-items-center mx-auto mb-3">
          <Images className="w-5 h-5 text-stone-400" />
        </div>
        <p className="text-sm font-medium text-stone-900">No work yet</p>
        {!readOnly && (
          <>
            <p className="text-sm text-stone-500 mt-1 max-w-xs mx-auto">
              Publish images of your work with a title, medium, and year.
            </p>
            <button
              onClick={() => setShowForm(true)}
              className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-stone-900 text-white px-4 py-2 text-sm font-medium hover:bg-stone-800 transition"
            >
              <Plus className="w-4 h-4" /> Upload work
            </button>
          </>
        )}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-3">
      {artworks.map((a) => (
        <div key={a.id} className="block group">
          <div className="aspect-[4/5] rounded-xl overflow-hidden bg-stone-100 relative">
            {a.image_url ? (
              <Image src={a.image_url} alt={a.title} className="w-full h-full" fittingType="fill" />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center text-stone-300">
                <CameraOff className="w-6 h-6" />
                <span className="text-[10px] mt-1">No photo</span>
              </div>
            )}
          </div>
          <div className="mt-2">
            <p className="text-sm font-medium text-stone-900 truncate">{a.title}</p>
            <p className="text-xs text-stone-500 truncate">{a.medium}</p>
            <p className="text-[11px] text-stone-400 mt-0.5">{a.year}</p>
          </div>
        </div>
      ))}
      {!readOnly && (
        <button
          onClick={() => setShowForm(true)}
          className="aspect-[4/5] rounded-xl border border-dashed border-stone-300 grid place-items-center text-stone-400 hover:bg-stone-50 transition"
          aria-label="Add work"
        >
          <Plus className="w-6 h-6" />
        </button>
      )}
    </div>
  );
}