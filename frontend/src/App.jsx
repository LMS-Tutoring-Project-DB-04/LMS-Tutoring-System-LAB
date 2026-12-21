import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Sessions from './pages/Sessions';
import SessionDetail from './pages/SessionDetail';
import MyRegistrations from './pages/MyRegistrations';
import TutorSessions from './pages/TutorSessions';
import AdminSessions from './pages/AdminSessions';
import AdminMaster from './pages/AdminMaster';
import Reports from './pages/Reports';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />

          <Route
            path="/dashboard"
            element={
              <ProtectedRoute allowedRoles={['student', 'tutor', 'admin']}>
                <Layout>
                  <Dashboard />
                </Layout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/sessions"
            element={
              <ProtectedRoute allowedRoles={['student', 'tutor', 'admin']}>
                <Layout>
                  <Sessions />
                </Layout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/sessions/:id"
            element={
              <ProtectedRoute allowedRoles={['student', 'tutor', 'admin']}>
                <Layout>
                  <SessionDetail />
                </Layout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/my-registrations"
            element={
              <ProtectedRoute allowedRoles={['student']}>
                <Layout>
                  <MyRegistrations />
                </Layout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/tutor/sessions"
            element={
              <ProtectedRoute allowedRoles={['tutor']}>
                <Layout>
                  <TutorSessions />
                </Layout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/sessions"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <Layout>
                  <AdminSessions />
                </Layout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/master"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <Layout>
                  <AdminMaster />
                </Layout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/reports"
            element={
              <ProtectedRoute allowedRoles={['admin', 'tutor']}>
                <Layout>
                  <Reports />
                </Layout>
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
