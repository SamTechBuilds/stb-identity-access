import { useEffect, useState } from "react";
import { ScrollText, Download } from "lucide-react";
import { Panel, Button, SectionLabel, LoadingState } from "../../components/ui/Primitives";
import { endpoints, type AuditLogEntry } from "../../lib/api";

export function AuditLogs() {
  const [logs, setLogs] = useState<AuditLogEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    endpoints.auditLogs().then(setLogs).finally(() => setLoading(false));
  }, []);

  function exportCsv() {
    const header = "Timestamp,Actor,Action,Target\n";
    const rows = logs
      .map((l) => [l.createdAt, l.actorName, l.action, l.targetLabel ?? ""].map((v) => `"${v}"`).join(","))
      .join("\n");
    const blob = new Blob([header + rows], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "stb-identity-audit-logs.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  if (loading) return <LoadingState />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-white">Audit Logs</h1>
          <p className="mt-1 text-sm text-silver-400">
            A permanent record of every administrative action on identity records.
          </p>
        </div>
        <Button variant="secondary" onClick={exportCsv}>
          <Download size={15} /> Export CSV
        </Button>
      </div>

      <Panel className="overflow-hidden">
        <div className="flex items-center gap-2 border-b border-white/[0.06] px-5 py-3">
          <ScrollText size={15} className="text-silver-400" />
          <SectionLabel>{logs.length} entries</SectionLabel>
        </div>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-white/[0.06] text-left text-[11px] uppercase tracking-widest2 text-silver-400">
              <th className="px-5 py-3 font-semibold">Timestamp</th>
              <th className="px-5 py-3 font-semibold">Actor</th>
              <th className="px-5 py-3 font-semibold">Action</th>
              <th className="hidden px-5 py-3 font-semibold sm:table-cell">Target</th>
            </tr>
          </thead>
          <tbody>
            {logs.map((log) => (
              <tr key={log.id} className="border-b border-white/[0.04] last:border-0 hover:bg-white/[0.02]">
                <td className="whitespace-nowrap px-5 py-3 font-mono text-xs text-silver-400">
                  {new Date(log.createdAt).toLocaleString()}
                </td>
                <td className="px-5 py-3 font-medium text-silver-100">{log.actorName}</td>
                <td className="px-5 py-3 text-silver-300">{log.action}</td>
                <td className="hidden px-5 py-3 text-silver-400 sm:table-cell">{log.targetLabel}</td>
              </tr>
            ))}
            {logs.length === 0 && (
              <tr>
                <td colSpan={4} className="px-5 py-10 text-center text-silver-400">
                  No audit activity yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </Panel>
    </div>
  );
}
