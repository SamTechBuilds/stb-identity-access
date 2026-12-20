import type { CardStatus } from "../../lib/api";
import { ShieldCheck, ShieldAlert, ShieldOff, ShieldX, ShieldQuestion } from "lucide-react";

const CONFIG: Record<
  CardStatus | "invalid",
  { label: string; sub: string; className: string; Icon: typeof ShieldCheck }
> = {
  active: {
    label: "Active",
    sub: "Valid STB identity",
    className: "bg-emerald-500/10 text-emerald-300 ring-emerald-400/30",
    Icon: ShieldCheck,
  },
  suspended: {
    label: "Suspended",
    sub: "Temporarily suspended",
    className: "bg-amber-500/10 text-amber-300 ring-amber-400/30",
    Icon: ShieldAlert,
  },
  expired: {
    label: "Expired",
    sub: "Card validity period ended",
    className: "bg-slate-500/10 text-slate-300 ring-slate-400/30",
    Icon: ShieldOff,
  },
  revoked: {
    label: "Revoked",
    sub: "Identity card officially revoked",
    className: "bg-rose-500/10 text-rose-300 ring-rose-400/30",
    Icon: ShieldX,
  },
  invalid: {
    label: "Invalid",
    sub: "Unrecognised verification token",
    className: "bg-slate-500/10 text-slate-400 ring-slate-400/20",
    Icon: ShieldQuestion,
  },
};

export function StatusBadge({
  status,
  withSub = false,
  size = "md",
}: {
  status: CardStatus | "invalid";
  withSub?: boolean;
  size?: "sm" | "md" | "lg";
}) {
  const c = CONFIG[status];
  const sizes = {
    sm: "text-[11px] px-2 py-0.5 gap-1",
    md: "text-xs px-2.5 py-1 gap-1.5",
    lg: "text-sm px-3.5 py-1.5 gap-2",
  }[size];
  const iconSize = { sm: 12, md: 14, lg: 17 }[size];

  return (
    <div className="inline-flex flex-col items-start gap-1">
      <span
        className={`inline-flex items-center rounded-full ring-1 font-semibold ${sizes} ${c.className}`}
      >
        <c.Icon size={iconSize} strokeWidth={2.4} />
        {c.label}
      </span>
      {withSub && <span className="text-xs text-silver-400">{c.sub}</span>}
    </div>
  );
}

export function statusMeta(status: CardStatus | "invalid") {
  return CONFIG[status];
}
