import { useState } from "react";
import { Lock, AlertCircle, CheckCircle2 } from "lucide-react";
import { Panel, Button, SectionLabel } from "../ui/Primitives";
import { authClient } from "../../lib/authClient";

/**
 * Self-service "change my password" card. Shown on both the admin Settings
 * page and the member Profile page — any signed-in user can change their
 * own password here, no admin/API route needed: Better Auth's email/password
 * plugin exposes POST /api/auth/change-password out of the box, which
 * verifies currentPassword against the stored hash before setting the new
 * one, and authClient.changePassword() calls it directly.
 */
export function ChangePasswordCard() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(false);

    if (newPassword.length < 10) {
      setError("New password must be at least 10 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("New password and confirmation don't match.");
      return;
    }

    setLoading(true);
    const { error: changeError } = await authClient.changePassword({
      currentPassword,
      newPassword,
      revokeOtherSessions: true,
    });
    setLoading(false);

    if (changeError) {
      setError(changeError.message ?? "Couldn't change your password. Check your current password and try again.");
      return;
    }

    setSuccess(true);
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
  }

  return (
    <Panel className="p-6">
      <SectionLabel>Password</SectionLabel>
      <p className="mt-1 text-sm text-silver-400">Change the password you sign in with.</p>

      {error && (
        <div className="mt-4 flex items-center gap-2 rounded-lg bg-rose-500/10 px-3 py-2.5 text-xs text-rose-300 ring-1 ring-rose-400/25">
          <AlertCircle size={14} /> {error}
        </div>
      )}
      {success && (
        <div className="mt-4 flex items-center gap-2 rounded-lg bg-emerald-500/10 px-3 py-2.5 text-xs text-emerald-300 ring-1 ring-emerald-400/25">
          <CheckCircle2 size={14} /> Password changed. Other devices have been signed out.
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-4 max-w-sm space-y-3">
        <PasswordField label="Current password" value={currentPassword} onChange={setCurrentPassword} />
        <PasswordField label="New password" value={newPassword} onChange={setNewPassword} placeholder="At least 10 characters" />
        <PasswordField label="Confirm new password" value={confirmPassword} onChange={setConfirmPassword} />

        <Button type="submit" disabled={loading} className="mt-1">
          {loading ? "Changing…" : "Change password"}
        </Button>
      </form>
    </Panel>
  );
}

function PasswordField({
  label,
  value,
  onChange,
  placeholder = "••••••••••",
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-semibold text-silver-300">{label}</span>
      <div className="flex items-center gap-2 rounded-lg bg-white/[0.05] px-3 py-2.5 ring-1 ring-white/[0.08] focus-within:ring-accent-500/50">
        <Lock size={15} className="text-silver-400" />
        <input
          type="password"
          required
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="w-full bg-transparent text-sm text-silver-100 focus:outline-none"
        />
      </div>
    </label>
  );
}
