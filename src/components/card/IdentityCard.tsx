import { QRCodeSVG } from "qrcode.react";
import type { Member, IdentityCard, CardIssuance, Department, Role } from "../../lib/api";
import { IllustratedAvatar } from "../avatar/IllustratedAvatar";
import { StatusBadge } from "../ui/StatusBadge";

const TYPE_LABEL: Record<Member["memberType"], string> = {
  employee: "Team Member",
  intern: "Intern",
  contractor: "Contractor",
};

function formatDate(d: string) {
  return new Date(d).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "2-digit",
  });
}

export function CardFace({
  member,
  card,
  issuance,
  department,
  role,
  face,
}: {
  member: Member;
  card: IdentityCard;
  issuance: CardIssuance;
  department?: Department;
  role?: Role;
  face: "front" | "back";
}) {
  const verifyUrl = `https://identity.samtechbuilds.com/verify/${issuance.verificationToken}`;

  if (face === "front") {
    return (
      <div className="relative aspect-[1.6/1] w-full overflow-hidden rounded-[20px] bg-gradient-to-br from-navy-800 via-navy-900 to-navy-950 ring-1 ring-white/[0.08] shadow-[0_30px_60px_-20px_rgba(0,0,0,0.65)]">
        {/* texture */}
        <div className="pointer-events-none absolute inset-0 bg-card-sheen" />
        <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-accent-500/10 blur-3xl" />
        <div className="pointer-events-none absolute inset-0 opacity-[0.04] [background-image:linear-gradient(90deg,#fff_1px,transparent_1px),linear-gradient(0deg,#fff_1px,transparent_1px)] [background-size:24px_24px]" />

        <div className="relative flex h-full flex-col justify-between p-5 sm:p-6">
          {/* header */}
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-md bg-accent-500/15 ring-1 ring-accent-400/30">
                <span className="font-display text-xs font-extrabold text-accent-400">S</span>
              </div>
              <div className="leading-tight">
                <p className="font-display text-[13px] font-extrabold tracking-wide text-white">
                  SAM TECH BUILDS
                </p>
                <p className="text-[9px] font-semibold uppercase tracking-widest2 text-silver-400">
                  Identity Platform
                </p>
              </div>
            </div>
            <StatusBadge status={card.status} size="sm" />
          </div>

          {/* body */}
          <div className="flex items-center gap-4">
            <div className="relative h-20 w-20 shrink-0 sm:h-24 sm:w-24">
              <div className="absolute inset-0 rounded-2xl ring-2 ring-accent-400/40" />
              <IllustratedAvatar variant={member.avatarKey} className="h-full w-full rounded-2xl" />
            </div>
            <div className="min-w-0">
              <p className="truncate font-display text-lg font-extrabold text-white sm:text-xl">
                {member.fullName}
              </p>
              <p className="truncate text-sm font-medium text-accent-400">{member.title}</p>
              <p className="mt-0.5 text-xs text-silver-400">
                {department?.name ?? "—"} · {TYPE_LABEL[member.memberType]}
              </p>
            </div>
          </div>

          {/* footer */}
          <div className="flex items-end justify-between border-t border-white/[0.07] pt-3">
            <div>
              <p className="text-[9px] font-semibold uppercase tracking-widest2 text-silver-400">
                Identity Number
              </p>
              <p className="font-mono text-sm font-semibold text-white">{card.identityNumber}</p>
            </div>
            <div className="text-right">
              <p className="text-[9px] font-semibold uppercase tracking-widest2 text-silver-400">
                Valid Through
              </p>
              <p className="font-mono text-sm font-semibold text-white">
                {formatDate(issuance.expiresAt)}
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative aspect-[1.6/1] w-full overflow-hidden rounded-[20px] bg-gradient-to-br from-navy-900 via-navy-950 to-navy-950 ring-1 ring-white/[0.08] shadow-[0_30px_60px_-20px_rgba(0,0,0,0.65)]">
      <div className="pointer-events-none absolute inset-0 bg-card-sheen" />
      <div className="relative flex h-full flex-col p-5 sm:p-6">
        <div className="h-7 w-full rounded-sm bg-[repeating-linear-gradient(135deg,#0A1128,#0A1128_6px,#13294B_6px,#13294B_12px)]" />

        <div className="mt-4 flex flex-1 items-center gap-5">
          <div className="rounded-xl bg-white p-2.5 shadow-lg">
            <QRCodeSVG value={verifyUrl} size={76} bgColor="#ffffff" fgColor="#0A1128" level="M" />
          </div>
          <div className="flex-1 space-y-2 text-xs">
            <Row label="Role" value={role?.name ?? member.title} />
            <Row label="Issued" value={formatDate(issuance.issuedAt)} />
            <Row label="Expires" value={formatDate(issuance.expiresAt)} />
            <Row label="Email" value={member.email} mono />
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-white/[0.07] pt-3">
          <p className="max-w-[70%] text-[9px] leading-snug text-silver-400">
            Scan to verify at identity.samtechbuilds.com. This card remains the property of
            Sam Tech Builds and must be surrendered upon request.
          </p>
          <p className="font-mono text-[10px] text-silver-400">{card.identityNumber}</p>
        </div>
      </div>
    </div>
  );
}

function Row({ label, value, mono = false }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-[10px] font-semibold uppercase tracking-widest2 text-silver-400">
        {label}
      </span>
      <span className={`truncate text-silver-100 ${mono ? "font-mono text-[11px]" : "text-xs font-medium"}`}>
        {value}
      </span>
    </div>
  );
}
