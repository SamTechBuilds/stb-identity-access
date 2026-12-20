import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Upload, AlertCircle, CheckCircle2 } from "lucide-react";
import { Panel, Button, SectionLabel, LoadingState } from "../../components/ui/Primitives";
import { IllustratedAvatar, AVATAR_VARIANTS } from "../../components/avatar/IllustratedAvatar";
import { endpoints, ApiError, type Department, type Role, type Gender, type MemberType } from "../../lib/api";

export function MemberForm() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = Boolean(id);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [roles, setRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState(true);

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [title, setTitle] = useState("");
  const [departmentId, setDepartmentId] = useState<string>("");
  const [roleId, setRoleId] = useState<string>("");
  const [memberType, setMemberType] = useState<MemberType>("employee");
  const [employmentStatus, setEmploymentStatus] = useState<"active" | "inactive">("active");
  const [gender, setGender] = useState<Gender>("male");
  const [avatarMode, setAvatarMode] = useState<"illustrated" | "photo">("illustrated");
  const [avatar, setAvatar] = useState(AVATAR_VARIANTS[0]);
  const [currentAvatarKey, setCurrentAvatarKey] = useState<string | null>(null);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [provisionLogin, setProvisionLogin] = useState(true);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [created, setCreated] = useState<{ tempPassword: string | null } | null>(null);
  const [saved, setSaved] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const calls: [Promise<Department[]>, Promise<Role[]>] = [endpoints.departments(), endpoints.roles()];
    Promise.all(calls)
      .then(async ([d, r]) => {
        setDepartments(d);
        setRoles(r);
        if (isEdit && id) {
          const { member } = await endpoints.memberDetail(id);
          setFullName(member.fullName);
          setEmail(member.email);
          setTitle(member.title);
          setDepartmentId(member.departmentId ?? d[0]?.id ?? "");
          setRoleId(member.roleId ?? r[0]?.id ?? "");
          setMemberType(member.memberType);
          setEmploymentStatus(member.employmentStatus);
          setGender(member.gender);
          setAvatarMode(member.avatarType);
          if (member.avatarType === "illustrated") setAvatar(member.avatarKey);
          setCurrentAvatarKey(member.avatarKey);
        } else {
          setRoleId(r[0]?.id ?? "");
          setDepartmentId(d[0]?.id ?? "");
        }
      })
      .finally(() => setLoading(false));
  }, [id, isEdit]);

  const genderVariants = AVATAR_VARIANTS.filter((v) => v.startsWith(gender));

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      if (isEdit && id) {
        let finalAvatarType: "illustrated" | "photo" = avatarMode;
        let finalAvatarKey = avatarMode === "illustrated" ? avatar : currentAvatarKey ?? avatar;

        if (avatarMode === "photo" && photoFile) {
          const signed = await endpoints.avatarUploadSign(id);
          const form = new FormData();
          form.append("file", photoFile);
          form.append("api_key", signed.apiKey);
          form.append("timestamp", String(signed.timestamp));
          form.append("signature", signed.signature);
          form.append("folder", signed.folder);
          form.append("public_id", signed.publicId);
          const uploadRes = await fetch(`https://api.cloudinary.com/v1_1/${signed.cloudName}/image/upload`, {
            method: "POST",
            body: form,
          });
          const uploadJson = await uploadRes.json();
          if (!uploadRes.ok) throw new Error("Photo upload failed.");
          finalAvatarType = "photo";
          finalAvatarKey = uploadJson.public_id;
        }

        await endpoints.updateMember(id, {
          fullName,
          title,
          departmentId: departmentId || null,
          roleId: roleId || null,
          employmentStatus,
          avatarType: finalAvatarType,
          avatarKey: finalAvatarKey,
        });
        setSaved(true);
      } else {
        let finalAvatarType: "illustrated" | "photo" = avatarMode;
        let finalAvatarKey = avatar;

        // Member must exist before we can fold the upload into its folder path,
        // so for a photo we create the member first with a placeholder
        // illustrated avatar, then upload and patch it in — the API enforces
        // that only an admin or the member themself may complete this.
        const { member, tempPassword } = await endpoints.createMember({
          fullName,
          email,
          title,
          memberType,
          departmentId: departmentId || null,
          roleId: roleId || null,
          gender,
          avatarType: "illustrated",
          avatarKey: avatar,
          provisionLogin,
        });

        if (avatarMode === "photo" && photoFile) {
          const signed = await endpoints.avatarUploadSign(member.id);
          const form = new FormData();
          form.append("file", photoFile);
          form.append("api_key", signed.apiKey);
          form.append("timestamp", String(signed.timestamp));
          form.append("signature", signed.signature);
          form.append("folder", signed.folder);
          form.append("public_id", signed.publicId);
          const uploadRes = await fetch(`https://api.cloudinary.com/v1_1/${signed.cloudName}/image/upload`, {
            method: "POST",
            body: form,
          });
          const uploadJson = await uploadRes.json();
          if (uploadRes.ok) {
            finalAvatarType = "photo";
            finalAvatarKey = uploadJson.public_id;
            await endpoints.updateMember(member.id, {
              avatarType: finalAvatarType,
              avatarKey: finalAvatarKey,
            });
          }
        }

        setCreated({ tempPassword });
      }
    } catch (e) {
      setError(e instanceof ApiError ? e.message : isEdit ? "Could not save member." : "Could not create member.");
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) return <LoadingState />;

  if (saved && id) {
    return (
      <div className="mx-auto max-w-lg">
        <Panel className="p-7 text-center">
          <CheckCircle2 size={36} className="mx-auto text-emerald-400" />
          <h1 className="mt-3 font-display text-xl font-extrabold text-white">Changes saved</h1>
          <p className="mt-1 text-sm text-silver-400">{fullName}&apos;s profile has been updated.</p>
          <Button className="mt-6" onClick={() => navigate(`/admin/members/${id}`)}>
            Back to profile
          </Button>
        </Panel>
      </div>
    );
  }

  if (created) {
    return (
      <div className="mx-auto max-w-lg">
        <Panel className="p-7 text-center">
          <CheckCircle2 size={36} className="mx-auto text-emerald-400" />
          <h1 className="mt-3 font-display text-xl font-extrabold text-white">Member created</h1>
          <p className="mt-1 text-sm text-silver-400">
            {fullName} has been added. Issue their identity card from the member&apos;s profile page.
          </p>
          {created.tempPassword && (
            <div className="mt-5 rounded-lg bg-white/[0.04] px-4 py-3 text-left">
              <p className="text-[11px] font-semibold uppercase tracking-widest2 text-silver-400">
                Temporary password (share securely — shown once)
              </p>
              <p className="mt-1 font-mono text-sm font-semibold text-white">{created.tempPassword}</p>
            </div>
          )}
          <Button className="mt-6" onClick={() => navigate("/admin/members")}>
            Back to directory
          </Button>
        </Panel>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="mx-auto max-w-3xl space-y-6">
      <Link to="/admin/members" className="inline-flex items-center gap-1.5 text-xs font-medium text-silver-400 hover:text-white">
        <ArrowLeft size={14} /> Back to directory
      </Link>

      <div>
        <h1 className="font-display text-2xl font-extrabold text-white">{isEdit ? "Edit member" : "Add member"}</h1>
        <p className="mt-1 text-sm text-silver-400">
          {isEdit
            ? "Update this member's profile details, department, role or status."
            : "Create a profile and, optionally, provision login access."}
        </p>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-lg bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-300 ring-1 ring-rose-400/25">
          <AlertCircle size={14} /> {error}
        </div>
      )}

      <Panel className="p-6">
        <SectionLabel>Personal information</SectionLabel>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <TextField label="Full name" value={fullName} onChange={setFullName} placeholder="e.g. Jordan Blake" required />
          <TextField
            label="Email"
            value={email}
            onChange={setEmail}
            placeholder="jordan@samtechbuilds.com"
            type="email"
            required
            disabled={isEdit}
          />
          <TextField label="Title" value={title} onChange={setTitle} placeholder="e.g. Software Engineer" required />
          <SelectField
            label="Department"
            value={departmentId}
            onChange={setDepartmentId}
            options={departments.map((d) => ({ value: d.id, label: d.name }))}
          />
          <SelectField
            label="Role"
            value={roleId}
            onChange={setRoleId}
            options={roles.map((r) => ({ value: r.id, label: r.name }))}
          />
          <div>
            <p className="mb-1.5 text-xs font-semibold text-silver-300">Member category</p>
            <div className="flex gap-1.5">
              {(["employee", "intern", "contractor"] as MemberType[]).map((t) => (
                <button
                  key={t}
                  type="button"
                  disabled={isEdit}
                  onClick={() => setMemberType(t)}
                  className={`flex-1 rounded-lg px-3 py-2 text-xs font-semibold capitalize transition-colors ${
                    memberType === t ? "bg-accent-500 text-white" : "bg-white/[0.04] text-silver-300 hover:bg-white/[0.08]"
                  } ${isEdit ? "cursor-not-allowed opacity-60" : ""}`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>
          {isEdit && (
            <div>
              <p className="mb-1.5 text-xs font-semibold text-silver-300">Employment status</p>
              <div className="flex gap-1.5">
                {(["active", "inactive"] as const).map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setEmploymentStatus(s)}
                    className={`flex-1 rounded-lg px-3 py-2 text-xs font-semibold capitalize transition-colors ${
                      employmentStatus === s ? "bg-accent-500 text-white" : "bg-white/[0.04] text-silver-300 hover:bg-white/[0.08]"
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
        {isEdit ? (
          <p className="mt-3 rounded-lg bg-white/[0.04] px-3.5 py-2.5 text-xs text-silver-400 ring-1 ring-white/[0.06]">
            Email and member category are fixed after creation. Card status (suspend/reactivate/revoke) is managed
            from the member's profile page, not here.
          </p>
        ) : (
          <>
            <label className="mt-4 flex items-center gap-2 text-xs text-silver-300">
              <input
                type="checkbox"
                checked={provisionLogin}
                onChange={(e) => setProvisionLogin(e.target.checked)}
                className="h-4 w-4 rounded border-white/20 bg-white/5 accent-accent-500"
              />
              Provision a login account for this member (a temporary password will be generated)
            </label>
            <p className="mt-3 rounded-lg bg-accent-500/[0.07] px-3.5 py-2.5 text-xs text-accent-300 ring-1 ring-accent-500/20">
              The identity number is allocated atomically on issuance, after this member is created —
              you'll issue their card from their profile page.
            </p>
          </>
        )}
      </Panel>

      <Panel className="p-6">
        <SectionLabel>Avatar</SectionLabel>
        <div className="mt-4 flex gap-1.5">
          <button
            type="button"
            onClick={() => setAvatarMode("illustrated")}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
              avatarMode === "illustrated" ? "bg-accent-500 text-white" : "bg-white/[0.04] text-silver-300"
            }`}
          >
            Illustrated avatar
          </button>
          <button
            type="button"
            onClick={() => setAvatarMode("photo")}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
              avatarMode === "photo" ? "bg-accent-500 text-white" : "bg-white/[0.04] text-silver-300"
            }`}
          >
            Upload photo
          </button>
        </div>

        {avatarMode === "illustrated" ? (
          <>
            <div className="mt-4 flex gap-1.5">
              {(["male", "female"] as Gender[]).map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => {
                    setGender(g);
                    setAvatar(AVATAR_VARIANTS.filter((v) => v.startsWith(g))[0]);
                  }}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold capitalize transition-colors ${
                    gender === g ? "bg-white/[0.1] text-white ring-1 ring-white/20" : "bg-white/[0.04] text-silver-300"
                  }`}
                >
                  {g} default
                </button>
              ))}
            </div>
            <div className="mt-4 grid grid-cols-4 gap-3 sm:grid-cols-6">
              {genderVariants.map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setAvatar(v)}
                  className={`overflow-hidden rounded-xl ring-2 transition-all ${
                    avatar === v ? "ring-accent-500" : "ring-transparent hover:ring-white/20"
                  }`}
                >
                  <IllustratedAvatar variant={v} className="h-full w-full" />
                </button>
              ))}
            </div>
          </>
        ) : (
          <label className="mt-4 flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-white/15 py-10 text-silver-400 hover:bg-white/[0.02]">
            <Upload size={20} />
            <span className="text-xs">
              {photoFile ? photoFile.name : "Click to upload a profile photograph (JPG/PNG, max 5MB)"}
            </span>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg"
              className="hidden"
              onChange={(e) => setPhotoFile(e.target.files?.[0] ?? null)}
            />
          </label>
        )}
      </Panel>

      <div className="flex justify-end gap-2">
        <Button
          type="button"
          variant="secondary"
          onClick={() => navigate(isEdit && id ? `/admin/members/${id}` : "/admin/members")}
        >
          Cancel
        </Button>
        <Button type="submit" disabled={submitting}>
          {submitting ? (isEdit ? "Saving…" : "Creating…") : isEdit ? "Save changes" : "Create member"}
        </Button>
      </div>
    </form>
  );
}

function TextField({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
  required,
  disabled,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
  type?: string;
  required?: boolean;
  disabled?: boolean;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-semibold text-silver-300">{label}</span>
      <input
        type={type}
        required={required}
        disabled={disabled}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={`w-full rounded-lg bg-white/[0.05] px-3.5 py-2.5 text-sm text-silver-100 ring-1 ring-white/[0.08] placeholder:text-silver-500 focus:outline-none focus:ring-accent-500/50 ${
          disabled ? "cursor-not-allowed opacity-60" : ""
        }`}
      />
    </label>
  );
}

function SelectField({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-semibold text-silver-300">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-lg bg-white/[0.05] px-3.5 py-2.5 text-sm text-silver-100 ring-1 ring-white/[0.08] focus:outline-none focus:ring-accent-500/50"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value} className="bg-navy-800">
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
}
