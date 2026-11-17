import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  UserPlus,
  Clock,
  Settings,
  LogOut,
  ChevronRight,
  ChevronLeft,
  Heart,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import logoImg from '../../assets/logo.jpg';

interface SidebarProps {
  onNavigate?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ onNavigate }) => {
  const { user, logout } = useAuth();
  const { t, isRTL } = useLanguage();
  const navigate = useNavigate();

  const navItems = [
    { label: t.navDashboard, path: '/dashboard', icon: LayoutDashboard },
    { label: t.navPatients, path: '/patients', icon: Users },
    { label: t.navAddPatient, path: '/patients/new', icon: UserPlus },
    { label: t.navRecentVisits, path: '/visits', icon: Clock },
    { label: t.navSettings, path: '/settings', icon: Settings },
  ];

  const handleLogout = () => {
    if (window.confirm(t.settingsLogoutConfirm)) {
      logout();
      navigate('/login');
    }
  };

  const ChevronIcon = isRTL ? ChevronLeft : ChevronRight;

  return (
    <aside className="w-72 bg-white border-r rtl:border-r-0 rtl:border-l border-[#ECE6DC] flex flex-col h-full select-none shadow-xs">
      {/* Brand & Logo Header */}
      <div className="p-5 border-b border-[#F0EBE1] flex items-center space-x-3.5 rtl:space-x-reverse">
        <div className="w-13 h-13 rounded-2xl overflow-hidden shadow-sm border border-[#EAE4DC] flex-shrink-0 bg-[#FAF7F2]">
          <img src={logoImg} alt={t.appName} className="w-full h-full object-cover" />
        </div>
        <div className="min-w-0">
          <h1 className="text-base font-bold tracking-tight text-slate-900 leading-tight truncate">
            {t.appName}
          </h1>
          <p className="text-xs font-semibold text-[#4D9AD1] flex items-center space-x-1 rtl:space-x-reverse mt-0.5">
            <Heart className="w-3.5 h-3.5 fill-[#F77D9E] text-[#F77D9E] inline flex-shrink-0" />
            <span className="truncate">{t.clinicArchive}</span>
          </p>
        </div>
      </div>

      {/* Main Navigation Links */}
      <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={onNavigate}
              className={({ isActive }) =>
                `flex items-center justify-between px-4 py-3.5 rounded-2xl font-semibold text-base transition-all duration-150 min-h-[52px] ${
                  isActive
                    ? 'bg-[#EBF4FA] text-[#3884BD] shadow-xs border border-[#C8E2F4]'
                    : 'text-slate-600 hover:bg-[#FAF7F2] hover:text-slate-900 active:bg-[#F2ECE2]'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <div className="flex items-center space-x-3.5 rtl:space-x-reverse">
                    <Icon className={`w-5 h-5 ${isActive ? 'text-[#4D9AD1]' : 'text-slate-400'}`} />
                    <span>{item.label}</span>
                  </div>
                  {isActive && <ChevronIcon className="w-4 h-4 text-[#4D9AD1]" />}
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* Decorative Brand Accent Bar (3 hearts colors) */}
      <div className="px-5 py-2 flex items-center justify-center space-x-2 rtl:space-x-reverse">
        <span className="w-3 h-3 rounded-full bg-[#F77D9E]" title="Pink Heart" />
        <span className="w-3 h-3 rounded-full bg-[#4D9AD1]" title="Sky Heart" />
        <span className="w-3 h-3 rounded-full bg-[#FDD663]" title="Yellow Heart" />
      </div>

      {/* Doctor Profile & Logout Footer */}
      <div className="p-4 border-t border-[#ECE6DC] bg-[#FAF7F2]/80">
        <div className="flex items-center space-x-3 rtl:space-x-reverse px-2 py-2 mb-2">
          <div className="w-10 h-10 rounded-2xl bg-[#EBF4FA] border border-[#C8E2F4] text-[#3884BD] flex items-center justify-center font-bold text-sm shadow-xs flex-shrink-0">
            {user?.fullName ? user.fullName.replace('Dr. ', '').replace('د. ', '').charAt(0) : (isRTL ? 'د' : 'D')}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-bold text-slate-900 truncate">
              {user?.fullName || (isRTL ? 'د. طبيب الأطفال' : 'Dr. Pediatrician')}
            </p>
            <p className="text-xs text-slate-500 truncate">
              {user?.title || (isRTL ? 'طبيب استشاري' : 'Consultant')}
            </p>
          </div>
        </div>

        <button
          onClick={handleLogout}
          type="button"
          className="w-full flex items-center justify-center space-x-2 rtl:space-x-reverse px-4 py-2.5 rounded-xl text-sm font-semibold text-rose-600 hover:bg-rose-50 active:bg-rose-100 transition-colors border border-transparent hover:border-rose-200"
        >
          <LogOut className="w-4 h-4" />
          <span>{t.navLogout}</span>
        </button>
      </div>
    </aside>
  );
};
