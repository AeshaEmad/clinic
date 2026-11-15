import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  UserPlus,
  Clock,
  Settings,
  LogOut,
  Stethoscope,
  ChevronRight,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

interface SidebarProps {
  onNavigate?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ onNavigate }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const navItems = [
    { label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { label: 'Patients', path: '/patients', icon: Users },
    { label: 'Add Patient', path: '/patients/new', icon: UserPlus },
    { label: 'Recent Visits', path: '/visits', icon: Clock },
    { label: 'Settings', path: '/settings', icon: Settings },
  ];

  const handleLogout = () => {
    if (window.confirm('Are you sure you want to log out of Clinic Archive?')) {
      logout();
      navigate('/login');
    }
  };

  return (
    <aside className="w-72 bg-white border-r border-slate-200 flex flex-col h-full select-none">
      {/* Brand & Logo Header */}
      <div className="p-6 border-b border-slate-100 flex items-center space-x-3.5">
        <div className="w-12 h-12 rounded-xl bg-sky-600 text-white flex items-center justify-center shadow-md shadow-sky-200">
          <Stethoscope className="w-7 h-7" />
        </div>
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900 leading-tight">
            Clinic Archive
          </h1>
          <p className="text-xs font-medium text-slate-500">Medical Patient Archive</p>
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
                `flex items-center justify-between px-4 py-3.5 rounded-xl font-medium text-base transition-all duration-150 min-h-[50px] ${
                  isActive
                    ? 'bg-sky-50 text-sky-700 shadow-xs border border-sky-100 font-semibold'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 active:bg-slate-100'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <div className="flex items-center space-x-3.5">
                    <Icon className={`w-5 h-5 ${isActive ? 'text-sky-600' : 'text-slate-400'}`} />
                    <span>{item.label}</span>
                  </div>
                  {isActive && <ChevronRight className="w-4 h-4 text-sky-600" />}
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* Doctor Profile & Logout Footer */}
      <div className="p-4 border-t border-slate-200 bg-slate-50/70">
        <div className="flex items-center space-x-3 px-2 py-2 mb-2">
          <div className="w-10 h-10 rounded-full bg-teal-600 text-white flex items-center justify-center font-bold text-sm shadow-xs">
            {user?.fullName ? user.fullName.replace('Dr. ', '').charAt(0) : 'D'}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-slate-900 truncate">
              {user?.fullName || 'Dr. Physician'}
            </p>
            <p className="text-xs text-slate-500 truncate">
              {user?.title || user?.email || 'Doctor'}
            </p>
          </div>
        </div>

        <button
          onClick={handleLogout}
          type="button"
          className="w-full flex items-center justify-center space-x-2 px-4 py-2.5 rounded-lg text-sm font-medium text-rose-600 hover:bg-rose-50 active:bg-rose-100 transition-colors border border-transparent hover:border-rose-200"
        >
          <LogOut className="w-4 h-4" />
          <span>Log Out</span>
        </button>
      </div>
    </aside>
  );
};
