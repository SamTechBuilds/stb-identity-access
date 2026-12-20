import { Navigate, Outlet } from "react-router-dom";
import { useSession } from "../../lib/authClient";

export function RequireRole({ role }: { role: "admin" | "member" }) {
  const { data, isPending } = useSession();

  if (isPending) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-navy-950">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-accent-500 border-t-transparent" />
      </div>
    );
  }

  if (!data?.user) return <Navigate to="/login" replace />;

  // Members never see the admin console; admins can still browse the
  // member portal views if they need to.
  if (role === "admin" && data.user.role !== "admin") return <Navigate to="/portal/profile" replace />;

  return <Outlet />;
}
