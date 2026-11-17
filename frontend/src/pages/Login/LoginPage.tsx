import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, Mail, Eye, EyeOff, AlertCircle, ArrowRight, Heart, Globe } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import api from '../../services/api';
import logoImg from '../../assets/logo.jpg';

export const LoginPage: React.FC = () => {
  const [email, setEmail] = useState('doctor@clinicarchive.com');
  const [password, setPassword] = useState('Doctor123!');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const { login } = useAuth();
  const { language, toggleLanguage, t } = useLanguage();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!email.trim() || !password) {
      setErrorMessage(t.loginEmptyError);
      return;
    }

    setIsLoading(true);
    try {
      const response = await api.post('/api/auth/login', {
        email: email.trim(),
        password,
      });

      const { token, user } = response.data;
      login(token, user);
      navigate('/dashboard');
    } catch (err: any) {
      const msg = err.response?.data?.message || t.loginInvalidError;
      setErrorMessage(msg);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF7F2] flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 relative">
      {/* Top Language Toggle */}
      <div className="absolute top-6 right-6 rtl:right-auto rtl:left-6">
        <button
          onClick={toggleLanguage}
          type="button"
          className="flex items-center space-x-2 rtl:space-x-reverse px-4 py-2 rounded-2xl border border-[#ECE6DC] bg-white shadow-xs hover:bg-[#EBF4FA] hover:border-[#C8E2F4] text-xs font-bold text-slate-700 transition-colors"
        >
          <Globe className="w-4 h-4 text-[#4D9AD1]" />
          <span>{language === 'ar' ? 'English' : 'اللغة العربية'}</span>
        </button>
      </div>

      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        {/* Prominent Clinic Logo */}
        <div className="inline-block relative">
          <div className="w-28 h-28 rounded-3xl overflow-hidden shadow-md border-2 border-[#EAE4DC] mx-auto bg-white p-1">
            <img src={logoImg} alt={t.appName} className="w-full h-full object-cover rounded-2xl" />
          </div>
          {/* Decorative mini heart */}
          <div className="absolute -bottom-2 -right-2 bg-white rounded-full p-1.5 shadow-sm border border-[#EAE4DC]">
            <Heart className="w-5 h-5 fill-[#F77D9E] text-[#F77D9E]" />
          </div>
        </div>

        <h2 className="mt-5 text-3xl font-extrabold text-slate-900 tracking-tight">
          {t.appName}
        </h2>
        <p className="mt-1 text-sm font-semibold text-[#4D9AD1]">
          {t.appSubtitle}
        </p>
      </div>

      <div className="mt-6 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-6 shadow-xl shadow-[#ECE6DC]/60 rounded-3xl sm:px-10 border border-[#ECE6DC]">
          <form className="space-y-5" onSubmit={handleSubmit}>
            {errorMessage && (
              <div className="rounded-2xl bg-rose-50 border border-rose-200 p-4 flex items-start space-x-3 rtl:space-x-reverse text-rose-800 text-sm">
                <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5 text-rose-500" />
                <span>{errorMessage}</span>
              </div>
            )}

            <div>
              <label htmlFor="email" className="block text-sm font-bold text-slate-700 mb-1.5">
                {t.loginEmailLabel}
              </label>
              <div className="relative rounded-2xl shadow-xs">
                <div className="absolute inset-y-0 left-0 rtl:left-auto rtl:right-0 pl-3.5 rtl:pl-0 rtl:pr-3.5 flex items-center pointer-events-none text-slate-400">
                  <Mail className="h-5 w-5 text-[#4D9AD1]" />
                </div>
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="block w-full pl-11 rtl:pl-4 rtl:pr-11 pr-4 py-3 bg-[#FAF7F2]/60 border border-[#ECE6DC] rounded-2xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#4D9AD1] focus:bg-white text-base transition-colors"
                  placeholder={t.loginEmailPlaceholder}
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-bold text-slate-700 mb-1.5">
                {t.loginPasswordLabel}
              </label>
              <div className="relative rounded-2xl shadow-xs">
                <div className="absolute inset-y-0 left-0 rtl:left-auto rtl:right-0 pl-3.5 rtl:pl-0 rtl:pr-3.5 flex items-center pointer-events-none text-slate-400">
                  <Lock className="h-5 w-5 text-[#4D9AD1]" />
                </div>
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="block w-full pl-11 rtl:pl-12 rtl:pr-11 pr-12 py-3 bg-[#FAF7F2]/60 border border-[#ECE6DC] rounded-2xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#4D9AD1] focus:bg-white text-base transition-colors"
                  placeholder={t.loginPasswordPlaceholder}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute inset-y-0 right-0 rtl:right-auto rtl:left-0 pr-3.5 rtl:pr-0 rtl:pl-3.5 flex items-center text-slate-400 hover:text-slate-600 focus:outline-none"
                >
                  {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
            </div>

            <div>
              <button
                type="submit"
                disabled={isLoading}
                className="w-full flex justify-center items-center space-x-2 rtl:space-x-reverse py-3.5 px-4 border border-transparent rounded-2xl shadow-sm text-base font-bold text-white bg-[#4D9AD1] hover:bg-[#3884BD] active:bg-[#2F73A6] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#4D9AD1] transition-all disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {isLoading ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <span>{t.loginSubmitButton}</span>
                    <ArrowRight className="w-5 h-5 rtl:rotate-180" />
                  </>
                )}
              </button>
            </div>
          </form>

          {/* Three decorative hearts bar */}
          <div className="mt-6 pt-5 border-t border-[#F0EBE1] flex items-center justify-center space-x-3 rtl:space-x-reverse text-xs text-slate-400">
            <span className="w-2.5 h-2.5 rounded-full bg-[#F77D9E]" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#4D9AD1]" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#FDD663]" />
          </div>

          <div className="mt-3 text-center text-xs text-slate-500">
            <span className="text-slate-400">{t.loginDemoHint} </span>
            <span className="font-mono text-slate-600">doctor@clinicarchive.com / Doctor123!</span>
          </div>
        </div>
      </div>
    </div>
  );
};
