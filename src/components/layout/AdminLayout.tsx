import { NavLink, Outlet, Link } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  Building2,
  ScrollText,
  Settings,
  LogOut,
  Search,
  Bell,
} from "lucide-react";
import { useSession, signOut } from "../../lib/authClient";

const NAV = [
  { to: "/admin/overview", label: "Overview", icon: LayoutDashboard },
  { to: "/admin/members", label: "Members", icon: Users },
  { to: "/admin/departments", label: "Departments", icon: Building2 },
  { to: "/admin/audit-logs", label: "Audit Logs", icon: ScrollText },
  { to: "/admin/settings", label: "Settings", icon: Settings },
];

export function AdminLayout() {
  const { data } = useSession();

  return (
    <div className="flex min-h-screen bg-navy-950">
      <aside className="hidden w-64 shrink-0 flex-col border-r border-white/[0.06] bg-navy-900/60 lg:flex">
        <Link to="/" className="flex items-center gap-2.5 px-6 py-6">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent-500/15 ring-1 ring-accent-400/30">
            <span className="font-display text-sm font-extrabold text-accent-400">S</span>
          </div>
          <div className="leading-tight">
            <p className="font-display text-[13px] font-extrabold text-white">STB Identity</p>
            <p className="text-[10px] text-silver-400">Admin Console</p>
          </div>
        </Link>

        <nav className="flex-1 space-y-1 px-3">
          {NAV.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-accent-500/12 text-accent-400 ring-1 ring-accent-400/20"
                    : "text-silver-300 hover:bg-white/[0.04] hover:text-white"
                }`
              }
            >
              <Icon size={17} strokeWidth={2.1} />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="m-3 flex items-center gap-3 rounded-xl bg-white/[0.04] p-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-accent-500/15 text-sm font-bold text-accent-400">
            {data?.user.name?.[0]?.toUpperCase() ?? "A"}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-semibold text-white">{data?.user.name}</p>
            <p className="truncate text-[11px] text-silver-400">Administrator</p>
          </div>
          <button onClick={() => signOut()} className="text-silver-400 hover:text-white">
            <LogOut size={15} />
          </button>
        </div>
      </aside>

      <div className="flex min-h-screen flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-white/[0.06] bg-navy-900/40 px-5 py-4 backdrop-blur sm:px-8">
          <div className="hidden items-center gap-2 rounded-lg bg-white/[0.05] px-3 py-2 ring-1 ring-white/[0.06] sm:flex sm:w-72">
            <Search size={15} className="text-silver-400" />
            <input
              placeholder="Search members, cards, logs…"
              className="w-full bg-transparent text-sm text-silver-100 placeholder:text-silver-400 focus:outline-none"
            />
          </div>
          <p className="font-display text-sm font-bold text-white sm:hidden">STB Identity</p>
          <div className="flex items-center gap-4">
            <button className="relative text-silver-300 hover:text-white">
              <Bell size={18} />
              <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-accent-500" />
            </button>
          </div>
        </header>
        <main className="flex-1 p-5 sm:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
