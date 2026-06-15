import type { Session } from "@supabase/supabase-js";
import { Link, NavLink, useLocation } from "react-router-dom";
import {
  CalendarDays,
  CalendarX,
  Clock3,
  LayoutDashboard,
  LogOut,
  Settings,
  Sparkles,
  Users,
  ExternalLink,
  Menu,
  X,
} from "lucide-react";
import { useState } from "react";

interface Props {
  session: Session;
  children: React.ReactNode;
  onSignOut: () => void;
}

const nav = [
  { to: "/admin", end: true, label: "Overview", icon: LayoutDashboard },
  { to: "/admin/appointments", label: "Appointments", icon: Users },
  { to: "/admin/services", label: "Services", icon: Sparkles },
  { to: "/admin/hours", label: "Business Hours", icon: Clock3 },
  { to: "/admin/blocked-dates", label: "Blocked Dates", icon: CalendarX },
  { to: "/admin/settings", label: "Studio Settings", icon: Settings },
];

export default function AdminLayout({ session, onSignOut, children }: Props) {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const current = nav.find((n) =>
    n.end ? location.pathname === n.to : location.pathname.startsWith(n.to)
  );

  return (
    <div className="min-h-screen bg-pearl/40">
      {/* Mobile top bar */}
      <div className="lg:hidden sticky top-0 z-30 flex items-center justify-between border-b border-graphite/10 bg-ivory px-4 py-3">
        <Link to="/admin" className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-gold-300 to-gold-600 text-graphite">
            <CalendarDays className="h-4 w-4" />
          </span>
          <span className="font-display text-lg text-graphite">Studio</span>
        </Link>
        <button
          onClick={() => setOpen(true)}
          className="rounded-full border border-graphite/15 p-2"
          aria-label="Open menu"
        >
          <Menu className="h-4 w-4" />
        </button>
      </div>

      <div className="lg:flex">
        {/* Sidebar */}
        <aside
          className={`fixed inset-y-0 left-0 z-40 w-72 transform border-r border-graphite/10 bg-ivory transition-transform lg:static lg:translate-x-0 ${
            open ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <div className="flex h-full flex-col">
            <div className="flex items-center justify-between px-6 py-6">
              <Link to="/admin" className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-gold-300 to-gold-600 text-graphite shadow-soft">
                  <CalendarDays className="h-4 w-4" />
                </span>
                <div className="flex flex-col leading-none">
                  <span className="font-display text-lg text-graphite">
                    Studio
                  </span>
                  <span className="text-[10px] tracking-[0.3em] uppercase text-graphite/50">
                    Maison Verlaine
                  </span>
                </div>
              </Link>
              <button
                onClick={() => setOpen(false)}
                className="lg:hidden rounded-full border border-graphite/15 p-1.5"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <nav className="mt-4 flex-1 space-y-1 px-3">
              {nav.map((n) => (
                <NavLink
                  key={n.to}
                  to={n.to}
                  end={n.end}
                  onClick={() => setOpen(false)}
                  className={({ isActive }) =>
                    `group flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm transition ${
                      isActive
                        ? "bg-graphite text-ivory shadow-soft"
                        : "text-graphite/75 hover:bg-pearl"
                    }`
                  }
                >
                  <n.icon className="h-4 w-4" />
                  {n.label}
                </NavLink>
              ))}
            </nav>

            <div className="border-t border-graphite/10 p-4">
              <Link
                to="/"
                target="_blank"
                className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs tracking-[0.18em] uppercase text-graphite/55 hover:bg-pearl"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                View public site
              </Link>
              <div className="mt-4 rounded-2xl border border-graphite/10 bg-white/70 p-4">
                <p className="text-[10px] tracking-[0.25em] uppercase text-graphite/45">
                  Signed in as
                </p>
                <p
                  className="mt-1 truncate text-sm text-graphite"
                  title={session.user.email ?? ""}
                >
                  {session.user.email ?? "Studio admin"}
                </p>
                <button
                  onClick={onSignOut}
                  className="mt-3 inline-flex items-center gap-2 text-xs text-graphite/70 hover:text-graphite"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Sign out
                </button>
              </div>
            </div>
          </div>
        </aside>

        {/* Overlay for mobile */}
        {open && (
          <div
            className="fixed inset-0 z-30 bg-graphite/40 lg:hidden"
            onClick={() => setOpen(false)}
          />
        )}

        {/* Main area */}
        <div className="flex-1 min-w-0">
          <div className="mx-auto max-w-7xl px-5 py-8 lg:px-10 lg:py-10">
            <header className="flex flex-col gap-2 border-b border-graphite/10 pb-6 md:flex-row md:items-end md:justify-between">
              <div>
                <p className="text-[11px] tracking-[0.3em] uppercase text-graphite/45">
                  Dashboard
                </p>
                <h1 className="mt-1 font-display text-3xl text-graphite">
                  {current?.label ?? "Overview"}
                </h1>
              </div>
              <p className="text-sm text-graphite/55">
                {new Date().toLocaleDateString(undefined, {
                  weekday: "long",
                  month: "long",
                  day: "numeric",
                  year: "numeric",
                })}
              </p>
            </header>
            <div className="pt-8">{children}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
