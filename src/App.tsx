import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import LeavePage from './pages/LeavePage';
import AnnouncementsPage from './pages/AnnouncementsPage';
import PerformancePage from './pages/PerformancePage';
import ProfilePage from './pages/ProfilePage';
import SettingsPage from './pages/SettingsPage';
import SupportPage from './pages/SupportPage';
import TaskPage from './pages/TaskPage';
import EmployeesPage from './pages/EmployeesPage';
import EmployeeDetailsPage from './pages/EmployeeDetailsPage';
import TeamDiscussionPage from './pages/TeamDiscussionPage';
import SuperAdminTeamsPage from './pages/SuperAdminTeamsPage';
import DepartmentsPage from './pages/DepartmentsPage';
import UtilitiesPage from './pages/UtilitiesPage';
import TransportPage from './pages/TransportPage';
import ContactCenter from './pages/ContactCenter';
import SuperAdminContactCenter from './pages/SuperAdminContactCenter';
import SelfDevelopmentPage from './pages/SelfDevelopmentPage';
import CalendarPage from './pages/CalendarPage';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import { CommunicationProvider } from './context/CommunicationContext';
import { SosProvider } from './context/SosContext';
import AdminSosPage from './pages/AdminSosPage';
import FinancePage from './pages/FinancePage';
import LegalPage from './pages/LegalPage';
import SuperAdminLegalPage from './pages/SuperAdminLegalPage';
import ProjectsPage from './pages/ProjectsPage';
import ProjectDetailsPage from './pages/ProjectDetailsPage';
import BiometricPage from './pages/BiometricPage';
import AttendanceDashboardPage from './pages/AttendanceDashboardPage';
import GlobalAnalyticsPage from './pages/GlobalAnalyticsPage';
import SuperAdminFoodPantryPage from './pages/SuperAdminFoodPantryPage';
import SuperAdminSosConsolePage from './pages/SuperAdminSosConsolePage';
import { Toaster } from 'react-hot-toast';
import { WebRTCProvider } from './context/WebRTCContext';


const App: React.FC = () => {
  return (
    <CommunicationProvider>
      <WebRTCProvider>
        <SosProvider>

          <Toaster position="top-right" toastOptions={{ duration: 4000, style: { background: '#E5E7EB', color: '#000000' } }} />
          <Routes>
            <Route path="/login" element={<LoginPage />} />

            <Route element={<ProtectedRoute />}>
              <Route path="/biometric" element={<BiometricPage />} />
              <Route element={<Layout />}>
                <Route path="/attendance" element={<AttendanceDashboardPage />} />
                <Route path="/" element={<DashboardPage />} />
                <Route path="/leaves" element={<LeavePage />} />
                <Route path="/announcements" element={<AnnouncementsPage />} />
                <Route path="/performance" element={<PerformancePage />} />
                <Route path="/profile" element={<ProfilePage />} />
                <Route path="/profile/:id" element={<ProfilePage />} />
                <Route path="/settings" element={<SettingsPage />} />
                <Route path="/support" element={<SupportPage />} />
                <Route path="/tasks" element={<TaskPage />} />
                <Route path="/employees" element={<EmployeesPage />} />
                <Route path="/employee-details/:id" element={<EmployeeDetailsPage />} />
                <Route path="/calendar" element={<CalendarPage />} />
                <Route path="/contact" element={
                  localStorage.getItem('user') && JSON.parse(localStorage.getItem('user') || '{}').role === 'SUPER_ADMIN'
                    ? <SuperAdminContactCenter />
                    : <ContactCenter />
                } />
                <Route path="/teams" element={
                  localStorage.getItem('user') && JSON.parse(localStorage.getItem('user') || '{}').role === 'SUPER_ADMIN'
                    ? <SuperAdminTeamsPage />
                    : <TeamDiscussionPage />
                } />
                <Route path="/departments" element={<DepartmentsPage />} />
                <Route path="/utilities" element={<UtilitiesPage />} />
                <Route path="/admin/food-pantry" element={<SuperAdminFoodPantryPage />} />
                <Route path="/admin/sos-console" element={<SuperAdminSosConsolePage />} />
                <Route path="/transport" element={<TransportPage />} />
                <Route path="/development" element={<SelfDevelopmentPage />} />
                <Route path="/admin/sos" element={<AdminSosPage />} />
                <Route path="/admin/analytics" element={<GlobalAnalyticsPage />} />
                <Route path="/finance" element={<FinancePage />} />
                <Route path="/legal" element={
                  localStorage.getItem('user') && JSON.parse(localStorage.getItem('user') || '{}').role === 'SUPER_ADMIN'
                    ? <SuperAdminLegalPage />
                    : <LegalPage />
                } />
                <Route path="/projects" element={<ProjectsPage />} />
                <Route path="/projects/:id" element={<ProjectDetailsPage />} />
              </Route>
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </SosProvider>
      </WebRTCProvider>
    </CommunicationProvider>

  );
};

export default App;
