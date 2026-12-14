import {
  Navigate,
  Outlet,
  Route,
  createRoutesFromElements,
  useLocation,
} from 'react-router-dom';
import DashboardLayout from '../layouts/DashboardLayout';
import { useAuth } from '../context/AuthContext';
import { ROLES } from '../config/navigationConfig';
import TicketManagementPage from '../pages/admin/ticketPage/tickets.jsx';
import ProjectPage from '../pages/admin/projectsPage/project.jsx';
import MessagesPage from '../pages/MessagesPage/messagePage.jsx';
import EmployeeDashboard from '../pages/employees/dashboard/employeePage.jsx';
import MyTaskPage from '../pages/employees/myTask/task.jsx';
import EmployeeCalendarPage from '../pages/employees/calender/CalendarPage.jsx';
import SettingsPage from '../pages/admin/settingPage/setting.tsx';

const Placeholder = ({ name }) => (
  <div className="rounded-xl bg-white p-6 shadow-sm text-slate-700">{name} page under construction.</div>
);

function RequireEmployeeRole() {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <div className="p-6 text-slate-600">Loading account...</div>;
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  if (user.role !== ROLES.EMPLOYEE) {
    const fallbackByRole = {
      [ROLES.ADMIN]: '/admin/dashboard',
      [ROLES.MANAGER]: '/manager/dashboard',
      [ROLES.CUSTOMER]: '/customer/dashboard',
    };

    return <Navigate to={fallbackByRole[user.role] ?? '/login'} replace />;
  }

  return <Outlet />;
}

export default createRoutesFromElements(
  <Route id="employee-root" path="/employee" element={<RequireEmployeeRole />}>
    <Route
      id="employee-shell"
      element={
        <DashboardLayout
          headerProps={{ title: 'Employee Dashboard', breadcrumb: 'Overview' }}
          sidebarProps={{ activeItem: 'Dashboard' }}
        />
      }
    >
      <Route id="employee-home" index element={<Navigate to="dashboard" replace />} />
      <Route id="employee-dashboard" path="dashboard" element={<EmployeeDashboard />} />
      <Route id="employee-tasks" path="tasks" element={<MyTaskPage />} />
      <Route id="employee-projects" path="projects" element={<ProjectPage employeeView />} />
      <Route id="employee-tickets" path="tickets" element={<TicketManagementPage />} />
      {/* <Route id="employee-time-tracking" path="time-tracking" element={<Placeholder name="Time Tracking" />} /> */}
      <Route id="employee-schedule" path="schedule" element={<Placeholder name="Schedule" />} />
      <Route id="employee-calendar" path="calendar" element={<EmployeeCalendarPage />} />
      <Route id="employee-messages" path="messages" element={<MessagesPage />} />
      <Route id="employee-settings" path="settings" element={<SettingsPage />} />
      <Route id="employee-profile" path="profile" element={<Placeholder name="Profile" />} />
    </Route>
  </Route>
);
