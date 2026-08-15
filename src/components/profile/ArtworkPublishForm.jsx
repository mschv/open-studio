import { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Image } from "@/components/ui/image";
import { Loader2, Upload, X, Check } from "lucide-react";

export default function ArtworkPublishForm({ profile, user, onPublished, onCancel }) {
  const [imageUrl, setImageUrl] = useState("");
  const [title, setTitle] = useState("");
  const [medium, setMedium] = useState("");
  const [year, setYear] = useState("");
  const [uploading, setUploading] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [error, setError] = useState("");

  const uploadImage = async (files) => {
    const file = files?.[0];
    if (!file) return;
    setUploading(true);
    setError("");
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      setImageUrl(file_url);
    } catch {
      setError("Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const publish = async () => {
    if (!imageUrl) {
      setError("Add an image first");
      return;
    }
    if (!title.trim()) {
      setError("Add a title");
      return;
    }
    setPublishing(true);
    setError("");
    try {
      const u = user || (await base44.auth.me());
      let prof = profile;
      if (!prof) {
        const name = u?.full_name || u?.email?.split("@")[0] || "Artist";
        prof = await base44.entities.ArtistProfile.create({
          user_id: u.id,
          display_name: name,
          work_images: [],
        });
      }
      await base44.entities.Artwork.create({
        artist_profile_id: prof.id,
        artist_user_id: u.id,
        image_url: imageUrl,
        title: title.trim(),
        medium: medium.trim(),
        year: year.trim(),
      });
      onPublished && onPublished();
    } catch (e) {
      setError(e.message || "Couldn't publish");
    } finally {
      setPublishing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-white flex flex-col">
      <div className="flex items-center justify-between px-5 h-16 border-b border-stone-200">
        <button onClick={onCancel} className="p-2 -ml-2" aria-label="Cancel">
          <X className="w-5 h-5 text-stone-600" />
        </button>
        <h1 className="font-semibold text-stone-900">New work</h1>
        <button
          onClick={publish}
          disabled={publishing || uploading}
          className="inline-flex items-center gap-1.5 rounded-full bg-stone-900 text-white px-4 py-2 text-sm font-medium hover:bg-stone-800 disabled:opacity-60 transition"
        >
          {publishing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
          Publish
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-5 py-5 max-w-xl w-full mx-auto space-y-5">
        <div>
          {imageUrl ? (
            <div className="relative aspect-[4/5] rounded-2xl overflow-hidden bg-stone-100">
              <Image src={imageUrl} alt="artwork preview" className="w-full h-full" fittingType="fill" />
              <button
                onClick={() => setImageUrl("")}
                className="absolute top-2 right-2 w-8 h-8 rounded-full bg-black/60 text-white grid place-items-center"
                aria-label="Remove image"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <label className="block aspect-[4/5] rounded-2xl border border-dashed border-stone-300 grid place-items-center cursor-pointer hover:bg-stone-50">
              {uploading ? (
                <Loader2 className="w-6 h-6 animate-spin text-stone-400" />
              ) : (
                <Upload className="w-6 h-6 text-stone-400" />
              )}
              <span className="text-sm text-stone-500 mt-2">
                {uploading ? "Uploading…" : "Upload artwork image"}
              </span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => e.target.files?.length && uploadImage(e.target.files)}
              />
            </label>
          )}
        </div>

        <div>
          <label className="text-sm font-medium text-stone-700 block mb-1">Title</label>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Untitled"
            className="w-full rounded-xl border border-stone-200 px-3 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-stone-400"
          />
        </div>
        <div>
          <label className="text-sm font-medium text-stone-700 block mb-1">Medium</label>
          <input
            value={medium}
            onChange={(e) => setMedium(e.target.value)}
            placeholder="e.g. oil on canvas"
            className="w-full rounded-xl border border-stone-200 px-3 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-stone-400"
          />
        </div>
        <div>
          <label className="text-sm font-medium text-stone-700 block mb-1">Year</label>
          <input
            value={year}
            onChange={(e) => setYear(e.target.value)}
            placeholder="e.g. 2025"
            className="w-full rounded-xl border border-stone-200 px-3 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-stone-400"
          />
        </div>

        {error && <div className="text-sm text-rose-600 bg-rose-50 rounded-lg p-2">{error}</div>}
      </div>
    </div>
  );
}