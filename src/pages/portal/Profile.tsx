import { useEffect, useState } from "react";
import { Mail, Building2, Briefcase, Calendar } from "lucide-react";
import { Panel, SectionLabel, Badge, LoadingState } from "../../components/ui/Primitives";
import { StatusBadge } from "../../components/ui/StatusBadge";
import { IllustratedAvatar } from "../../components/avatar/IllustratedAvatar";
import { ChangePasswordCard } from "../../components/account/ChangePasswordCard";
import { endpoints, type Member, type IdentityCard, type Department, type Role } from "../../lib/api";

const TYPE_LABEL: Record<string, string> = {
  employee: "Employee",
  intern: "Intern",
  contractor: "Contractor",
};

export function Profile() {
  const [me, setMe] = useState<Member | null>(null);
  const [card, setCard] = useState<IdentityCard | null>(null);
  const [department, setDepartment] = useState<Department | null>(null);
  const [role, setRole] = useState<Role | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([endpoints.me(), endpoints.myCard(), endpoints.departments(), endpoints.roles()])
      .then(([member, { card }, departments, roles]) => {
        setMe(member);
        setCard(card);
        setDepartment(departments.find((d) => d.id === member.departmentId) ?? null);
        setRole(roles.find((r) => r.id === member.roleId) ?? null);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingState />;
  if (!me) return <p className="text-center text-silver-400">No profile is linked to this account yet.</p>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-white">My Profile</h1>
        <p className="mt-1 text-sm text-silver-400">Your personal information on file with Sam Tech Builds.</p>
      </div>

      <Panel className="p-6">
        <div className="flex flex-wrap items-center gap-5">
          <IllustratedAvatar variant={me.avatarKey} className="h-24 w-24 rounded-2xl ring-1 ring-white/10" />
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <h2 className="font-display text-xl font-extrabold text-white">{me.fullName}</h2>
              <Badge>{TYPE_LABEL[me.memberType]}</Badge>
            </div>
            <p className="text-sm text-accent-400">{me.title}</p>
            {card && (
              <div className="mt-2">
                <StatusBadge status={card.status} />
              </div>
            )}
          </div>
        </div>

        <div className="mt-6 grid gap-5 border-t border-white/[0.06] pt-6 sm:grid-cols-2">
          <InfoRow icon={Mail} label="Email" value={me.email} />
          <InfoRow icon={Building2} label="Department" value={department?.name ?? "—"} />
          <InfoRow icon={Briefcase} label="Role" value={role?.name ?? "—"} />
          <InfoRow icon={Calendar} label="Member since" value={new Date(me.createdAt).toLocaleDateString()} />
        </div>
      </Panel>

      <Panel className="p-6">
        <SectionLabel>Identity number</SectionLabel>
        <p className="mt-2 font-mono text-lg font-semibold text-white">{card?.identityNumber ?? "Not yet issued"}</p>
        <p className="mt-1 text-xs text-silver-400">
          This number is permanent and stays with you for as long as you're part of the team,
          even if your department or role changes.
        </p>
      </Panel>

      <ChangePasswordCard />
    </div>
  );
}

function InfoRow({ icon: Icon, label, value }: { icon: typeof Mail; label: string; value: string }) {
  return (
    <div className="flex items-start gap-3">
      <div className="mt-0.5 rounded-lg bg-white/[0.05] p-2 text-accent-400">
        <Icon size={15} />
      </div>
      <div>
        <p className="text-[11px] uppercase tracking-widest2 text-silver-500">{label}</p>
        <p className="text-sm text-silver-100">{value}</p>
      </div>
    </div>
  );
}
