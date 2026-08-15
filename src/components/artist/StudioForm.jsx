import { useState } from "react";
import { base44 } from "@/api/base44Client";
import { MapContainer, TileLayer, CircleMarker, useMapEvents, Tooltip } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { Loader2, MapPin, Check, ImageIcon, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Image } from "@/components/ui/image";

const BUSHWICK = [40.6958, -73.9171];
const ACCESS_FLAGS = ["Wheelchair accessible", "Elevator", "Stairs only"];

function ClickHandler({ onPick }) {
  useMapEvents({
    click(e) {
      onPick(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
}

// Snap exact coords to a ~250m grid for the public approximate pin.
function snapApprox(v) {
  return Math.round(v / 0.0025) * 0.0025;
}

export default function StudioForm({ existing, accessExisting, onSaved, onCancel }) {
  const [name, setName] = useState(existing?.name || "");
  const [neighborhood, setNeighborhood] = useState(existing?.neighborhood || "Bushwick");
  const [disclosure, setDisclosure] = useState(existing?.disclosure_level || "approximate");
  const [capacity, setCapacity] = useState(existing?.default_capacity ?? "");
  const [flags, setFlags] = useState(existing?.accessibility_flags || []);
  const [address, setAddress] = useState(existing?.address_line || "");
  const [accessNotes, setAccessNotes] = useState(accessExisting?.access_notes || "");
  const [lat, setLat] = useState(existing?.exact_lat ?? BUSHWICK[0]);
  const [lng, setLng] = useState(existing?.exact_lng ?? BUSHWICK[1]);
  const [picked, setPicked] = useState(!!existing?.exact_lat);
  const [coverImage, setCoverImage] = useState(existing?.cover_image || null);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const toggleFlag = (f) =>
    setFlags((prev) => (prev.includes(f) ? prev.filter((x) => x !== f) : [...prev, f]));

  const pick = (la, ln) => {
    setLat(la);
    setLng(ln);
    setPicked(true);
  };

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError("");
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      setCoverImage(file_url);
    } catch (err) {
      setError("Couldn't upload image");
    } finally {
      setUploading(false);
    }
  };

  const save = async () => {
    if (!name.trim()) return setError("Add a studio name");
    if (!picked) return setError("Tap the map to set your studio's location");
    setSaving(true);
    setError("");
    try {
      const u = await base44.auth.me();
      const approxLat = snapApprox(lat);
      const approxLng = snapApprox(lng);
      const studioPayload = {
        name: name.trim(),
        neighborhood,
        disclosure_level: disclosure,
        default_capacity: capacity === "" ? null : Number(capacity),
        accessibility_flags: flags,
        exact_lat: lat,
        exact_lng: lng,
        approx_lat: approxLat,
        approx_lng: approxLng,
        address_line: address,
        cover_image: coverImage,
      };
      let studioId = existing?.id;
      if (existing) {
        await base44.entities.Studio.update(existing.id, studioPayload);
      } else {
        const prof = await base44.entities.ArtistProfile.filter({ user_id: u.id });
        const studio = await base44.entities.Studio.create({
          ...studioPayload,
          artist_profile_id: prof[0]?.id,
          artist_user_id: u.id,
          artist_name: prof[0]?.display_name || "",
        });
        studioId = studio.id;
      }
      // StudioAccess (exact address + access notes), only readable by artist + intent visitors
      const existingAccess = await base44.entities.StudioAccess.filter({ studio_id: studioId });
      const accessPayload = {
        studio_id: studioId,
        exact_lat: lat,
        exact_lng: lng,
        address_line: address,
        access_notes: accessNotes,
      };
      if (existingAccess[0]) {
        await base44.entities.StudioAccess.update(existingAccess[0].id, accessPayload);
      } else {
        await base44.entities.StudioAccess.create({
          ...accessPayload,
          artist_user_id: u.id,
          revealed_to: [],
        });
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
        <h2 className="font-semibold text-stone-900">{existing ? "Edit studio" : "Add your studio"}</h2>
        <p className="text-sm text-stone-500 mt-0.5">
          Your exact address is only shared with visitors after they signal they're coming.
        </p>
      </div>

      <div>
        <label className="text-sm font-medium text-stone-700 block mb-1">Cover image</label>
        <div className="flex items-center gap-3">
          <div className="relative w-20 h-20 rounded-xl overflow-hidden bg-stone-100 shrink-0">
            {coverImage ? (
              <>
                <Image src={coverImage} alt="Studio cover" fittingType="fill" className="w-full h-full" />
                <button
                  type="button"
                  onClick={() => setCoverImage(null)}
                  className="absolute top-1 right-1 w-5 h-5 rounded-full bg-black/50 text-white grid place-items-center hover:bg-black/70"
                >
                  <X className="w-3 h-3" />
                </button>
              </>
            ) : (
              <div className="w-full h-full grid place-items-center text-stone-300">
                <ImageIcon className="w-6 h-6" />
              </div>
            )}
          </div>
          <label className="inline-flex items-center gap-1.5 rounded-full border border-stone-200 px-3 py-2 text-sm cursor-pointer hover:bg-stone-50 transition">
            {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <ImageIcon className="w-4 h-4" />}
            {coverImage ? "Change" : "Upload"}
            <input type="file" accept="image/*" className="hidden" onChange={handleUpload} />
          </label>
        </div>
      </div>

      <div>
        <label className="text-sm font-medium text-stone-700 block mb-1">Studio name</label>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Studio 4F"
          className="w-full rounded-xl border border-stone-200 px-3 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-stone-400"
        />
      </div>

      <div>
        <label className="text-sm font-medium text-stone-700 block mb-1">
          Tap the map to set your exact location
        </label>
        <div className="rounded-xl overflow-hidden border border-stone-200 h-56">
          <MapContainer center={[lat, lng]} zoom={15} className="w-full h-full" style={{ background: "#eef0ee" }}>
            <TileLayer
              url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
              attribution='&copy; OpenStreetMap &copy; CARTO'
            />
            <ClickHandler onPick={pick} />
            {picked && (
              <CircleMarker
                center={[lat, lng]}
                radius={9}
                pathOptions={{ color: "#0a0a0a", fillColor: "#0a0a0a", fillOpacity: 0.5, weight: 2 }}
              >
                <Tooltip>Exact location</Tooltip>
              </CircleMarker>
            )}
          </MapContainer>
        </div>
        <p className="text-xs text-stone-400 mt-1">
          Visitors see an approximate, block-level pin until they signal they're coming.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="text-sm font-medium text-stone-700 block mb-1">Street address</label>
          <input
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="123 Wyckoff Ave, 4F"
            className="w-full rounded-xl border border-stone-200 px-3 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-stone-400"
          />
        </div>
        <div>
          <label className="text-sm font-medium text-stone-700 block mb-1">Neighborhood</label>
          <input
            value={neighborhood}
            onChange={(e) => setNeighborhood(e.target.value)}
            className="w-full rounded-xl border border-stone-200 px-3 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-stone-400"
          />
        </div>
      </div>

      <div>
        <label className="text-sm font-medium text-stone-700 block mb-1">Access notes</label>
        <input
          value={accessNotes}
          onChange={(e) => setAccessNotes(e.target.value)}
          placeholder="Buzzer 4F, text when you arrive"
          className="w-full rounded-xl border border-stone-200 px-3 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-stone-400"
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="text-sm font-medium text-stone-700 block mb-1">Visitors at once</label>
          <input
            type="number"
            min={1}
            value={capacity}
            onChange={(e) => setCapacity(e.target.value)}
            placeholder="∞"
            className="w-full rounded-xl border border-stone-200 px-3 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-stone-400"
          />
        </div>
        <div>
          <label className="text-sm font-medium text-stone-700 block mb-1">Address sharing</label>
          <select
            value={disclosure}
            onChange={(e) => setDisclosure(e.target.value)}
            className="w-full rounded-xl border border-stone-200 px-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-1 focus:ring-stone-400"
          >
            <option value="approximate">Reveal on intent (recommended)</option>
            <option value="free">Show exact address publicly</option>
          </select>
        </div>
      </div>

      <div>
        <label className="text-sm font-medium text-stone-700 block mb-1">Accessibility</label>
        <div className="flex flex-wrap gap-2">
          {ACCESS_FLAGS.map((f) => {
            const on = flags.includes(f);
            return (
              <button
                key={f}
                type="button"
                onClick={() => toggleFlag(f)}
                className={cn(
                  "px-3 py-1.5 rounded-full text-sm border transition",
                  on
                    ? "bg-stone-900 text-white border-stone-900"
                    : "bg-white text-stone-600 border-stone-200 hover:bg-stone-50"
                )}
              >
                {f}
              </button>
            );
          })}
        </div>
      </div>

      {error && <div className="text-sm text-rose-600 bg-rose-50 rounded-lg p-2">{error}</div>}

      <div className="flex gap-2">
        <button
          onClick={save}
          disabled={saving}
          className="flex-1 inline-flex items-center justify-center gap-2 rounded-full bg-stone-900 text-white py-3 font-medium hover:bg-stone-800 disabled:opacity-60 transition"
        >
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
          {existing ? "Save studio" : "Add studio"}
        </button>
        {onCancel && (
          <button
            onClick={onCancel}
            className="px-4 rounded-full border border-stone-200 text-stone-600 hover:bg-stone-50"
          >
            Cancel
          </button>
        )}
      </div>
    </div>
  );
}