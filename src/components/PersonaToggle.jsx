import { Palette, Eye } from "lucide-react";
import { cn } from "@/lib/utils";

export default function PersonaToggle({ value, onChange, className }) {
  const options = [
    { id: "artist", label: "Artist", icon: Palette },
    { id: "art_lover", label: "Art Lover", icon: Eye },
  ];
  return (
    <div className={cn("inline-flex items-center rounded-full bg-stone-100 p-1", className)}>
      {options.map((o) => {
        const active = value === o.id;
        const Icon = o.icon;
        return (
          <button
            key={o.id}
            type="button"
            onClick={() => onChange(o.id)}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition",
              active ? "bg-white text-stone-900 shadow-sm" : "text-stone-500 hover:text-stone-800"
            )}
          >
            <Icon className="w-3.5 h-3.5" />
            {o.label}
          </button>
        );
      })}
    </div>
  );
}