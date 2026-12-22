import { lazy, Suspense } from 'react';
import { Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { useAuth } from './context/AuthContext.jsx';
import { useTheme } from './context/ThemeContext.jsx';
import AppLayout from './layouts/AppLayout.jsx';
import { resourceDefinitions } from './pages/resources.js';

const LandingPage = lazy(() => import('./pages/LandingPage.jsx'));
const LoginPage = lazy(() => import('./pages/LoginPage.jsx'));
const PasswordChangePage = lazy(() => import('./pages/PasswordChangePage.jsx'));
const DashboardPage = lazy(() => import('./pages/DashboardPage.jsx'));
const ResourcePage = lazy(() => import('./components/ResourcePage.jsx'));
const AttendancePage = lazy(() => import('./pages/AttendancePage.jsx'));
const EnrollmentPage = lazy(() => import('./pages/EnrollmentPage.jsx'));
const ExamsPage = lazy(() => import('./pages/ExamsPage.jsx'));
const ResultsPage = lazy(() => import('./pages/ResultsPage.jsx'));
const AssistantPage = lazy(() => import('./pages/AssistantPage.jsx'));

function ProtectedRoute({ roles, allowPasswordChange = false }) {
  const { user, ready } = useAuth();
  const location = useLocation();
  if (!ready) return <div className="full-loading"><span className="spinner-border" />Checking your session…</div>;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (user.mustChangePassword && !allowPasswordChange) return <Navigate to="/change-password" replace />;
  if (!user.mustChangePassword && allowPasswordChange) return <Navigate to="/app" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/app" replace />;
  return <Outlet />;
}

function PublicOnly({ children }) {
  const { user, ready } = useAuth();
  if (!ready) return <div className="full-loading"><span className="spinner-border" />Checking your session…</div>;
  if (user) return <Navigate to={user.mustChangePassword ? '/change-password' : '/app'} replace />;
  return children;
}

function ApplicationRoutes() {
  return <Suspense fallback={<div className="full-loading"><span className="spinner-border" />Preparing your workspace…</div>}><Routes>
    <Route path="/" element={<LandingPage />} />
    <Route path="/login" element={<PublicOnly><LoginPage /></PublicOnly>} />
    <Route element={<ProtectedRoute allowPasswordChange />}><Route path="/change-password" element={<PasswordChangePage />} /></Route>
    <Route element={<ProtectedRoute />}><Route path="/app" element={<AppLayout />}>
      <Route index element={<DashboardPage />} />
      <Route element={<RoleRoute roles={['ADMIN']} />}><Route path="assistant" element={<AssistantPage />} /></Route>
      <Route element={<RoleRoute roles={['ADMIN']} />}>
        <Route path="students" element={<ResourcePage config={resourceDefinitions.students} />} />
        <Route path="faculty" element={<ResourcePage config={resourceDefinitions.faculty} />} />
        <Route path="departments" element={<ResourcePage config={resourceDefinitions.departments} />} />
        <Route path="courses" element={<ResourcePage config={resourceDefinitions.courses} />} />
        <Route path="semesters" element={<ResourcePage config={resourceDefinitions.semesters} />} />
        <Route path="subjects" element={<ResourcePage config={resourceDefinitions.subjects} />} />
        <Route path="assignments" element={<ResourcePage config={resourceDefinitions.assignments} />} />
      </Route>
      <Route path="attendance" element={<AttendancePage />} />
      <Route path="exams" element={<ExamsPage />} />
      <Route path="results" element={<ResultsPage />} />
      <Route path="notices" element={<NoticeRoute />} />
      <Route path="*" element={<Navigate to="/app" replace />} />
    </Route></Route>
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes></Suspense>;
}

function RoleRoute({ roles, children }) {
  const { user } = useAuth();
  if (!roles.includes(user?.role)) return <Navigate to="/app" replace />;
  return children || <Outlet />;
}

function NoticeRoute() {
  const { user } = useAuth();
  const config = { ...resourceDefinitions.notices, hideCreate: user?.role !== 'ADMIN', hideEdit: true };
  return <ResourcePage config={config} canManage={user?.role === 'ADMIN'} />;
}

export default function App() {
  const { theme } = useTheme();
  return <>
    <ApplicationRoutes />
    <Toaster position="top-right" gutter={10} toastOptions={{
      duration: 3600,
      className: 'academic-toast',
      style: {
        background: theme === 'academic-dark' ? '#192b40' : '#ffffff',
        color: theme === 'academic-dark' ? '#edf1f4' : '#243b53',
        border: `1px solid ${theme === 'academic-dark' ? '#30445a' : '#e1e6e9'}`,
        borderRadius: '4px',
        boxShadow: '0 12px 30px rgba(20, 34, 48, .12)',
        fontFamily: 'Inter, sans-serif',
      },
      success: {
        iconTheme: {
          primary: theme === 'academic-dark' ? '#8db59a' : '#557a66',
          secondary: theme === 'academic-dark' ? '#192b40' : '#ffffff',
        },
      },
      error: {
        iconTheme: {
          primary: theme === 'academic-dark' ? '#d8898d' : '#a94e55',
          secondary: theme === 'academic-dark' ? '#192b40' : '#ffffff',
        },
      },
    }} />
  </>;
}
