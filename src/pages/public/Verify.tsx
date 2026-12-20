import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ShieldQuestion } from "lucide-react";
import { endpoints, type VerifyResult } from "../../lib/api";
import { IllustratedAvatar } from "../../components/avatar/IllustratedAvatar";
import { StatusBadge, statusMeta } from "../../components/ui/StatusBadge";

const TYPE_LABEL: Record<string, string> = {
  employee: "Team Member",
  intern: "Intern",
  contractor: "Contractor",
};

export function Verify() {
  const { token } = useParams();
  const [result, setResult] = useState<VerifyResult | null | undefined>(undefined);

  useEffect(() => {
    if (!token) return;
    endpoints
      .verify(token)
      .then((r) => setResult("status" in r && r.status === "invalid" ? null : (r as VerifyResult)))
      .catch(() => setResult(null));
  }, [token]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-navy-950 bg-radial-fade px-6 py-12">
      <div className="w-full max-w-md animate-fade-up">
        <Link to="/" className="mb-6 inline-flex items-center gap-1.5 text-xs font-medium text-silver-400 hover:text-white">
          <ArrowLeft size={14} /> Back to STB Identity
        </Link>

        <div className="overflow-hidden rounded-2xl border border-white/[0.06] bg-navy-800/60 shadow-card">
          <div className="border-b border-white/[0.06] bg-white/[0.02] px-6 py-4 text-center">
            <p className="text-[11px] font-semibold uppercase tracking-widest2 text-silver-400">
              Public Identity Verification
            </p>
          </div>

          {result === undefined ? (
            <div className="px-6 py-16 text-center text-sm text-silver-400">Checking token…</div>
          ) : !result ? (
            <div className="flex flex-col items-center gap-3 px-6 py-12 text-center">
              <ShieldQuestion size={40} className="text-silver-500" />
              <StatusBadge status="invalid" withSub />
              <p className="mt-1 text-xs text-silver-400">
                This verification token does not match any issued STB identity card. If you
                believe this is an error, contact identity@samtechbuilds.com.
              </p>
            </div>
          ) : (
            <VerifiedResult
              name={result.name}
              title={result.title}
              department={result.department ?? "—"}
              memberType={TYPE_LABEL[result.memberType]}
              avatarKey={result.avatarKey}
              identityNumber={result.identityNumber}
              status={result.status}
            />
          )}
        </div>

        <p className="mt-4 text-center text-[11px] text-silver-500">
          Only approved public identity details are shown. No contact information, internal
          identifiers, or audit history is exposed through this page.
        </p>
      </div>
    </div>
  );
}

function VerifiedResult({
  name,
  title,
  department,
  memberType,
  avatarKey,
  identityNumber,
  status,
}: {
  name: string;
  title: string;
  department: string;
  memberType: string;
  avatarKey: string;
  identityNumber: string;
  status: "active" | "suspended" | "expired" | "revoked";
}) {
  const meta = statusMeta(status);
  return (
    <div className="px-6 py-8 text-center">
      <div
        className={`mx-auto h-24 w-24 overflow-hidden rounded-2xl ring-4 ${
          status === "active"
            ? "ring-emerald-400/30"
            : status === "suspended"
            ? "ring-amber-400/30"
            : status === "expired"
            ? "ring-slate-400/30"
            : "ring-rose-400/30"
        }`}
      >
        <IllustratedAvatar variant={avatarKey} className="h-full w-full" />
      </div>
      <h2 className="mt-4 font-display text-xl font-extrabold text-white">{name}</h2>
      <p className="text-sm font-medium text-accent-400">{title}</p>
      <p className="mt-0.5 text-xs text-silver-400">
        {department} · {memberType}
      </p>

      <div className="mt-5 flex justify-center">
        <StatusBadge status={status} size="lg" />
      </div>
      <p className="mt-2 text-xs text-silver-400">{meta.sub}</p>

      <div className="mt-6 rounded-lg bg-white/[0.04] px-4 py-3">
        <p className="text-[10px] font-semibold uppercase tracking-widest2 text-silver-400">
          Identity Number
        </p>
        <p className="mt-0.5 font-mono text-sm font-semibold text-white">{identityNumber}</p>
      </div>
    </div>
  );
}
