import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import { Mail, Lock, ArrowRight, AlertCircle } from "lucide-react";
import { Button } from "../../components/ui/Primitives";
import { signIn, useSession } from "../../lib/authClient";

export function Login() {
  const navigate = useNavigate();
  const { data } = useSession();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const { error: signInError } = await signIn.email({ email, password });
    setLoading(false);
    if (signInError) {
      setError(signInError.message ?? "Invalid email or password.");
      return;
    }
    navigate(data?.user.role === "admin" ? "/admin/overview" : "/portal/profile");
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-navy-950 bg-radial-fade px-6">
      <div className="w-full max-w-sm animate-fade-up">
        <Link to="/" className="mb-8 flex items-center justify-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-accent-500/15 ring-1 ring-accent-400/30">
            <span className="font-display text-sm font-extrabold text-accent-400">S</span>
          </div>
          <span className="font-display text-sm font-extrabold tracking-wide text-white">
            STB IDENTITY
          </span>
        </Link>

        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-white/[0.06] bg-navy-800/60 p-7 shadow-card"
        >
          <h1 className="font-display text-xl font-extrabold text-white">Sign in</h1>
          <p className="mt-1 text-sm text-silver-400">Access your STB identity account.</p>

          {error && (
            <div className="mt-4 flex items-center gap-2 rounded-lg bg-rose-500/10 px-3 py-2.5 text-xs text-rose-300 ring-1 ring-rose-400/25">
              <AlertCircle size={14} /> {error}
            </div>
          )}

          <div className="mt-5 space-y-3">
            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold text-silver-300">Email</span>
              <div className="flex items-center gap-2 rounded-lg bg-white/[0.05] px-3 py-2.5 ring-1 ring-white/[0.08] focus-within:ring-accent-500/50">
                <Mail size={15} className="text-silver-400" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@samtechbuilds.com"
                  className="w-full bg-transparent text-sm text-silver-100 focus:outline-none"
                />
              </div>
            </label>
            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold text-silver-300">Password</span>
              <div className="flex items-center gap-2 rounded-lg bg-white/[0.05] px-3 py-2.5 ring-1 ring-white/[0.08] focus-within:ring-accent-500/50">
                <Lock size={15} className="text-silver-400" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••"
                  className="w-full bg-transparent text-sm text-silver-100 focus:outline-none"
                />
              </div>
            </label>
          </div>

          <Button type="submit" disabled={loading} className="mt-5 w-full">
            {loading ? "Signing in…" : "Continue"} <ArrowRight size={15} />
          </Button>
          <p className="mt-4 text-center text-[11px] text-silver-400">
            Accounts are provisioned by an administrator — there is no public sign-up.
          </p>
        </form>
      </div>
    </div>
  );
}
