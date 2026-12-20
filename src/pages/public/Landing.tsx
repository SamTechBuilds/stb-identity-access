import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import { ArrowRight, ShieldCheck, QrCode, Lock, Mail } from "lucide-react";
import { CardFace } from "../../components/card/IdentityCard";

// Illustrative sample shown on the marketing page only — not a live lookup.
const sampleMember = {
  id: "sample",
  authUserId: null,
  memberType: "employee" as const,
  fullName: "Samuel Reyes",
  title: "Founder & CEO",
  departmentId: "dept-exec",
  roleId: "role-founder",
  email: "sam@samtechbuilds.com",
  gender: "male" as const,
  avatarType: "illustrated" as const,
  avatarKey: "male-01",
  employmentStatus: "active" as const,
  createdAt: "2026-01-05",
  updatedAt: "2026-01-05",
};
const sampleCard = {
  id: "sample-card",
  memberId: "sample",
  identityNumber: "STB-2026-001",
  memberTypeAtIssuance: "employee" as const,
  originalIssuedAt: "2026-01-06",
  status: "active" as const,
  currentIssuanceId: "sample-issuance",
};
const sampleIssuance = {
  id: "sample-issuance",
  identityCardId: "sample-card",
  issuedAt: "2026-07-06",
  expiresAt: "2027-07-06",
  status: "active" as const,
  previousIssuanceId: null,
  verificationToken: "sample",
  tokenActive: true,
  createdAt: "2026-07-06",
};

export function Landing() {
  const navigate = useNavigate();
  const [token, setToken] = useState("");

  return (
    <div className="min-h-screen bg-navy-950 bg-radial-fade">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6 sm:px-8">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent-500/15 ring-1 ring-accent-400/30">
            <span className="font-display text-sm font-extrabold text-accent-400">S</span>
          </div>
          <span className="font-display text-sm font-extrabold tracking-wide text-white">
            STB IDENTITY
          </span>
        </div>
        <nav className="flex items-center gap-6 text-sm text-silver-300">
          <a href="#verify" className="hidden hover:text-white sm:inline">
            Verify an identity
          </a>
          <Link
            to="/login"
            className="rounded-lg bg-white/[0.06] px-4 py-2 font-semibold text-white ring-1 ring-white/[0.08] hover:bg-white/[0.1]"
          >
            Sign in
          </Link>
        </nav>
      </header>

      <section className="mx-auto grid max-w-6xl gap-12 px-6 pb-20 pt-10 sm:px-8 lg:grid-cols-2 lg:items-center lg:gap-8">
        <div className="animate-fade-up">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-accent-500/10 px-3 py-1 text-xs font-semibold text-accent-400 ring-1 ring-accent-400/25">
            <Lock size={12} /> Secure identity infrastructure
          </span>
          <h1 className="mt-5 font-display text-4xl font-extrabold leading-[1.1] text-white sm:text-5xl">
            One Identity.
            <br />
            One Team.
            <br />
            <span className="text-accent-400">One Standard.</span>
          </h1>
          <p className="mt-5 max-w-md text-silver-300">
            The official identity management platform for Sam Tech Builds — issue, manage and
            verify digital identity cards for every member of the team.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              to="/login"
              className="inline-flex items-center gap-2 rounded-lg bg-accent-500 px-5 py-3 text-sm font-semibold text-white shadow-[0_8px_24px_-8px_rgba(47,111,237,0.6)] hover:bg-accent-600"
            >
              Member sign in <ArrowRight size={16} />
            </Link>
            <a
              href="#verify"
              className="inline-flex items-center gap-2 rounded-lg bg-white/[0.06] px-5 py-3 text-sm font-semibold text-silver-100 ring-1 ring-white/[0.08] hover:bg-white/[0.1]"
            >
              Verify a card
            </a>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-sm animate-fade-up [animation-delay:150ms]">
          <div className="absolute -inset-6 -z-10 rounded-[32px] bg-accent-500/10 blur-3xl" />
          <p className="mb-3 text-center text-xs font-semibold uppercase tracking-widest2 text-silver-400">
            Sample identity card
          </p>
          <CardFace member={sampleMember} card={sampleCard} issuance={sampleIssuance} face="front" />
        </div>
      </section>

      <section id="verify" className="border-t border-white/[0.06] bg-navy-900/40 py-16">
        <div className="mx-auto max-w-6xl px-6 sm:px-8">
          <h2 className="font-display text-2xl font-extrabold text-white">Verify an STB identity</h2>
          <p className="mt-2 max-w-lg text-sm text-silver-300">
            Scan the QR code on the back of any STB identity card, or enter a verification token
            directly, to confirm a member's current status.
          </p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (token.trim()) navigate(`/verify/${encodeURIComponent(token.trim())}`);
            }}
            className="mt-6 flex max-w-lg gap-2"
          >
            <div className="flex flex-1 items-center gap-2 rounded-lg bg-white/[0.05] px-3.5 py-3 ring-1 ring-white/[0.08]">
              <QrCode size={16} className="text-silver-400" />
              <input
                value={token}
                onChange={(e) => setToken(e.target.value)}
                placeholder="Paste verification token…"
                className="w-full bg-transparent text-sm text-silver-100 placeholder:text-silver-400 focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="rounded-lg bg-accent-500 px-5 py-3 text-sm font-semibold text-white hover:bg-accent-600"
            >
              Verify
            </button>
          </form>
        </div>
      </section>

      <footer className="border-t border-white/[0.06] py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-6 text-xs text-silver-400 sm:flex-row sm:px-8">
          <span className="flex items-center gap-1.5">
            <ShieldCheck size={14} /> Sam Tech Builds · Identity Platform
          </span>
          <span className="flex items-center gap-1.5">
            <Mail size={13} /> identity@samtechbuilds.com
          </span>
        </div>
      </footer>
    </div>
  );
}
