const API_BASE = import.meta.env.VITE_API_BASE ?? "";

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}/api${path}`, {
    ...init,
    credentials: "include",
    headers: { "Content-Type": "application/json", ...init?.headers },
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new ApiError(res.status, body.error ?? `Request failed (${res.status})`);
  }
  if (res.status === 204) return undefined as T;
  return res.json();
}

export const api = {
  get: <T>(path: string) => request<T>(path),
  post: <T>(path: string, body?: unknown) =>
    request<T>(path, { method: "POST", body: body ? JSON.stringify(body) : undefined }),
  patch: <T>(path: string, body?: unknown) =>
    request<T>(path, { method: "PATCH", body: body ? JSON.stringify(body) : undefined }),
  delete: <T>(path: string) => request<T>(path, { method: "DELETE" }),
};

// ---- Domain types mirroring db/schema.ts (kept in sync by hand in Phase 2;
// a generated-types step can replace this once the schema stabilizes) ------

export type MemberType = "employee" | "intern" | "contractor";
export type Gender = "male" | "female";
export type AvatarType = "illustrated" | "photo";
export type CardStatus = "active" | "suspended" | "expired" | "revoked";

export interface Department {
  id: string;
  name: string;
}
export interface Role {
  id: string;
  name: string;
  departmentId: string | null;
}
export interface Member {
  id: string;
  authUserId: string | null;
  memberType: MemberType;
  fullName: string;
  title: string;
  departmentId: string | null;
  roleId: string | null;
  email: string;
  gender: Gender;
  avatarType: AvatarType;
  avatarKey: string;
  employmentStatus: "active" | "inactive";
  createdAt: string;
  updatedAt: string;
}
export interface IdentityCard {
  id: string;
  memberId: string;
  identityNumber: string;
  memberTypeAtIssuance: MemberType;
  originalIssuedAt: string;
  status: CardStatus;
  currentIssuanceId: string | null;
}
export interface CardIssuance {
  id: string;
  identityCardId: string;
  issuedAt: string;
  expiresAt: string;
  status: CardStatus;
  previousIssuanceId: string | null;
  verificationToken: string;
  tokenActive: boolean;
  createdAt: string;
}
export interface AuditLogEntry {
  id: string;
  actorName: string;
  action: string;
  targetLabel: string | null;
  createdAt: string;
}
export interface CompanySettings {
  id: number;
  brandName: string;
  tagline: string;
  domain: string;
  logoUrl: string | null;
}
export interface VerifyResult {
  name: string;
  title: string;
  department: string | null;
  memberType: MemberType;
  avatarType: AvatarType;
  avatarKey: string;
  identityNumber: string;
  status: CardStatus;
}

export const endpoints = {
  departments: () => api.get<Department[]>("/departments"),
  createDepartment: (name: string) => api.post<Department>("/departments", { name }),
  updateDepartment: (id: string, name: string) => api.patch<Department>(`/departments/${id}`, { name }),
  roles: () => api.get<Role[]>("/roles"),
  createRole: (name: string, departmentId: string | null) =>
    api.post<Role>("/roles", { name, departmentId }),
  updateRole: (id: string, name: string, departmentId: string | null) =>
    api.patch<Role>(`/roles/${id}`, { name, departmentId }),
  members: () => api.get<{ member: Member; card: IdentityCard | null }[]>("/members"),
  memberDetail: (id: string) =>
    api.get<{ member: Member; card: IdentityCard | null; issuance: CardIssuance | null; history: CardIssuance[] }>(
      `/members/${id}`
    ),
  createMember: (body: Partial<Member> & { provisionLogin?: boolean }) =>
    api.post<{ member: Member; tempPassword: string | null }>("/members", body),
  updateMember: (id: string, body: Partial<Member>) => api.patch<Member>(`/members/${id}`, body),
  deleteMember: (id: string) => api.delete<{ ok: true }>(`/members/${id}`),
  issueCard: (memberId: string) => api.post<IdentityCard>(`/members/${memberId}/card`),
  renewCard: (memberId: string) => api.post<IdentityCard>(`/members/${memberId}/card/renew`),
  suspendCard: (memberId: string) => api.post<IdentityCard>(`/members/${memberId}/card/suspend`),
  reactivateCard: (memberId: string) => api.post<IdentityCard>(`/members/${memberId}/card/reactivate`),
  revokeCard: (memberId: string) => api.post<IdentityCard>(`/members/${memberId}/card/revoke`),
  auditLogs: () => api.get<AuditLogEntry[]>("/audit-logs"),
  settings: () => api.get<CompanySettings | null>("/settings"),
  updateSettings: (body: Partial<CompanySettings>) => api.patch<CompanySettings>("/settings", body),
  verify: (token: string) => api.get<VerifyResult | { status: "invalid" }>(`/verify/${token}`),
  me: () => api.get<Member>("/me"),
  myCard: () => api.get<{ card: IdentityCard | null; issuance: CardIssuance | null }>("/me/card"),
  avatarUploadSign: (memberId: string) =>
    api.post<{ timestamp: number; signature: string; apiKey: string; cloudName: string; folder: string; publicId: string }>(
      "/uploads/avatar-sign",
      { memberId }
    ),
};
