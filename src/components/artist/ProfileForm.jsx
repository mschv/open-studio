import { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Image } from "@/components/ui/image";
import { PRACTICE_TAGS } from "@/lib/studio";
import { Loader2, Upload } from "lucide-react";
import { cn } from "@/lib/utils";

export default function ProfileForm({ existing, onSaved }) {
  const [name, setName] = useState(existing?.display_name || "");
  const [bio, setBio] = useState(existing?.bio || "");
  const [tags, setTags] = useState(existing?.practice_tags || []);
  const [neighborhood, setNeighborhood] = useState(existing?.neighborhood || "Bushwick");
  const [website, setWebsite] = useState(existing?.website || "");
  const [instagram, setInstagram] = useState(existing?.instagram || "");
  const [avatar, setAvatar] = useState(existing?.avatar || "");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const toggleTag = (t) =>
    setTags((prev) => (prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t]));

  const uploadAvatar = async (files) => {
    const file = files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      setAvatar(file_url);
    } catch {
      setError("Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const save = async () => {
    if (!name.trim()) {
      setError("Please add a display name");
      return;
    }
    setSaving(true);
    setError("");
    try {
      const u = await base44.auth.me();
      const payload = {
        display_name: name.trim(),
        bio,
        practice_tags: tags,
        neighborhood,
        website,
        instagram,
        avatar,
        work_images: existing?.work_images || [],
      };
      if (existing) {
        await base44.entities.ArtistProfile.update(existing.id, payload);
      } else {
        await base44.entities.ArtistProfile.create({ ...payload, user_id: u.id });
      }
      onSaved && onSaved();
    } catch (e) {
      setError(e.message || "Couldn't save");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="rounded-2xl border border-stone-200 bg-white p-5 space-y-5">
      <div>
        <h2 className="font-semibold text-stone-900">{existing ? "Edit your profile" : "Set up your artist profile"}</h2>
        <p className="text-sm text-stone-500 mt-0.5">
          This is what visitors see. You can change it anytime.
        </p>
      </div>

      <div>
        <label className="text-sm font-medium text-stone-700 block mb-1">Display name</label>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Mira Okonkwo"
          className="w-full rounded-xl border border-stone-200 px-3 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-stone-400"
        />
      </div>

      <div>
        <label className="text-sm font-medium text-stone-700 block mb-1">Short bio</label>
        <textarea
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          rows={3}
          placeholder="A line or two about your practice."
          className="w-full rounded-xl border border-stone-200 px-3 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-stone-400 resize-none"
        />
      </div>

      <div>
        <label className="text-sm font-medium text-stone-700 block mb-1">Your practice</label>
        <div className="flex flex-wrap gap-2">
          {PRACTICE_TAGS.map((t) => {
            const on = tags.includes(t);
            return (
              <button
                key={t}
                type="button"
                onClick={() => toggleTag(t)}
                className={cn(
                  "px-3 py-1.5 rounded-full text-sm capitalize border transition",
                  on
                    ? "bg-stone-900 text-white border-stone-900"
                    : "bg-white text-stone-600 border-stone-200 hover:bg-stone-50"
                )}
              >
                {t}
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <label className="text-sm font-medium text-stone-700 block mb-1">Neighborhood</label>
        <input
          value={neighborhood}
          onChange={(e) => setNeighborhood(e.target.value)}
          className="w-full rounded-xl border border-stone-200 px-3 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-stone-400"
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="text-sm font-medium text-stone-700 block mb-1">Website</label>
          <input
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
            placeholder="https://"
            className="w-full rounded-xl border border-stone-200 px-3 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-stone-400"
          />
        </div>
        <div>
          <label className="text-sm font-medium text-stone-700 block mb-1">Instagram</label>
          <input
            value={instagram}
            onChange={(e) => setInstagram(e.target.value)}
            placeholder="https://instagram.com/…"
            className="w-full rounded-xl border border-stone-200 px-3 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-stone-400"
          />
        </div>
      </div>

      <div>
        <label className="text-sm font-medium text-stone-700 block mb-1">Avatar</label>
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl overflow-hidden bg-stone-100 border border-stone-200 grid place-items-center shrink-0">
            {avatar ? (
              <Image src={avatar} alt="avatar" className="w-full h-full" fittingType="fill" />
            ) : (
              <span className="text-xl font-semibold text-stone-400">
                {(name || "?").charAt(0).toUpperCase()}
              </span>
            )}
          </div>
          <label className="inline-flex items-center gap-2 rounded-full border border-stone-200 px-4 py-2 text-sm text-stone-700 hover:bg-stone-50 cursor-pointer">
            {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
            {uploading ? "Uploading…" : avatar ? "Change avatar" : "Upload avatar"}
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => e.target.files?.length && uploadAvatar(e.target.files)}
            />
          </label>
        </div>
      </div>

      {error && <div className="text-sm text-rose-600 bg-rose-50 rounded-lg p-2">{error}</div>}

      <button
        onClick={save}
        disabled={saving}
        className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-stone-900 text-white py-3 font-medium hover:bg-stone-800 disabled:opacity-60 transition"
      >
        {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
        {existing ? "Save changes" : "Create profile"}
      </button>
    </div>
  );
}