import { useEffect, useState } from "react";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { Compass, MapPin, Bell, User, Menu, X, MessageCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import PersonaToggle from "@/components/PersonaToggle";

export default function Layout() {
  const location = useLocation();
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [persona, setPersona] = useState(null);
  const [unread, setUnread] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const u = await base44.auth.me();
        if (!active) return;
        setUser(u);
        setPersona(u.persona || "art_lover");
        const n = await base44.entities.Notification.filter({ read: false }, "-created_date", 100);
        if (active) setUnread(n.length);
      } catch {
        /* not logged in */
      }
    })();
    return () => {
      active = false;
    };
  }, [location.pathname]);

  const navItems =
    persona === "artist"
      ? [
          { to: "/", label: "Discover", icon: Compass },
          { to: "/messages", label: "Messages", icon: MessageCircle },
          { to: "/my-studio", label: "My Studio", icon: MapPin },
          { to: "/notifications", label: "Alerts", icon: Bell },
        ]
      : [
          { to: "/", label: "Discover", icon: Compass },
          { to: "/messages", label: "Messages", icon: MessageCircle },
          { to: "/my-profile", label: "My Profile", icon: User },
          { to: "/notifications", label: "Alerts", icon: Bell },
        ];

  const switchPersona = async (next) => {
    if (next === persona) return;
    setPersona(next);
    setMenuOpen(false);
    try {
      const updated = await base44.auth.updateMe({ persona: next });
      setUser(updated);
    } catch {
      /* ignore */
    }
    if (next === "artist") navigate("/my-studio");
    else navigate("/my-profile");
  };

  return (
    <div className="min-h-screen bg-stone-50 flex flex-col">
      {/* Top bar */}
      <header className="sticky top-0 z-40 bg-white/80 backdrop-blur border-b border-stone-200">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 group">
            <div className="w-8 h-8 rounded-full bg-stone-900 text-white grid place-items-center font-semibold tracking-tight">
              O
            </div>
            <span className="font-semibold tracking-tight text-stone-900 group-hover:opacity-70 transition">
              Open Studio
            </span>
            <span className="hidden sm:inline text-xs text-stone-400 ml-1">Bushwick</span>
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            {navItems.map((item) => {
              const active = location.pathname === item.to;
              const Icon = item.icon;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={cn(
                    "relative px-3 py-2 rounded-full text-sm flex items-center gap-2 transition",
                    active ? "bg-stone-900 text-white" : "text-stone-600 hover:bg-stone-100"
                  )}
                >
                  <Icon className="w-4 h-4" />
                  {item.label}
                  {item.to === "/notifications" && unread > 0 && (
                    <span className="absolute -top-1 -right-1 min-w-5 h-5 px-1 rounded-full bg-rose-500 text-white text-[10px] grid place-items-center font-medium">
                      {unread > 99 ? "99+" : unread}
                    </span>
                  )}
                </Link>
              );
            })}
            <PersonaToggle value={persona} onChange={switchPersona} className="ml-2" />
          </nav>

          <button
            className="md:hidden p-2 -mr-2"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label="Menu"
          >
            {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {menuOpen && (
          <div className="md:hidden border-t border-stone-200 bg-white">
            <div className="px-4 py-2 flex flex-col">
              {navItems.map((item) => {
                const active = location.pathname === item.to;
                const Icon = item.icon;
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={() => setMenuOpen(false)}
                    className={cn(
                      "py-3 flex items-center gap-3 border-b border-stone-100",
                      active ? "text-stone-900 font-medium" : "text-stone-600"
                    )}
                  >
                    <Icon className="w-4 h-4" />
                    {item.label}
                    {item.to === "/notifications" && unread > 0 && (
                      <span className="ml-auto text-xs text-rose-500 font-medium">{unread} new</span>
                    )}
                  </Link>
                );
              })}
              <div className="py-3">
                <PersonaToggle value={persona} onChange={switchPersona} />
              </div>
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>
    </div>
  );
}