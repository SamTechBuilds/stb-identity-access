import type { ButtonHTMLAttributes, HTMLAttributes, ReactNode } from "react";

export function Panel({
  children,
  className = "",
  ...rest
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={`rounded-2xl border border-white/[0.06] bg-navy-800/60 backdrop-blur-sm shadow-card ${className}`}
      {...rest}
    >
      {children}
    </div>
  );
}

export function Button({
  children,
  variant = "primary",
  size = "md",
  className = "",
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md";
}) {
  const base =
    "inline-flex items-center justify-center gap-2 rounded-lg font-semibold transition-all duration-150 disabled:opacity-40 disabled:pointer-events-none active:scale-[0.98]";
  const sizes = size === "sm" ? "text-xs px-3 py-1.5" : "text-sm px-4 py-2.5";
  const variants: Record<string, string> = {
    primary:
      "bg-accent-500 text-white hover:bg-accent-600 shadow-[0_8px_24px_-8px_rgba(47,111,237,0.6)]",
    secondary:
      "bg-white/[0.06] text-silver-100 hover:bg-white/[0.1] ring-1 ring-white/[0.08]",
    ghost: "text-silver-300 hover:bg-white/[0.05] hover:text-white",
    danger:
      "bg-rose-500/90 text-white hover:bg-rose-500 shadow-[0_8px_24px_-8px_rgba(225,29,72,0.55)]",
  };
  return (
    <button className={`${base} ${sizes} ${variants[variant]} ${className}`} {...rest}>
      {children}
    </button>
  );
}

export function Badge({
  children,
  tone = "neutral",
}: {
  children: ReactNode;
  tone?: "neutral" | "accent";
}) {
  const tones = {
    neutral: "bg-white/[0.06] text-silver-300 ring-white/[0.08]",
    accent: "bg-accent-500/10 text-accent-400 ring-accent-500/25",
  }[tone];
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold ring-1 ${tones}`}>
      {children}
    </span>
  );
}

export function SectionLabel({ children }: { children: ReactNode }) {
  return (
    <p className="text-[11px] font-bold uppercase tracking-widest2 text-silver-400">
      {children}
    </p>
  );
}

export function LoadingState() {
  return (
    <div className="flex min-h-[40vh] items-center justify-center">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-accent-500 border-t-transparent" />
    </div>
  );
}

export function StatTile({
  label,
  value,
  hint,
  icon,
}: {
  label: string;
  value: string | number;
  hint?: string;
  icon?: ReactNode;
}) {
  return (
    <Panel className="p-5">
      <div className="flex items-start justify-between">
        <SectionLabel>{label}</SectionLabel>
        {icon && <div className="text-accent-400">{icon}</div>}
      </div>
      <p className="mt-3 font-display text-3xl font-extrabold text-white">{value}</p>
      {hint && <p className="mt-1 text-xs text-silver-400">{hint}</p>}
    </Panel>
  );
}
