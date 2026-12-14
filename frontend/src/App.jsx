import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Sessions from './pages/Sessions';

function PlaceholderPage({ title, description }) {
  return (
    <div className="bg-[#FFFDF9] rounded-xs border border-[#D8CEB8] p-6 stationery-shadow">
      <h2 className="type-section text-[#25252B]">{title}</h2>
      <p className="type-body text-[#57534E] mt-1">{description}</p>
    </div>
  );
}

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
                  <PlaceholderPage
                    title="Detail Sesi, Peserta & Materi"
                    description="Manajemen materi ajar, daftar peserta, dan input presensi."
                  />
                </Layout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/my-registrations"
            element={
              <ProtectedRoute allowedRoles={['student']}>
                <Layout>
                  <PlaceholderPage
                    title="Jadwal & Riwayat Saya (Mahasiswa)"
                    description="Status Confirmed/Waiting List, pembatalan sesi, dan pengiriman feedback."
                  />
                </Layout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/tutor/sessions"
            element={
              <ProtectedRoute allowedRoles={['tutor']}>
                <Layout>
                  <PlaceholderPage
                    title="Jadwal Mengajar Tutor"
                    description="Sesi yang diampu tutor aktif beserta skor rata-rata rating."
                  />
                </Layout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/sessions"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <Layout>
                  <PlaceholderPage
                    title="Manajemen Jadwal Sesi (Admin)"
                    description="CRUD jadwal sesi dengan validasi anti-bentrok ruangan dan tutor."
                  />
                </Layout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/master"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <Layout>
                  <PlaceholderPage
                    title="Manajemen Data Master (Admin)"
                    description="Pengelolaan Mata Kuliah, Ruangan, Jurusan, Mahasiswa, dan Tutor."
                  />
                </Layout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/reports"
            element={
              <ProtectedRoute allowedRoles={['admin', 'tutor']}>
                <Layout>
                  <PlaceholderPage
                    title="Laporan Rekapitulasi Sesi"
                    description="Analitik jumlah pendaftar, kapasitas, dan sisa kursi."
                  />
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
