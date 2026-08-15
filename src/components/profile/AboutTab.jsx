import { MapPin, Globe, Instagram } from "lucide-react";

export default function AboutTab({ profile, studios }) {
  const studio = studios[0];
  const tags = profile.practice_tags || [];
  const empty = !profile.bio && tags.length === 0 && !studio && !profile.website && !profile.instagram;

  return (
    <div className="space-y-5">
      {profile.bio && <p className="text-sm text-stone-700 leading-relaxed">{profile.bio}</p>}

      {tags.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {tags.map((t) => (
            <span key={t} className="px-3 py-1 rounded-full bg-stone-100 text-stone-700 text-xs capitalize">
              {t}
            </span>
          ))}
        </div>
      )}

      {studio && (
        <div className="flex items-start gap-2 text-sm text-stone-600">
          <MapPin className="w-4 h-4 mt-0.5 text-stone-400 shrink-0" />
          <span>{studio.address_line || studio.neighborhood || "Bushwick"}</span>
        </div>
      )}

      <div className="flex flex-wrap gap-4">
        {profile.website && (
          <a
            href={profile.website}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 text-sm text-stone-700 hover:text-stone-900"
          >
            <Globe className="w-4 h-4 text-stone-400" /> Website
          </a>
        )}
        {profile.instagram && (
          <a
            href={profile.instagram}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 text-sm text-stone-700 hover:text-stone-900"
          >
            <Instagram className="w-4 h-4 text-stone-400" /> Instagram
          </a>
        )}
      </div>

      {empty && (
        <p className="text-sm text-stone-500">No details yet. Tap edit to add your bio, practice, and links.</p>
      )}
    </div>
  );
}