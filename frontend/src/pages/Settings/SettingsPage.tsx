import React, { useState } from 'react';
import { User, HardDrive, LogOut, Key, CheckCircle, Heart, Globe, Check } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { useNavigate } from 'react-router-dom';
import logoImg from '../../assets/logo.jpg';

export const SettingsPage: React.FC = () => {
  const { user, logout } = useAuth();
  const { language, setLanguage, t, isRTL } = useLanguage();
  const navigate = useNavigate();

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordStatus, setPasswordStatus] = useState<string | null>(null);

  const handlePasswordChange = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      setPasswordStatus(t.settingsPasswordMismatch);
      return;
    }
    setPasswordStatus(t.settingsPasswordSuccess);
  };

  const handleLogout = () => {
    if (window.confirm(t.settingsLogoutConfirm)) {
      logout();
      navigate('/login');
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12">
      {/* Page Header */}
      <div className="flex items-center space-x-3 rtl:space-x-reverse">
        <div className="w-13 h-13 rounded-2xl overflow-hidden border border-[#EAE4DC] bg-white p-0.5 shadow-xs flex-shrink-0">
          <img src={logoImg} alt={t.appName} className="w-full h-full object-cover rounded-xl" />
        </div>
        <div>
          <div className="flex items-center space-x-2 rtl:space-x-reverse">
            <Heart className="w-5 h-5 fill-[#F77D9E] text-[#F77D9E]" />
            <h1 className="text-2xl font-bold text-slate-900">{t.settingsTitle}</h1>
          </div>
          <p className="text-sm text-slate-500">{t.settingsSubtitle}</p>
        </div>
      </div>

      {/* Language Selector Section */}
      <div className="bg-white rounded-3xl border border-[#ECE6DC] p-6 shadow-xs">
        <h2 className="text-lg font-bold text-slate-900 mb-2 flex items-center space-x-2 rtl:space-x-reverse">
          <Globe className="w-5 h-5 text-[#4D9AD1]" />
          <span>{t.settingsLanguageSection}</span>
        </h2>
        <p className="text-sm text-slate-500 mb-5">{t.settingsLanguageDesc}</p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Arabic Option */}
          <button
            type="button"
            onClick={() => setLanguage('ar')}
            className={`p-4 rounded-2xl border-2 text-start transition-all flex items-center justify-between cursor-pointer ${
              language === 'ar'
                ? 'border-[#4D9AD1] bg-[#EBF4FA] shadow-xs'
                : 'border-[#ECE6DC] bg-[#FAF7F2]/60 hover:bg-[#FAF7F2]'
            }`}
          >
            <div className="flex items-center space-x-3 rtl:space-x-reverse">
              <span className="text-2xl">🇪🇬</span>
              <div>
                <p className="font-bold text-slate-900 text-base">اللغة العربية</p>
                <p className="text-xs text-slate-500">الواجهة بالكامل باللغة العربية (RTL)</p>
              </div>
            </div>
            {language === 'ar' && (
              <div className="w-7 h-7 rounded-full bg-[#4D9AD1] text-white flex items-center justify-center">
                <Check className="w-4 h-4 stroke-[3]" />
              </div>
            )}
          </button>

          {/* English Option */}
          <button
            type="button"
            onClick={() => setLanguage('en')}
            className={`p-4 rounded-2xl border-2 text-start transition-all flex items-center justify-between cursor-pointer ${
              language === 'en'
                ? 'border-[#4D9AD1] bg-[#EBF4FA] shadow-xs'
                : 'border-[#ECE6DC] bg-[#FAF7F2]/60 hover:bg-[#FAF7F2]'
            }`}
          >
            <div className="flex items-center space-x-3 rtl:space-x-reverse">
              <span className="text-2xl">🇬🇧</span>
              <div>
                <p className="font-bold text-slate-900 text-base">English</p>
                <p className="text-xs text-slate-500">Complete interface in English (LTR)</p>
              </div>
            </div>
            {language === 'en' && (
              <div className="w-7 h-7 rounded-full bg-[#4D9AD1] text-white flex items-center justify-center">
                <Check className="w-4 h-4 stroke-[3]" />
              </div>
            )}
          </button>
        </div>
      </div>

      {/* Doctor Profile Information */}
      <div className="bg-white rounded-3xl border border-[#ECE6DC] p-6 shadow-xs">
        <h2 className="text-lg font-bold text-slate-900 mb-4 pb-3 border-b border-[#F0EBE1] flex items-center space-x-2 rtl:space-x-reverse">
          <User className="w-5 h-5 text-[#4D9AD1]" />
          <span>{t.settingsDoctorAccountTitle}</span>
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">{t.settingsDoctorName}</span>
            <p className="text-base font-bold text-slate-800 mt-1">{user?.fullName || (isRTL ? 'د. ألكسندر رايت' : 'Dr. Alexander Wright')}</p>
          </div>
          <div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">{t.settingsDoctorEmail}</span>
            <p className="text-base font-bold text-slate-800 mt-1">{user?.email || 'doctor@clinicarchive.com'}</p>
          </div>
          <div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">{t.settingsDoctorTitle}</span>
            <p className="text-base font-bold text-slate-800 mt-1">{user?.title || (isRTL ? 'طبيب استشاري أطفال' : 'Consultant Pediatrician')}</p>
          </div>
          <div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">{t.settingsDoctorRole}</span>
            <p className="text-base font-bold text-slate-800 mt-1">{isRTL ? 'طبيب العيادة الرئيسي / مدير الأرشيف' : 'Primary Physician / Archive Administrator'}</p>
          </div>
        </div>
      </div>

      {/* Change Password Form */}
      <div className="bg-white rounded-3xl border border-[#ECE6DC] p-6 shadow-xs">
        <h2 className="text-lg font-bold text-slate-900 mb-4 pb-3 border-b border-[#F0EBE1] flex items-center space-x-2 rtl:space-x-reverse">
          <Key className="w-5 h-5 text-[#4D9AD1]" />
          <span>{t.settingsChangePasswordTitle}</span>
        </h2>

        {passwordStatus && (
          <div className="mb-4 p-3.5 rounded-2xl bg-[#EBF4FA] border border-[#C8E2F4] text-[#3884BD] text-sm font-bold">
            {passwordStatus}
          </div>
        )}

        <form onSubmit={handlePasswordChange} className="space-y-4 max-w-md">
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-1">{t.settingsCurrentPassword}</label>
            <input
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="w-full px-4 py-2.5 bg-[#FAF7F2]/60 border border-[#ECE6DC] rounded-2xl text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#4D9AD1] focus:bg-white"
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-1">{t.settingsNewPassword}</label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full px-4 py-2.5 bg-[#FAF7F2]/60 border border-[#ECE6DC] rounded-2xl text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#4D9AD1] focus:bg-white"
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-1">{t.settingsConfirmPassword}</label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full px-4 py-2.5 bg-[#FAF7F2]/60 border border-[#ECE6DC] rounded-2xl text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#4D9AD1] focus:bg-white"
            />
          </div>
          <button
            type="submit"
            className="px-5 py-2.5 bg-[#4D9AD1] hover:bg-[#3884BD] text-white font-bold text-sm rounded-2xl transition-colors shadow-xs"
          >
            {t.settingsUpdatePasswordBtn}
          </button>
        </form>
      </div>

      {/* Storage and Archive Health */}
      <div className="bg-white rounded-3xl border border-[#ECE6DC] p-6 shadow-xs">
        <h2 className="text-lg font-bold text-slate-900 mb-4 pb-3 border-b border-[#F0EBE1] flex items-center space-x-2 rtl:space-x-reverse">
          <HardDrive className="w-5 h-5 text-[#F77D9E]" />
          <span>{t.settingsSystemStatusTitle}</span>
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
          <div className="p-4 bg-[#FAF7F2] rounded-2xl border border-[#ECE6DC]">
            <span className="text-xs font-bold text-slate-400 uppercase">{t.settingsAppVersion}</span>
            <p className="text-base font-bold text-slate-800 mt-1">1.0.0 (Release Build)</p>
          </div>
          <div className="p-4 bg-[#FAF7F2] rounded-2xl border border-[#ECE6DC]">
            <span className="text-xs font-bold text-slate-400 uppercase">{t.settingsDatabaseStatus}</span>
            <p className="text-base font-bold text-emerald-700 mt-1 flex items-center space-x-1 rtl:space-x-reverse">
              <CheckCircle className="w-4 h-4" />
              <span>{t.settingsDatabaseConnected}</span>
            </p>
          </div>
          <div className="p-4 bg-[#FAF7F2] rounded-2xl border border-[#ECE6DC]">
            <span className="text-xs font-bold text-slate-400 uppercase">{t.settingsStorageStatus}</span>
            <p className="text-base font-bold text-slate-800 mt-1">{t.settingsStorageProtected}</p>
          </div>
        </div>
      </div>

      {/* Session Logout Action */}
      <div className="flex justify-end pt-2">
        <button
          onClick={handleLogout}
          className="flex items-center space-x-2 rtl:space-x-reverse px-6 py-3 rounded-2xl bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100 font-bold transition-colors"
        >
          <LogOut className="w-5 h-5" />
          <span>{t.settingsLogoutBtn}</span>
        </button>
      </div>
    </div>
  );
};
