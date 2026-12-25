import {
  Navigate,
  Outlet,
  Route,
  Router,
  createRoutesFromElements,
  useLocation,
} from 'react-router-dom';
import DashboardLayout from '../layouts/DashboardLayout';
import { useAuth } from '../context/AuthContext';
import { ROLES } from '../config/navigationConfig';
import TicketManagementPage from '../pages/admin/ticketPage/tickets.jsx';
import ProjectPage from '../pages/admin/projectsPage/project.jsx';
import ManagerDashboard from '../pages/manager/dashboard/ManagerDashboard.jsx';
import TeamMembersPage from '../pages/manager/teamMamber/TeamMembersPage.jsx';
import TaskPage from '../pages/manager/task/taskPage.jsx';
import Report from '../pages/manager/report/report.jsx';
import SettingsPage from '../pages/admin/settingPage/setting.tsx';
import MessagesPage from '../pages/MessagesPage/messagePage.jsx';
import Copilot from "../pages/copilot/copilot.jsx"

function RequireManagerRole() {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <div className="p-6 text-slate-600">Loading account...</div>;
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  if (user.role !== ROLES.MANAGER) {
    const fallbackByRole = {
      [ROLES.ADMIN]: '/admin/dashboard',
      [ROLES.CUSTOMER]: '/customer/dashboard',
      [ROLES.EMPLOYEE]: '/employee/dashboard',
    };

    return <Navigate to={fallbackByRole[user.role] ?? '/login'} replace />;
  }

  return <Outlet />;
}

export default createRoutesFromElements(
  <Route id="manager-root" path="/manager" element={<RequireManagerRole />}>
    <Route
      id="manager-shell"
      element={
        <DashboardLayout
          headerProps={{ title: 'Manager Dashboard', breadcrumb: 'Overview' }}
          sidebarProps={{ activeItem: 'Dashboard' }}
        />
      }
    >
      <Route id="manager-home" index element={<Navigate to="dashboard" replace />} />
      <Route id="manager-dashboard" path="dashboard" element={<ManagerDashboard />} />
      <Route id="manager-ai-copilot" path="ai-copilot" element={<Copilot/>} />
      <Route id="manager-projects" path="projects" element={<ProjectPage />} />
      <Route id="manager-team-members" path="team-members" element={<TeamMembersPage />} />
      <Route id="manager-tasks" path="tasks" element={<TaskPage />} />
      <Route id="manager-tickets" path="tickets" element={<TicketManagementPage />} />
      <Route id="manager-reports" path="reports" element={<Report />} />
      <Route id="manager-messages" path="messages" element={<MessagesPage />} />
      <Route id="manager-settings" path="settings" element={<SettingsPage />} />
    </Route>
  </Route>
);
