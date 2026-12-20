import { useEffect, useState } from "react";
import { Panel, Button, SectionLabel, LoadingState } from "../../components/ui/Primitives";
import { ChangePasswordCard } from "../../components/account/ChangePasswordCard";
import { endpoints, type CompanySettings } from "../../lib/api";

export function SettingsPage() {
  const [settings, setSettings] = useState<CompanySettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    endpoints.settings().then(setSettings).finally(() => setLoading(false));
  }, []);

  async function handleSave() {
    if (!settings) return;
    setSaving(true);
    setSaved(false);
    try {
      const updated = await endpoints.updateSettings(settings);
      setSettings(updated);
      setSaved(true);
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <LoadingState />;
  if (!settings) return <p className="text-center text-silver-400">Settings have not been initialized yet.</p>;

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-white">Company Branding</h1>
        <p className="mt-1 text-sm text-silver-400">
          Controls the identity used across public verification pages and issued cards.
        </p>
      </div>

      <Panel className="p-6">
        <SectionLabel>Brand</SectionLabel>
        <div className="mt-4 space-y-4">
          <Field label="Brand name" value={settings.brandName} onChange={(v) => setSettings({ ...settings, brandName: v })} />
          <Field label="Tagline" value={settings.tagline} onChange={(v) => setSettings({ ...settings, tagline: v })} />
          <Field label="Domain" value={settings.domain} onChange={(v) => setSettings({ ...settings, domain: v })} />
        </div>
      </Panel>

      <Panel className="p-6">
        <SectionLabel>Theme</SectionLabel>
        <div className="mt-4 flex items-center gap-4">
          {[
            { name: "Midnight Navy", hex: "#0A1128" },
            { name: "Deep Blue", hex: "#13294B" },
            { name: "Accent Blue", hex: "#2F6FED" },
            { name: "Silver", hex: "#B8C4D9" },
          ].map((c) => (
            <div key={c.hex} className="text-center">
              <div className="h-12 w-12 rounded-xl ring-1 ring-white/10" style={{ background: c.hex }} />
              <p className="mt-1.5 text-[11px] text-silver-400">{c.name}</p>
            </div>
          ))}
        </div>
      </Panel>

      <div className="flex items-center justify-end gap-3">
        {saved && <span className="text-xs text-emerald-400">Saved</span>}
        <Button variant="secondary" onClick={handleSave} disabled={saving}>
          {saving ? "Saving…" : "Save changes"}
        </Button>
      </div>

      <ChangePasswordCard />
    </div>
  );
}

function Field({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-semibold text-silver-300">{label}</span>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-lg bg-white/[0.05] px-3.5 py-2.5 text-sm text-silver-100 ring-1 ring-white/[0.08] focus:outline-none focus:ring-accent-500/50"
      />
    </label>
  );
}
