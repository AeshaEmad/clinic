import React from 'react';
import { Menu, Plus, Stethoscope } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface HeaderProps {
  onMenuToggle: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onMenuToggle }) => {
  const navigate = useNavigate();

  return (
    <header className="h-16 bg-white border-b border-slate-200 px-4 md:px-6 flex items-center justify-between sticky top-0 z-20">
      <div className="flex items-center space-x-3">
        {/* Mobile/Portrait drawer toggle button */}
        <button
          onClick={onMenuToggle}
          type="button"
          aria-label="Toggle Navigation Menu"
          className="lg:hidden p-2.5 rounded-lg text-slate-600 hover:bg-slate-100 active:bg-slate-200 transition-colors"
        >
          <Menu className="w-6 h-6" />
        </button>

        {/* Small Screen / Portrait Brand indicator */}
        <div className="flex items-center space-x-2 lg:hidden">
          <div className="w-8 h-8 rounded-lg bg-sky-600 text-white flex items-center justify-center">
            <Stethoscope className="w-5 h-5" />
          </div>
          <span className="font-bold text-slate-800 text-lg">Clinic Archive</span>
        </div>
      </div>

      <div className="flex items-center space-x-3">
        {/* Quick action button */}
        <button
          onClick={() => navigate('/patients/new')}
          className="flex items-center space-x-2 bg-sky-600 hover:bg-sky-700 active:bg-sky-800 text-white font-medium px-4 py-2 rounded-lg text-sm transition-all shadow-xs"
        >
          <Plus className="w-4 h-4" />
          <span className="hidden sm:inline">Add Patient</span>
        </button>
      </div>
    </header>
  );
};
