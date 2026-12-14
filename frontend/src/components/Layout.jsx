import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  BookOpen,
  CalendarCheck,
  GraduationCap,
  Settings,
  Database,
  FileBarChart2,
  LogOut,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../context/useAuth';

const MENU_BY_ROLE = {
  student: [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/sessions', label: 'Katalog Sesi', icon: BookOpen },
    { to: '/my-registrations', label: 'Jadwal & Riwayat Saya', icon: CalendarCheck },
  ],
  tutor: [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/sessions', label: 'Semua Sesi', icon: BookOpen },
    { to: '/tutor/sessions', label: 'Jadwal Mengajar Saya', icon: GraduationCap },
    { to: '/reports', label: 'Laporan Sesi', icon: FileBarChart2 },
  ],
  admin: [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/sessions', label: 'Katalog Sesi', icon: BookOpen },
    { to: '/admin/sessions', label: 'Kelola Jadwal Sesi', icon: Settings },
    { to: '/admin/master', label: 'Data Master', icon: Database },
    { to: '/reports', label: 'Laporan Sesi', icon: FileBarChart2 },
  ],
};

const ROLE_BADGE = {
  student: { label: 'Mahasiswa', style: 'bg-blue-100 text-blue-800' },
  tutor: { label: 'Tutor', style: 'bg-emerald-100 text-emerald-800' },
  admin: { label: 'Admin / Manager', style: 'bg-purple-100 text-purple-800' },
};

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const menus = MENU_BY_ROLE[user?.role] || [];
  const badge = ROLE_BADGE[user?.role] || { label: user?.role, style: 'bg-slate-100 text-slate-800' };

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-800">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-900 text-slate-100 flex flex-col shrink-0">
        <div className="px-6 py-5 border-b border-slate-800 flex items-center gap-2.5">
          <ShieldCheck className="w-6 h-6 text-indigo-400 shrink-0" />
          <div>
            <h1 className="font-bold text-base tracking-tight">LMS Tutoring</h1>
            <p className="text-xs text-slate-400">Academic Support System</p>
          </div>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1">
          {menus.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-indigo-600 text-white'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`
                }
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-800">
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-sm font-medium text-rose-300 hover:bg-rose-950/60 hover:text-rose-200 transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Ganti Akun / Keluar</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-slate-200 px-8 flex items-center justify-between">
          <span className="text-sm text-slate-500">
            Database-Driven Tutoring Management
          </span>

          <div className="flex items-center gap-3">
            <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${badge.style}`}>
              {badge.label}
            </span>
            <div className="text-right">
              <p className="text-sm font-semibold text-slate-800 leading-tight">{user?.full_name}</p>
              <p className="text-xs text-slate-500">ID: {user?.user_id}</p>
            </div>
          </div>
        </header>

        <main className="flex-1 p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
