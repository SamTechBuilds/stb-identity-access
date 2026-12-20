import { useEffect, useState, useCallback } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  RefreshCw,
  PauseCircle,
  PlayCircle,
  Ban,
  History,
  Mail,
  AlertCircle,
  Pencil,
  Trash2,
} from "lucide-react";
import { Panel, Button, SectionLabel, Badge, LoadingState } from "../../components/ui/Primitives";
import { StatusBadge } from "../../components/ui/StatusBadge";
import { CardPreview } from "../../components/card/CardPreview";
import { IllustratedAvatar } from "../../components/avatar/IllustratedAvatar";
import {
  endpoints,
  ApiError,
  type Member,
  type IdentityCard,
  type CardIssuance,
  type Department,
  type Role,
} from "../../lib/api";

const TYPE_LABEL: Record<string, string> = {
  employee: "Employee",
  intern: "Intern",
  contractor: "Contractor",
};

export function MemberDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [member, setMember] = useState<Member | null>(null);
  const [card, setCard] = useState<IdentityCard | null>(null);
  const [issuance, setIssuance] = useState<CardIssuance | null>(null);
  const [history, setHistory] = useState<CardIssuance[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [roles, setRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionError, setActionError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    if (!id) return;
    setLoading(true);
    Promise.all([endpoints.memberDetail(id), endpoints.departments(), endpoints.roles()])
      .then(([detail, d, r]) => {
        setMember(detail.member);
        setCard(detail.card);
        setIssuance(detail.issuance);
        setHistory(detail.history);
        setDepartments(d);
        setRoles(r);
      })
      .catch(() => setMember(null))
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => load(), [load]);

  async function handleDelete() {
    if (!member) return;
    if (!window.confirm(`Delete ${member.fullName}'s profile and identity card? This cannot be undone.`)) return;
    setActionError(null);
    setBusy(true);
    try {
      await endpoints.deleteMember(member.id);
      navigate("/admin/members");
    } catch (e) {
      setActionError(e instanceof ApiError ? e.message : "Could not delete member.");
      setBusy(false);
    }
  }

  async function runAction(action: () => Promise<unknown>) {
    setActionError(null);
    setBusy(true);
    try {
      await action();
      load();
    } catch (e) {
      setActionError(e instanceof ApiError ? e.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  }

  if (loading) return <LoadingState />;

  if (!member) {
    return (
      <div className="text-center text-silver-400">
        Member not found. <Link to="/admin/members" className="text-accent-400">Back to directory</Link>
      </div>
    );
  }

  const department = departments.find((d) => d.id === member.departmentId);
  const role = roles.find((r) => r.id === member.roleId);

  return (
    <div className="space-y-6">
      <Link to="/admin/members" className="inline-flex items-center gap-1.5 text-xs font-medium text-silver-400 hover:text-white">
        <ArrowLeft size={14} /> Back to directory
      </Link>

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-center gap-4">
          <IllustratedAvatar variant={member.avatarKey} className="h-16 w-16 rounded-2xl ring-1 ring-white/10" />
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-display text-xl font-extrabold text-white">{member.fullName}</h1>
              <Badge>{TYPE_LABEL[member.memberType]}</Badge>
            </div>
            <p className="text-sm text-silver-400">
              {member.title} · {department?.name ?? "—"}
            </p>
            <p className="mt-0.5 flex items-center gap-1.5 text-xs text-silver-500">
              <Mail size={12} /> {member.email}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {card && <StatusBadge status={card.status} withSub size="lg" />}
          <Link
            to={`/admin/members/${member.id}/edit`}
            className="flex items-center gap-1.5 rounded-lg bg-white/[0.05] px-3.5 py-2 text-xs font-semibold text-silver-200 ring-1 ring-white/[0.08] hover:bg-white/[0.09]"
          >
            <Pencil size={13} /> Edit details
          </Link>
          <button
            onClick={handleDelete}
            disabled={busy}
            className="flex items-center gap-1.5 rounded-lg bg-rose-500/10 px-3.5 py-2 text-xs font-semibold text-rose-300 ring-1 ring-rose-400/25 hover:bg-rose-500/20 disabled:opacity-60"
          >
            <Trash2 size={13} /> Delete
          </button>
        </div>
      </div>

      {actionError && (
        <div className="flex items-center gap-2 rounded-lg bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-300 ring-1 ring-rose-400/25">
          <AlertCircle size={14} /> {actionError}
        </div>
      )}

      <div className="grid gap-5 lg:grid-cols-5">
        <div className="lg:col-span-2">
          <Panel className="p-5">
            <SectionLabel>Digital identity card</SectionLabel>
            <div className="mt-4">
              {card && issuance ? (
                <CardPreview
                  member={member}
                  card={card}
                  issuance={issuance}
                  department={department ? { id: department.id, name: department.name } : undefined}
                  role={role ? { id: role.id, name: role.name, departmentId: role.departmentId } : undefined}
                />
              ) : (
                <div className="space-y-4 rounded-xl border border-dashed border-white/15 p-8 text-center text-sm text-silver-400">
                  No identity card issued yet.
                  <div>
                    <Button
                      size="sm"
                      disabled={busy}
                      onClick={() => runAction(() => endpoints.issueCard(member.id))}
                    >
                      Issue identity card
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </Panel>
        </div>

        <div className="space-y-5 lg:col-span-3">
          {card && (
            <Panel className="p-5">
              <SectionLabel>Card actions</SectionLabel>
              <div className="mt-3 flex items-center justify-between rounded-lg bg-white/[0.04] px-3.5 py-2.5">
                <span className="text-xs text-silver-400">Permanent identity number</span>
                <span className="font-mono text-sm font-semibold text-white">{card.identityNumber}</span>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={busy || card.status === "revoked"}
                  onClick={() => runAction(() => endpoints.renewCard(member.id))}
                >
                  <RefreshCw size={14} /> Renew
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={busy || card.status === "revoked"}
                  onClick={() =>
                    runAction(() =>
                      card.status === "suspended"
                        ? endpoints.reactivateCard(member.id)
                        : endpoints.suspendCard(member.id)
                    )
                  }
                >
                  {card.status === "suspended" ? <PlayCircle size={14} /> : <PauseCircle size={14} />}
                  {card.status === "suspended" ? "Reactivate" : "Suspend"}
                </Button>
                <Button
                  variant="danger"
                  size="sm"
                  disabled={busy || card.status === "revoked"}
                  onClick={() => runAction(() => endpoints.revokeCard(member.id))}
                >
                  <Ban size={14} /> Revoke
                </Button>
              </div>
              <p className="mt-3 text-[11px] text-silver-500">
                Renewing keeps the identity number, deactivates the current QR token, issues a
                new one, and preserves this issuance in history.
              </p>
            </Panel>
          )}

          <Panel className="p-5">
            <div className="flex items-center gap-2">
              <History size={15} className="text-silver-400" />
              <SectionLabel>Issuance history</SectionLabel>
            </div>
            <div className="mt-3 space-y-2">
              {history.length === 0 && <p className="text-sm text-silver-400">No issuance history.</p>}
              {history.map((h) => (
                <div key={h.id} className="flex items-center justify-between rounded-lg bg-white/[0.03] px-3.5 py-2.5">
                  <div>
                    <p className="text-xs text-silver-300">
                      {new Date(h.issuedAt).toLocaleDateString()}{" "}
                      <span className="text-silver-500">→</span> {new Date(h.expiresAt).toLocaleDateString()}
                    </p>
                    <p className="font-mono text-[11px] text-silver-500">
                      {h.verificationToken} {!h.tokenActive && "(deactivated)"}
                    </p>
                  </div>
                  <StatusBadge status={h.status} size="sm" />
                </div>
              ))}
            </div>
          </Panel>

          <Panel className="p-5">
            <SectionLabel>Profile details</SectionLabel>
            <div className="mt-3 grid grid-cols-2 gap-x-6 gap-y-3 text-sm">
              <Field label="Member type" value={TYPE_LABEL[member.memberType]} />
              <Field label="Department" value={department?.name ?? "—"} />
              <Field label="Role" value={role?.name ?? "—"} />
              <Field label="Employment status" value={member.employmentStatus} />
              <Field label="Member since" value={new Date(member.createdAt).toLocaleDateString()} />
              <Field label="Avatar" value={member.avatarType === "illustrated" ? "Illustrated" : "Uploaded photo"} />
            </div>
          </Panel>
        </div>
      </div>
    </div>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-[11px] uppercase tracking-widest2 text-silver-500">{label}</p>
      <p className="mt-0.5 capitalize text-silver-100">{value}</p>
    </div>
  );
}
