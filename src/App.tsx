import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Landing } from "./pages/public/Landing";
import { Login } from "./pages/public/Login";
import { Verify } from "./pages/public/Verify";
import { RequireRole } from "./components/layout/RequireRole";
import { AdminLayout } from "./components/layout/AdminLayout";
import { Overview } from "./pages/admin/Overview";
import { MemberDirectory } from "./pages/admin/MemberDirectory";
import { MemberDetail } from "./pages/admin/MemberDetail";
import { MemberForm } from "./pages/admin/MemberForm";
import { Departments } from "./pages/admin/Departments";
import { AuditLogs } from "./pages/admin/AuditLogs";
import { SettingsPage } from "./pages/admin/SettingsPage";
import { PortalLayout } from "./components/layout/PortalLayout";
import { Profile } from "./pages/portal/Profile";
import { MyCard } from "./pages/portal/MyCard";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/verify/:token" element={<Verify />} />

        <Route element={<RequireRole role="admin" />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<Navigate to="overview" replace />} />
            <Route path="overview" element={<Overview />} />
            <Route path="members" element={<MemberDirectory />} />
            <Route path="members/new" element={<MemberForm />} />
            <Route path="members/:id" element={<MemberDetail />} />
            <Route path="members/:id/edit" element={<MemberForm />} />
            <Route path="departments" element={<Departments />} />
            <Route path="audit-logs" element={<AuditLogs />} />
            <Route path="settings" element={<SettingsPage />} />
          </Route>
        </Route>

        <Route element={<RequireRole role="member" />}>
          <Route path="/portal" element={<PortalLayout />}>
            <Route index element={<Navigate to="profile" replace />} />
            <Route path="profile" element={<Profile />} />
            <Route path="card" element={<MyCard />} />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
