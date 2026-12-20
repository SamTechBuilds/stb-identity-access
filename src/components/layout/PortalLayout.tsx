import { NavLink, Outlet, Link } from "react-router-dom";
import { User, IdCard, LogOut } from "lucide-react";
import { useSession, signOut } from "../../lib/authClient";

const NAV = [
  { to: "/portal/profile", label: "Profile", icon: User },
  { to: "/portal/card", label: "My Identity Card", icon: IdCard },
];

export function PortalLayout() {
  const { data } = useSession();

  return (
    <div className="min-h-screen bg-navy-950">
      <header className="sticky top-0 z-10 border-b border-white/[0.06] bg-navy-900/70 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-5 py-4 sm:px-8">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent-500/15 ring-1 ring-accent-400/30">
              <span className="font-display text-sm font-extrabold text-accent-400">S</span>
            </div>
            <div className="leading-tight">
              <p className="font-display text-[13px] font-extrabold text-white">STB Identity</p>
              <p className="text-[10px] text-silver-400">Member Portal</p>
            </div>
          </Link>
          <div className="flex items-center gap-3">
            <span className="hidden text-sm font-medium text-silver-200 sm:inline">{data?.user.name}</span>
            <button onClick={() => signOut()} className="text-silver-400 hover:text-white">
              <LogOut size={16} />
            </button>
          </div>
        </div>
        <div className="mx-auto flex max-w-5xl gap-1 px-5 pb-1 sm:px-8">
          {NAV.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex items-center gap-2 rounded-t-lg px-4 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? "border-b-2 border-accent-500 text-white"
                    : "border-b-2 border-transparent text-silver-400 hover:text-silver-200"
                }`
              }
            >
              <Icon size={15} />
              {label}
            </NavLink>
          ))}
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-5 py-8 sm:px-8">
        <Outlet />
      </main>
    </div>
  );
}
