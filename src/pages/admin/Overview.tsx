import { useEffect, useState } from "react";
import { Users, IdCard, ShieldAlert, ShieldX, ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import { StatTile, Panel, SectionLabel, LoadingState } from "../../components/ui/Primitives";
import { StatusBadge } from "../../components/ui/StatusBadge";
import { endpoints, type Member, type IdentityCard, type AuditLogEntry } from "../../lib/api";

export function Overview() {
  const [rows, setRows] = useState<{ member: Member; card: IdentityCard | null }[]>([]);
  const [logs, setLogs] = useState<AuditLogEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([endpoints.members(), endpoints.auditLogs()])
      .then(([m, l]) => {
        setRows(m);
        setLogs(l);
      })
      .finally(() => setLoading(false));
  }, []);

  const cards = rows.map((r) => r.card).filter((c): c is IdentityCard => Boolean(c));
  const active = cards.filter((c) => c.status === "active").length;
  const suspended = cards.filter((c) => c.status === "suspended").length;
  const revoked = cards.filter((c) => c.status === "revoked").length;

  if (loading) return <LoadingState />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-white">Overview</h1>
        <p className="mt-1 text-sm text-silver-400">
          A snapshot of identity issuance across Sam Tech Builds.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatTile label="Total members" value={rows.length} hint="Employees, interns & contractors" icon={<Users size={18} />} />
        <StatTile label="Active cards" value={active} hint={`of ${cards.length} issued`} icon={<IdCard size={18} />} />
        <StatTile label="Suspended" value={suspended} hint="Requires admin review" icon={<ShieldAlert size={18} />} />
        <StatTile label="Revoked" value={revoked} hint="Permanently invalidated" icon={<ShieldX size={18} />} />
      </div>

      <div className="grid gap-5 lg:grid-cols-5">
        <Panel className="p-6 lg:col-span-3">
          <div className="flex items-center justify-between">
            <SectionLabel>Recent identity cards</SectionLabel>
            <Link to="/admin/members" className="flex items-center gap-1 text-xs font-semibold text-accent-400 hover:underline">
              View all <ArrowUpRight size={13} />
            </Link>
          </div>
          <div className="mt-4 divide-y divide-white/[0.05]">
            {rows
              .filter((r) => r.card)
              .slice(0, 5)
              .map(({ member, card }) => (
                <Link
                  key={member.id}
                  to={`/admin/members/${member.id}`}
                  className="flex items-center justify-between py-3 hover:opacity-80"
                >
                  <div>
                    <p className="text-sm font-semibold text-white">{member.fullName}</p>
                    <p className="font-mono text-xs text-silver-400">{card!.identityNumber}</p>
                  </div>
                  <StatusBadge status={card!.status} />
                </Link>
              ))}
            {rows.filter((r) => r.card).length === 0 && (
              <p className="py-6 text-center text-sm text-silver-400">No identity cards issued yet.</p>
            )}
          </div>
        </Panel>

        <Panel className="p-6 lg:col-span-2">
          <SectionLabel>Audit activity</SectionLabel>
          <div className="mt-4 space-y-4">
            {logs.slice(0, 5).map((log) => (
              <div key={log.id} className="flex gap-3">
                <div className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent-400" />
                <div className="min-w-0">
                  <p className="text-sm text-silver-100">
                    <span className="font-semibold">{log.actorName}</span> {log.action.toLowerCase()}
                  </p>
                  {log.targetLabel && <p className="truncate text-xs text-silver-400">{log.targetLabel}</p>}
                  <p className="text-[11px] text-silver-500">{new Date(log.createdAt).toLocaleString()}</p>
                </div>
              </div>
            ))}
            {logs.length === 0 && <p className="text-sm text-silver-400">No activity yet.</p>}
          </div>
          <Link
            to="/admin/audit-logs"
            className="mt-4 flex items-center gap-1 text-xs font-semibold text-accent-400 hover:underline"
          >
            View full log <ArrowUpRight size={13} />
          </Link>
        </Panel>
      </div>
    </div>
  );
}
