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
} from 'lucide-react';
import { useAuth } from '../context/useAuth';

const MENU_BY_ROLE = {
  student: [
    { to: '/dashboard', code: 'CH.01', label: 'Chapter Select', icon: LayoutDashboard },
    { to: '/sessions', code: 'CH.02', label: 'Katalog Sesi', icon: BookOpen },
    { to: '/my-registrations', code: 'CH.03', label: 'Jurnal & Jadwal Saya', icon: CalendarCheck },
  ],
  tutor: [
    { to: '/dashboard', code: 'CH.01', label: 'Chapter Select', icon: LayoutDashboard },
    { to: '/sessions', code: 'CH.02', label: 'Semua Sesi', icon: BookOpen },
    { to: '/tutor/sessions', code: 'CH.03', label: 'Jadwal Mengajar', icon: GraduationCap },
    { to: '/reports', code: 'CH.04', label: 'Laporan Sesi', icon: FileBarChart2 },
  ],
  admin: [
    { to: '/dashboard', code: 'CH.01', label: 'Chapter Select', icon: LayoutDashboard },
    { to: '/sessions', code: 'CH.02', label: 'Katalog Sesi', icon: BookOpen },
    { to: '/admin/sessions', code: 'CH.03', label: 'Kelola Jadwal', icon: Settings },
    { to: '/admin/master', code: 'CH.04', label: 'Data Master', icon: Database },
    { to: '/reports', code: 'CH.05', label: 'Laporan Sesi', icon: FileBarChart2 },
  ],
};

const ROLE_BADGE = {
  student: { label: 'STUDENT // MAHASISWA', style: 'bg-[#E6F2F0] text-[#2E6F65] border-[#B8D8D2]' },
  tutor: { label: 'MENTOR // PEER TUTOR', style: 'bg-[#FDECE2] text-[#9A3412] border-[#E8C5B0]' },
  admin: { label: 'ADMIN // TUTOR MANAGER', style: 'bg-[#F9DCE5] text-[#831843] border-[#E5B8C7]' },
};

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const menus = MENU_BY_ROLE[user?.role] || [];
  const badge = ROLE_BADGE[user?.role] || {
    label: user?.role,
    style: 'bg-[#F3EDE2] text-[#25252B] border-[#D8CEB8]',
  };

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#FAF7F2] text-[#25252B]">
      {/* Sidebar Map Arsip */}
      <aside className="w-full lg:w-68 bg-[#F3EDE2] border-b lg:border-b-0 lg:border-r border-[#D8CEB8] flex flex-col shrink-0">
        <div className="px-6 py-5 border-b border-[#D8CEB8] flex items-center justify-between lg:justify-start gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xs bg-[#25252B] text-[#FFFDF9] flex items-center justify-center type-meta font-semibold">
              PT
            </div>
            <div className="leading-none">
              <span className="font-semibold text-base tracking-tight text-[#25252B] block">
                PeerTutoring
              </span>
              <span className="type-meta text-[#57534E] mt-1 block">
                ARCHIVE // VOL.26
              </span>
            </div>
          </div>
        </div>

        {/* Navigasi Bab / Index Tabs */}
        <nav className="flex-1 px-4 py-5 space-y-1.5">
          <div className="px-2 pb-1.5 type-meta text-[#57534E]">
            DIRECTORY // CHAPTERS
          </div>

          {menus.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xs border text-sm transition-all ${
                    isActive
                      ? 'bg-[#FFFDF9] border-[#25252B] text-[#25252B] font-semibold stationery-shadow'
                      : 'bg-transparent border-transparent text-[#57534E] hover:bg-[#FFFDF9]/70 hover:border-[#D8CEB8] hover:text-[#25252B]'
                  }`
                }
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <Icon className="w-4 h-4 text-[#D96B27] shrink-0" />
                  <span className="truncate">{item.label}</span>
                </div>
                <span className="type-meta text-[#57534E]/80 shrink-0">{item.code}</span>
              </NavLink>
            );
          })}
        </nav>

        {/* Tombol Keluar */}
        <div className="p-4 border-t border-[#D8CEB8]">
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xs bg-[#FFFDF9] hover:bg-rose-50 border border-[#D8CEB8] hover:border-rose-300 text-xs font-semibold text-[#25252B] hover:text-rose-700 transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Tutup Sesi / Ganti Akun</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="min-h-16 bg-[#FFFDF9] border-b border-[#D8CEB8] px-6 sm:px-8 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 bg-[#2E6F65] rotate-45 inline-block" />
            <span className="type-meta text-[#57534E]">
              {user?.major_name
                ? `FACULTY // ${user.major_name.toUpperCase()}`
                : 'ACADEMIC MENTORING & ARCHIVE WORKSPACE'}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <span className={`px-2.5 py-1 rounded-xs border type-meta ${badge.style}`}>
              {badge.label}
            </span>
            <div className="text-right border-l border-[#D8CEB8] pl-3">
              <p className="text-sm font-semibold text-[#25252B] leading-tight">
                {user?.full_name}
              </p>
              <p className="type-meta text-[#57534E]">ID // {user?.user_id}</p>
            </div>
          </div>
        </header>

        <main className="flex-1 p-6 sm:p-8 max-w-6xl w-full mx-auto scene-enter">
          {children}
        </main>
      </div>
    </div>
  );
}
