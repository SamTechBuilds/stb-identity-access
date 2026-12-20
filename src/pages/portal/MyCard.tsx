import { useEffect, useState } from "react";
import { Panel, SectionLabel, LoadingState } from "../../components/ui/Primitives";
import { CardPreview } from "../../components/card/CardPreview";
import { endpoints, type Member, type IdentityCard, type CardIssuance, type Department, type Role } from "../../lib/api";

export function MyCard() {
  const [me, setMe] = useState<Member | null>(null);
  const [card, setCard] = useState<IdentityCard | null>(null);
  const [issuance, setIssuance] = useState<CardIssuance | null>(null);
  const [department, setDepartment] = useState<Department | undefined>();
  const [role, setRole] = useState<Role | undefined>();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([endpoints.me(), endpoints.myCard(), endpoints.departments(), endpoints.roles()])
      .then(([member, cardData, departments, roles]) => {
        setMe(member);
        setCard(cardData.card);
        setIssuance(cardData.issuance);
        setDepartment(departments.find((d) => d.id === member.departmentId));
        setRole(roles.find((r) => r.id === member.roleId));
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingState />;
  if (!me) return <p className="text-center text-silver-400">No profile is linked to this account yet.</p>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-white">My Identity Card</h1>
        <p className="mt-1 text-sm text-silver-400">
          Your digital STB identity — present the QR code for instant verification.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <Panel className="p-6">
            {card && issuance ? (
              <CardPreview member={me} card={card} issuance={issuance} department={department} role={role} />
            ) : (
              <p className="text-center text-sm text-silver-400">
                No identity card has been issued yet. Contact an administrator.
              </p>
            )}
          </Panel>
        </div>

        <div className="space-y-5 lg:col-span-2">
          <Panel className="p-5">
            <SectionLabel>Card status</SectionLabel>
            <dl className="mt-3 space-y-2.5 text-sm">
              <div className="flex justify-between">
                <dt className="text-silver-400">Identity number</dt>
                <dd className="font-mono text-silver-100">{card?.identityNumber ?? "—"}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-silver-400">Issued</dt>
                <dd className="text-silver-100">{issuance ? new Date(issuance.issuedAt).toLocaleDateString() : "—"}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-silver-400">Expires</dt>
                <dd className="text-silver-100">{issuance ? new Date(issuance.expiresAt).toLocaleDateString() : "—"}</dd>
              </div>
            </dl>
          </Panel>
          <Panel className="p-5">
            <SectionLabel>Need help?</SectionLabel>
            <p className="mt-2 text-sm text-silver-300">
              If your card shows the wrong status or details, contact your administrator —
              members cannot edit their own identity records.
            </p>
          </Panel>
        </div>
      </div>
    </div>
  );
}
