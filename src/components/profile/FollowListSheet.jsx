import { Link } from "react-router-dom";
import { X } from "lucide-react";

export default function FollowListSheet({ title, items, onClose }) {
  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center" onClick={onClose}>
      <div className="absolute inset-0 bg-black/40" />
      <div
        className="relative w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-3xl max-h-[80vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-4 border-b border-stone-100">
          <h3 className="font-semibold text-stone-900">{title}</h3>
          <button onClick={onClose} className="p-1 text-stone-400 hover:text-stone-700" aria-label="Close">
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="overflow-y-auto p-2">
          {items.length === 0 ? (
            <p className="text-sm text-stone-500 p-8 text-center">Nothing here yet.</p>
          ) : (
            items.map((it, i) => (
              <div key={i} className="flex items-center gap-3 p-3 rounded-xl hover:bg-stone-50">
                <div className="w-10 h-10 rounded-full bg-stone-100 grid place-items-center text-stone-500 shrink-0 text-sm font-medium">
                  {(it.name || "?").charAt(0).toUpperCase()}
                </div>
                {it.to ? (
                  <Link to={it.to} onClick={onClose} className="min-w-0 flex-1 font-medium text-stone-900 truncate">
                    {it.name}
                  </Link>
                ) : (
                  <div className="min-w-0 flex-1 font-medium text-stone-900 truncate">{it.name}</div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}