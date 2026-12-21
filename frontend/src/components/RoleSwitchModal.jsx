import { useState } from 'react';
import { X, Check, GraduationCap, BookOpen, ShieldCheck } from 'lucide-react';

const ROLE_META = {
  student: {
    tab: 'learning',
    title: 'Student',
    subtitle: 'Undergraduate',
    meta: 'Akses katalog sesi, pendaftaran & ulasan',
    icon: BookOpen,
    cardBg: 'bg-[#2E6F65]',
  },
  tutor: {
    tab: 'teaching',
    title: 'Peer Tutor',
    subtitle: 'Teaching Assistant',
    meta: 'Kelola jadwal mengajar, materi & presensi',
    icon: GraduationCap,
    cardBg: 'bg-[#25252B]',
  },
  admin: {
    tab: 'teaching',
    title: 'Admin / Manager',
    subtitle: 'Tutor Management',
    meta: 'Atur jadwal anti-bentrok & data master',
    icon: ShieldCheck,
    cardBg: 'bg-[#831843]',
  },
};

function RoleSwitchModalContent({ onClose, user, onChooseRole }) {
  const availableRoles = Array.isArray(user?.availableRoles) ? user.availableRoles : [];

  const [activeTab, setActiveTab] = useState('all');
  const [selectedRole, setSelectedRole] = useState(user?.role || '');

  const teachingCount = availableRoles.filter((r) => ROLE_META[r.role]?.tab === 'teaching').length;
  const learningCount = availableRoles.filter((r) => ROLE_META[r.role]?.tab === 'learning').length;

  const displayedRoles =
    activeTab === 'all'
      ? availableRoles
      : availableRoles.filter((r) => ROLE_META[r.role]?.tab === activeTab);

  const handleConfirm = () => {
    if (!selectedRole) return;
    onChooseRole(selectedRole);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
      <div className="w-full max-w-xl bg-[#FFFDF9] border border-[#D8CEB8] rounded-xs stationery-shadow overflow-hidden">
        {/* Header Modal */}
        <div className="px-6 py-4 border-b border-[#D8CEB8] flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-[#25252B]">Change Role</h2>
            <p className="type-meta text-[#57534E] mt-0.5">{user?.email}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 text-[#57534E] hover:text-[#25252B] cursor-pointer"
            aria-label="Tutup"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Semua / Teaching / Learning beserta jumlah peran */}
        <div className="px-6 pt-4 border-b border-[#D8CEB8] flex items-center gap-6">
          {[
            { key: 'all', label: `Semua (${availableRoles.length})` },
            { key: 'teaching', label: `Teaching (${teachingCount})` },
            { key: 'learning', label: `Learning (${learningCount})` },
          ].map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`pb-3 text-sm font-semibold border-b-2 transition-colors cursor-pointer ${
                activeTab === tab.key
                  ? 'border-[#D96B27] text-[#25252B]'
                  : 'border-transparent text-[#57534E] hover:text-[#25252B]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Daftar Kartu Role */}
        <div className="p-6 min-h-44">
          {displayedRoles.length === 0 ? (
            <p className="text-sm text-[#57534E] py-8 text-center">
              Tidak ada peran yang terdaftar pada tab{' '}
              <strong>{activeTab === 'teaching' ? 'Teaching' : 'Learning'}</strong> untuk akun ini.
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {displayedRoles.map((item) => {
                const meta = ROLE_META[item.role] || ROLE_META.student;
                const Icon = meta.icon;
                const isSelected = selectedRole === item.role;
                const isCurrent = user?.role === item.role;

                return (
                  <button
                    key={`${item.role}-${item.user_id}`}
                    type="button"
                    onClick={() => setSelectedRole(item.role)}
                    className={`relative text-left p-4 rounded-xs text-white transition-all cursor-pointer ${meta.cardBg} ${
                      isSelected
                        ? 'ring-2 ring-offset-2 ring-[#D96B27]'
                        : 'opacity-85 hover:opacity-100'
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <Icon className="w-5 h-5 text-white/90" />
                      <div className="flex items-center gap-1.5">
                        {isCurrent && (
                          <span className="text-[10px] font-semibold uppercase px-1.5 py-0.5 rounded-xs bg-white/20">
                            Aktif
                          </span>
                        )}
                        {isSelected && <Check className="w-4 h-4 text-white" />}
                      </div>
                    </div>
                    <p className="text-base font-semibold mt-5">{meta.title}</p>
                    <p className="text-xs text-white/85 mt-0.5">
                      {meta.subtitle} {user?.major_name ? `(${user.major_name})` : ''}
                    </p>
                    <p className="type-meta text-white/75 mt-2">ID // {item.user_id}</p>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-[#FAF7F2] border-t border-[#D8CEB8] flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xs bg-white border border-[#D8CEB8] text-xs font-semibold text-[#57534E] hover:text-[#25252B] cursor-pointer"
          >
            BATAL
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={!selectedRole}
            className="px-5 py-2 rounded-xs bg-[#D96B27] hover:bg-[#BF5819] disabled:bg-stone-300 text-white text-xs font-semibold uppercase tracking-wider cursor-pointer"
          >
            CHOOSE
          </button>
        </div>
      </div>
    </div>
  );
}

export default function RoleSwitchModal({ isOpen, onClose, user, onChooseRole }) {
  if (!isOpen) return null;

  return (
    <RoleSwitchModalContent
      key={user?.role}
      onClose={onClose}
      user={user}
      onChooseRole={onChooseRole}
    />
  );
}
