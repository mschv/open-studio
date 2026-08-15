import { Image } from "@/components/ui/image";
import { Pencil } from "lucide-react";

export default function ProfileHeader({ profile, studios, followers, following, onEdit, onOpenSheet }) {
  const avatar = profile.avatar;
  const initial = (profile.display_name || "?").charAt(0).toUpperCase();
  const studio = studios[0];

  return (
    <div className="flex items-start gap-4">
      <div className="w-20 h-20 rounded-2xl overflow-hidden bg-stone-100 shrink-0 grid place-items-center">
        {avatar ? (
          <Image src={avatar} alt={profile.display_name} className="w-full h-full" fittingType="fill" />
        ) : (
          <span className="text-2xl font-semibold text-stone-400">{initial}</span>
        )}
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h1 className="text-xl font-semibold tracking-tight text-stone-900 truncate">
              {profile.display_name}
            </h1>
            {studio && (
              <p className="text-sm text-stone-500 truncate">
                {studio.address_line || studio.neighborhood || "Bushwick"}
              </p>
            )}
          </div>
          <button
            onClick={onEdit}
            className="p-2 -m-1 text-stone-700 hover:text-stone-900 shrink-0"
            aria-label="Edit profile"
          >
            <Pencil className="w-5 h-5" />
          </button>
        </div>

        <div className="flex gap-5 mt-2">
          <button onClick={() => onOpenSheet("followers")} className="text-left">
            <span className="font-semibold text-stone-900">{followers.length}</span>
            <span className="text-sm text-stone-500 ml-1">followers</span>
          </button>
          <button onClick={() => onOpenSheet("following")} className="text-left">
            <span className="font-semibold text-stone-900">{following.length}</span>
            <span className="text-sm text-stone-500 ml-1">following</span>
          </button>
        </div>
      </div>
    </div>
  );
}