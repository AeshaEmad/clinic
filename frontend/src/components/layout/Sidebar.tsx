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
  Heart,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import logoImg from '../../assets/logo.jpg';

interface SidebarProps {
  onNavigate?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ onNavigate }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const navItems = [
    { label: 'لوحة التحكم (Dashboard)', path: '/dashboard', icon: LayoutDashboard },
    { label: 'سجل المرضى (Patients)', path: '/patients', icon: Users },
    { label: 'مريض جديد (Add Patient)', path: '/patients/new', icon: UserPlus },
    { label: 'آخر الاستشارات (Visits)', path: '/visits', icon: Clock },
    { label: 'الإعدادات (Settings)', path: '/settings', icon: Settings },
  ];

  const handleLogout = () => {
    if (window.confirm('هل أنت متأكد من تسجيل الخروج من عيادة قلوب صغيرة؟')) {
      logout();
      navigate('/login');
    }
  };

  return (
    <aside className="w-80 bg-white border-r border-[#ECE6DC] flex flex-col h-full select-none shadow-xs">
      {/* Brand & Logo Header */}
      <div className="p-5 border-b border-[#F0EBE1] flex items-center space-x-3.5">
        <div className="w-14 h-14 rounded-2xl overflow-hidden shadow-sm border border-[#EAE4DC] flex-shrink-0 bg-[#FAF7F2]">
          <img src={logoImg} alt="عيادة قلوب صغيرة" className="w-full h-full object-cover" />
        </div>
        <div className="min-w-0">
          <h1 className="text-lg font-bold tracking-tight text-slate-900 leading-tight truncate">
            عيادة قلوب صغيرة
          </h1>
          <p className="text-xs font-semibold text-[#4D9AD1] flex items-center space-x-1 mt-0.5">
            <Heart className="w-3.5 h-3.5 fill-[#F77D9E] text-[#F77D9E] inline" />
            <span>أرشيف العيادة والمذكرات</span>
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
                  <div className="flex items-center space-x-3.5">
                    <Icon className={`w-5 h-5 ${isActive ? 'text-[#4D9AD1]' : 'text-slate-400'}`} />
                    <span>{item.label}</span>
                  </div>
                  {isActive && <ChevronRight className="w-4 h-4 text-[#4D9AD1]" />}
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* Decorative Brand Accent Bar (3 hearts colors) */}
      <div className="px-5 py-2 flex items-center justify-center space-x-2">
        <span className="w-3 h-3 rounded-full bg-[#F77D9E]" title="Pink Heart" />
        <span className="w-3 h-3 rounded-full bg-[#4D9AD1]" title="Sky Heart" />
        <span className="w-3 h-3 rounded-full bg-[#FDD663]" title="Yellow Heart" />
      </div>

      {/* Doctor Profile & Logout Footer */}
      <div className="p-4 border-t border-[#ECE6DC] bg-[#FAF7F2]/80">
        <div className="flex items-center space-x-3 px-2 py-2 mb-2">
          <div className="w-10 h-10 rounded-2xl bg-[#EBF4FA] border border-[#C8E2F4] text-[#3884BD] flex items-center justify-center font-bold text-sm shadow-xs">
            {user?.fullName ? user.fullName.replace('Dr. ', '').charAt(0) : 'د'}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-bold text-slate-900 truncate">
              {user?.fullName || 'د. طبيب الأطفال'}
            </p>
            <p className="text-xs text-slate-500 truncate">
              {user?.title || 'طبيب أطفال واستشاري'}
            </p>
          </div>
        </div>

        <button
          onClick={handleLogout}
          type="button"
          className="w-full flex items-center justify-center space-x-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-rose-600 hover:bg-rose-50 active:bg-rose-100 transition-colors border border-transparent hover:border-rose-200"
        >
          <LogOut className="w-4 h-4" />
          <span>تسجيل الخروج (Log Out)</span>
        </button>
      </div>
    </aside>
  );
};
