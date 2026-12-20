import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Plus, Search, ChevronRight } from "lucide-react";
import { Panel, Button, Badge, LoadingState } from "../../components/ui/Primitives";
import { StatusBadge } from "../../components/ui/StatusBadge";
import { IllustratedAvatar } from "../../components/avatar/IllustratedAvatar";
import { endpoints, type Member, type IdentityCard, type Department } from "../../lib/api";
import type { MemberType } from "../../lib/api";

const TYPE_LABEL: Record<MemberType, string> = {
  employee: "Employee",
  intern: "Intern",
  contractor: "Contractor",
};

export function MemberDirectory() {
  const [rows, setRows] = useState<{ member: Member; card: IdentityCard | null }[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<MemberType | "all">("all");

  useEffect(() => {
    Promise.all([endpoints.members(), endpoints.departments()])
      .then(([m, d]) => {
        setRows(m);
        setDepartments(d);
      })
      .finally(() => setLoading(false));
  }, []);

  const deptName = (id: string | null) => departments.find((d) => d.id === id)?.name ?? "—";

  const filtered = useMemo(() => {
    return rows.filter(({ member: m }) => {
      const matchesQuery =
        m.fullName.toLowerCase().includes(query.toLowerCase()) ||
        m.title.toLowerCase().includes(query.toLowerCase());
      const matchesType = typeFilter === "all" || m.memberType === typeFilter;
      return matchesQuery && matchesType;
    });
  }, [rows, query, typeFilter]);

  if (loading) return <LoadingState />;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-white">Member Directory</h1>
          <p className="mt-1 text-sm text-silver-400">
            {rows.length} members across {departments.length} departments
          </p>
        </div>
        <Link to="/admin/members/new">
          <Button>
            <Plus size={16} /> Add member
          </Button>
        </Link>
      </div>

      <Panel className="p-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex flex-1 min-w-[220px] items-center gap-2 rounded-lg bg-white/[0.05] px-3 py-2 ring-1 ring-white/[0.08]">
            <Search size={15} className="text-silver-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by name or title…"
              className="w-full bg-transparent text-sm text-silver-100 placeholder:text-silver-400 focus:outline-none"
            />
          </div>
          <div className="flex gap-1.5">
            {(["all", "employee", "intern", "contractor"] as const).map((t) => (
              <button
                key={t}
                onClick={() => setTypeFilter(t)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  typeFilter === t
                    ? "bg-accent-500 text-white"
                    : "bg-white/[0.04] text-silver-300 hover:bg-white/[0.08]"
                }`}
              >
                {t === "all" ? "All" : TYPE_LABEL[t]}
              </button>
            ))}
          </div>
        </div>
      </Panel>

      <Panel className="overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-white/[0.06] text-left text-[11px] uppercase tracking-widest2 text-silver-400">
              <th className="px-5 py-3 font-semibold">Member</th>
              <th className="hidden px-5 py-3 font-semibold sm:table-cell">Department</th>
              <th className="hidden px-5 py-3 font-semibold md:table-cell">Identity #</th>
              <th className="px-5 py-3 font-semibold">Status</th>
              <th className="px-5 py-3" />
            </tr>
          </thead>
          <tbody>
            {filtered.map(({ member: m, card }) => (
              <tr key={m.id} className="border-b border-white/[0.04] last:border-0 hover:bg-white/[0.02]">
                <td className="px-5 py-3">
                  <Link to={`/admin/members/${m.id}`} className="flex items-center gap-3">
                    <IllustratedAvatar variant={m.avatarKey} className="h-9 w-9 rounded-lg" />
                    <div className="min-w-0">
                      <p className="truncate font-medium text-white">{m.fullName}</p>
                      <p className="truncate text-xs text-silver-400">{m.title}</p>
                    </div>
                  </Link>
                </td>
                <td className="hidden px-5 py-3 text-silver-300 sm:table-cell">{deptName(m.departmentId)}</td>
                <td className="hidden px-5 py-3 font-mono text-xs text-silver-300 md:table-cell">
                  {card?.identityNumber ?? "—"}
                </td>
                <td className="px-5 py-3">
                  {card ? <StatusBadge status={card.status} /> : <Badge>Unissued</Badge>}
                </td>
                <td className="px-5 py-3 text-right">
                  <Link to={`/admin/members/${m.id}`}>
                    <ChevronRight size={16} className="text-silver-500" />
                  </Link>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={5} className="px-5 py-10 text-center text-silver-400">
                  No members match your filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </Panel>
    </div>
  );
}
