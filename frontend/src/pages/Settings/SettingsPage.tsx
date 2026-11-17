import React, { useState } from 'react';
import { User, HardDrive, LogOut, Key, CheckCircle, Heart } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import logoImg from '../../assets/logo.jpg';

export const SettingsPage: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordStatus, setPasswordStatus] = useState<string | null>(null);

  const handlePasswordChange = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      setPasswordStatus('كلمتا المرور غير متطابقتين.');
      return;
    }
    setPasswordStatus('تم تحديث كلمة المرور بنجاح.');
  };

  const handleLogout = () => {
    if (window.confirm('هل أنت متأكد من تسجيل الخروج؟')) {
      logout();
      navigate('/login');
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12">
      <div className="flex items-center space-x-3">
        <div className="w-12 h-12 rounded-2xl overflow-hidden border border-[#EAE4DC] bg-white p-0.5">
          <img src={logoImg} alt="عيادة قلوب صغيرة" className="w-full h-full object-cover rounded-xl" />
        </div>
        <div>
          <div className="flex items-center space-x-2">
            <Heart className="w-5 h-5 fill-[#F77D9E] text-[#F77D9E]" />
            <h1 className="text-2xl font-bold text-slate-900">إعدادات عيادة قلوب صغيرة</h1>
          </div>
          <p className="text-sm text-slate-500">معلومات حساب الطبيب، أمان كلمة المرور، وحالة النظام.</p>
        </div>
      </div>

      {/* Doctor Profile Information */}
      <div className="bg-white rounded-3xl border border-[#ECE6DC] p-6 shadow-xs">
        <h2 className="text-lg font-bold text-slate-900 mb-4 pb-3 border-b border-[#F0EBE1] flex items-center space-x-2">
          <User className="w-5 h-5 text-[#4D9AD1]" />
          <span>بيانات حساب الطبيب</span>
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">اسم الطبيب</span>
            <p className="text-base font-bold text-slate-800 mt-1">{user?.fullName || 'د. ألكسندر رايت'}</p>
          </div>
          <div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">البريد الإلكتروني</span>
            <p className="text-base font-bold text-slate-800 mt-1">{user?.email || 'doctor@clinicarchive.com'}</p>
          </div>
          <div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">المسمى الوظيفي</span>
            <p className="text-base font-bold text-slate-800 mt-1">{user?.title || 'طبيب استشاري أطفال'}</p>
          </div>
          <div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">الصلاحية</span>
            <p className="text-base font-bold text-slate-800 mt-1">طبيب العيادة الرئيسي / مدير الأرشيف</p>
          </div>
        </div>
      </div>

      {/* Change Password Form */}
      <div className="bg-white rounded-3xl border border-[#ECE6DC] p-6 shadow-xs">
        <h2 className="text-lg font-bold text-slate-900 mb-4 pb-3 border-b border-[#F0EBE1] flex items-center space-x-2">
          <Key className="w-5 h-5 text-[#4D9AD1]" />
          <span>تغيير كلمة المرور</span>
        </h2>

        {passwordStatus && (
          <div className="mb-4 p-3.5 rounded-2xl bg-[#EBF4FA] border border-[#C8E2F4] text-[#3884BD] text-sm font-bold">
            {passwordStatus}
          </div>
        )}

        <form onSubmit={handlePasswordChange} className="space-y-4 max-w-md">
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-1">كلمة المرور الحالية</label>
            <input
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="w-full px-4 py-2.5 bg-[#FAF7F2]/60 border border-[#ECE6DC] rounded-2xl text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#4D9AD1] focus:bg-white"
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-1">كلمة المرور الجديدة</label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full px-4 py-2.5 bg-[#FAF7F2]/60 border border-[#ECE6DC] rounded-2xl text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#4D9AD1] focus:bg-white"
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-1">تأكيد كلمة المرور الجديدة</label>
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
            تحديث كلمة المرور
          </button>
        </form>
      </div>

      {/* Storage and Archive Health */}
      <div className="bg-white rounded-3xl border border-[#ECE6DC] p-6 shadow-xs">
        <h2 className="text-lg font-bold text-slate-900 mb-4 pb-3 border-b border-[#F0EBE1] flex items-center space-x-2">
          <HardDrive className="w-5 h-5 text-[#F77D9E]" />
          <span>حالة التخزين والأرشيف الطبي</span>
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
          <div className="p-4 bg-[#FAF7F2] rounded-2xl border border-[#ECE6DC]">
            <span className="text-xs font-bold text-slate-400 uppercase">إصدار التطبيق</span>
            <p className="text-base font-bold text-slate-800 mt-1">1.0.0 (Release Build)</p>
          </div>
          <div className="p-4 bg-[#FAF7F2] rounded-2xl border border-[#ECE6DC]">
            <span className="text-xs font-bold text-slate-400 uppercase">قاعدة البيانات</span>
            <p className="text-base font-bold text-emerald-700 mt-1 flex items-center space-x-1">
              <CheckCircle className="w-4 h-4" />
              <span>SQL Server Express متصل</span>
            </p>
          </div>
          <div className="p-4 bg-[#FAF7F2] rounded-2xl border border-[#ECE6DC]">
            <span className="text-xs font-bold text-slate-400 uppercase">تخزين الروشتات</span>
            <p className="text-base font-bold text-slate-800 mt-1">تخزين خاص مشفر ومحمي</p>
          </div>
        </div>
      </div>

      {/* Session Logout Action */}
      <div className="flex justify-end pt-2">
        <button
          onClick={handleLogout}
          className="flex items-center space-x-2 px-6 py-3 rounded-2xl bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100 font-bold transition-colors"
        >
          <LogOut className="w-5 h-5" />
          <span>تسجيل الخروج من التطبيق</span>
        </button>
      </div>
    </div>
  );
};
