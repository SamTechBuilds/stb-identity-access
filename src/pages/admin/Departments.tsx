import { useEffect, useState } from "react";
import { Plus, Pencil, Check, X } from "lucide-react";
import { Panel, Button, SectionLabel, Badge, LoadingState } from "../../components/ui/Primitives";
import { endpoints, ApiError, type Department, type Role, type Member } from "../../lib/api";

export function Departments() {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [roles, setRoles] = useState<Role[]>([]);
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [addingDept, setAddingDept] = useState(false);
  const [newDeptName, setNewDeptName] = useState("");
  const [editingDeptId, setEditingDeptId] = useState<string | null>(null);
  const [editDeptName, setEditDeptName] = useState("");

  const [addingRoleFor, setAddingRoleFor] = useState<string | null>(null);
  const [newRoleName, setNewRoleName] = useState("");
  const [editingRoleId, setEditingRoleId] = useState<string | null>(null);
  const [editRoleName, setEditRoleName] = useState("");
  const [saving, setSaving] = useState(false);

  function load() {
    setLoading(true);
    return Promise.all([endpoints.departments(), endpoints.roles(), endpoints.members()])
      .then(([d, r, m]) => {
        setDepartments(d);
        setRoles(r);
        setMembers(m.map((row) => row.member));
      })
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    load();
  }, []);

  async function createDepartment() {
    if (!newDeptName.trim()) return;
    setSaving(true);
    setError(null);
    try {
      await endpoints.createDepartment(newDeptName.trim());
      setNewDeptName("");
      setAddingDept(false);
      await load();
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Could not create department.");
    } finally {
      setSaving(false);
    }
  }

  async function saveDepartmentName(id: string) {
    if (!editDeptName.trim()) return;
    setSaving(true);
    setError(null);
    try {
      await endpoints.updateDepartment(id, editDeptName.trim());
      setEditingDeptId(null);
      await load();
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Could not rename department.");
    } finally {
      setSaving(false);
    }
  }

  async function createRole(departmentId: string) {
    if (!newRoleName.trim()) return;
    setSaving(true);
    setError(null);
    try {
      await endpoints.createRole(newRoleName.trim(), departmentId);
      setNewRoleName("");
      setAddingRoleFor(null);
      await load();
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Could not create role.");
    } finally {
      setSaving(false);
    }
  }

  async function saveRoleName(role: Role) {
    if (!editRoleName.trim()) return;
    setSaving(true);
    setError(null);
    try {
      await endpoints.updateRole(role.id, editRoleName.trim(), role.departmentId);
      setEditingRoleId(null);
      await load();
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Could not rename role.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <LoadingState />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-white">Departments & Roles</h1>
          <p className="mt-1 text-sm text-silver-400">Organize members into departments and assign roles.</p>
        </div>
        <Button onClick={() => setAddingDept((v) => !v)}>
          <Plus size={16} /> New department
        </Button>
      </div>

      {error && (
        <div className="rounded-lg bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-300 ring-1 ring-rose-400/25">
          {error}
        </div>
      )}

      {addingDept && (
        <Panel className="flex items-center gap-2 p-4">
          <input
            autoFocus
            value={newDeptName}
            onChange={(e) => setNewDeptName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && createDepartment()}
            placeholder="Department name"
            className="flex-1 rounded-lg bg-white/[0.05] px-3.5 py-2 text-sm text-silver-100 ring-1 ring-white/[0.08] placeholder:text-silver-500 focus:outline-none focus:ring-accent-500/50"
          />
          <Button size="sm" disabled={saving} onClick={createDepartment}>
            <Check size={14} /> Save
          </Button>
          <Button size="sm" variant="secondary" onClick={() => setAddingDept(false)}>
            <X size={14} />
          </Button>
        </Panel>
      )}

      <div className="grid gap-5 md:grid-cols-2">
        {departments.map((d) => {
          const deptRoles = roles.filter((r) => r.departmentId === d.id);
          const count = members.filter((m) => m.departmentId === d.id).length;
          return (
            <Panel key={d.id} className="p-5">
              <div className="flex items-center justify-between gap-2">
                {editingDeptId === d.id ? (
                  <div className="flex flex-1 items-center gap-1.5">
                    <input
                      autoFocus
                      value={editDeptName}
                      onChange={(e) => setEditDeptName(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && saveDepartmentName(d.id)}
                      className="flex-1 rounded-lg bg-white/[0.05] px-2.5 py-1.5 text-sm text-silver-100 ring-1 ring-white/[0.08] focus:outline-none focus:ring-accent-500/50"
                    />
                    <button onClick={() => saveDepartmentName(d.id)} className="text-emerald-400 hover:text-emerald-300">
                      <Check size={16} />
                    </button>
                    <button onClick={() => setEditingDeptId(null)} className="text-silver-400 hover:text-white">
                      <X size={16} />
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center gap-1.5">
                    <h3 className="font-display text-base font-bold text-white">{d.name}</h3>
                    <button
                      onClick={() => {
                        setEditingDeptId(d.id);
                        setEditDeptName(d.name);
                      }}
                      className="text-silver-500 hover:text-white"
                      title="Rename department"
                    >
                      <Pencil size={13} />
                    </button>
                  </div>
                )}
                <Badge>{count} members</Badge>
              </div>

              <SectionLabel>
                <span className="mt-3 block">Roles</span>
              </SectionLabel>
              <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                {deptRoles.map((r) =>
                  editingRoleId === r.id ? (
                    <div key={r.id} className="flex items-center gap-1">
                      <input
                        autoFocus
                        value={editRoleName}
                        onChange={(e) => setEditRoleName(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && saveRoleName(r)}
                        className="w-28 rounded-full bg-white/[0.08] px-2.5 py-1 text-xs text-silver-100 ring-1 ring-white/[0.08] focus:outline-none focus:ring-accent-500/50"
                      />
                      <button onClick={() => saveRoleName(r)} className="text-emerald-400 hover:text-emerald-300">
                        <Check size={13} />
                      </button>
                      <button onClick={() => setEditingRoleId(null)} className="text-silver-400 hover:text-white">
                        <X size={13} />
                      </button>
                    </div>
                  ) : (
                    <button
                      key={r.id}
                      onClick={() => {
                        setEditingRoleId(r.id);
                        setEditRoleName(r.name);
                      }}
                      className="group flex items-center gap-1 rounded-full bg-white/[0.05] px-2.5 py-1 text-xs text-silver-300 ring-1 ring-white/[0.06] hover:bg-white/[0.08]"
                      title="Click to rename"
                    >
                      {r.name}
                      <Pencil size={10} className="text-silver-600 group-hover:text-silver-300" />
                    </button>
                  )
                )}
                {deptRoles.length === 0 && addingRoleFor !== d.id && (
                  <span className="text-xs text-silver-500">No roles yet</span>
                )}
                {addingRoleFor === d.id ? (
                  <div className="flex items-center gap-1">
                    <input
                      autoFocus
                      value={newRoleName}
                      onChange={(e) => setNewRoleName(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && createRole(d.id)}
                      placeholder="Role name"
                      className="w-28 rounded-full bg-white/[0.08] px-2.5 py-1 text-xs text-silver-100 ring-1 ring-white/[0.08] placeholder:text-silver-500 focus:outline-none focus:ring-accent-500/50"
                    />
                    <button onClick={() => createRole(d.id)} className="text-emerald-400 hover:text-emerald-300">
                      <Check size={13} />
                    </button>
                    <button onClick={() => setAddingRoleFor(null)} className="text-silver-400 hover:text-white">
                      <X size={13} />
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => {
                      setAddingRoleFor(d.id);
                      setNewRoleName("");
                    }}
                    className="flex items-center gap-1 rounded-full px-2 py-1 text-xs text-accent-400 hover:bg-white/[0.05]"
                  >
                    <Plus size={12} /> Add role
                  </button>
                )}
              </div>
            </Panel>
          );
        })}
        {departments.length === 0 && !addingDept && (
          <Panel className="p-8 text-center text-sm text-silver-400 md:col-span-2">
            No departments yet. Click "New department" to add your first one.
          </Panel>
        )}
      </div>
    </div>
  );
}
