import React from 'react';
import { Menu, Plus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import logoImg from '../../assets/logo.jpg';

interface HeaderProps {
  onMenuToggle: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onMenuToggle }) => {
  const navigate = useNavigate();

  return (
    <header className="h-16 bg-white border-b border-[#ECE6DC] px-4 md:px-6 flex items-center justify-between sticky top-0 z-20 shadow-xs">
      <div className="flex items-center space-x-3">
        {/* Mobile/Portrait drawer toggle button */}
        <button
          onClick={onMenuToggle}
          type="button"
          aria-label="Toggle Navigation Menu"
          className="lg:hidden p-2.5 rounded-xl text-slate-600 hover:bg-[#FAF7F2] active:bg-[#F2ECE2] transition-colors"
        >
          <Menu className="w-6 h-6 text-[#4D9AD1]" />
        </button>

        {/* Small Screen / Portrait Brand indicator */}
        <div className="flex items-center space-x-2.5 lg:hidden">
          <div className="w-9 h-9 rounded-xl overflow-hidden border border-[#EAE4DC] bg-[#FAF7F2]">
            <img src={logoImg} alt="عيادة قلوب صغيرة" className="w-full h-full object-cover" />
          </div>
          <span className="font-bold text-slate-800 text-base">عيادة قلوب صغيرة</span>
        </div>
      </div>

      <div className="flex items-center space-x-3">
        {/* Quick action button matching brand blue */}
        <button
          onClick={() => navigate('/patients/new')}
          className="flex items-center space-x-2 bg-[#4D9AD1] hover:bg-[#3884BD] active:bg-[#2F73A6] text-white font-semibold px-4 py-2 rounded-xl text-sm transition-all shadow-xs"
        >
          <Plus className="w-4 h-4" />
          <span className="hidden sm:inline">مريض جديد (Add Patient)</span>
        </button>
      </div>
    </header>
  );
};
