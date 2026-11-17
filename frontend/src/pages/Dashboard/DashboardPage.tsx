import React, { useEffect, useState } from 'react';
import { Users, CalendarCheck, UserPlus, Search, Activity, ArrowRight, ArrowLeft, Clock, Plus, Phone, Heart } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../../context/LanguageContext';
import api from '../../services/api';
import type { DashboardSummary } from '../../types';

export const DashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const { t, isRTL } = useLanguage();
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [_loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const response = await api.get<DashboardSummary>('/api/dashboard/summary');
      setSummary(response.data);
    } catch (err) {
      console.error('Failed to load dashboard summary', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/patients?search=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const ArrowIcon = isRTL ? ArrowLeft : ArrowRight;

  return (
    <div className="space-y-6">
      {/* Top Banner / Welcome Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-6 rounded-3xl border border-[#ECE6DC] shadow-xs">
        <div>
          <div className="flex items-center space-x-2 rtl:space-x-reverse mb-1">
            <Heart className="w-5 h-5 fill-[#F77D9E] text-[#F77D9E]" />
            <h1 className="text-2xl font-bold text-slate-900">{t.dashWelcomeTitle}</h1>
          </div>
          <p className="text-sm text-slate-500">
            {t.dashWelcomeDesc}
          </p>
        </div>
        <div className="flex items-center space-x-3 rtl:space-x-reverse">
          <button
            onClick={() => navigate('/patients/new')}
            className="flex items-center space-x-2 rtl:space-x-reverse bg-[#4D9AD1] hover:bg-[#3884BD] active:bg-[#2F73A6] text-white font-semibold px-5 py-2.5 rounded-2xl shadow-xs transition-colors"
          >
            <UserPlus className="w-4 h-4" />
            <span>{t.newPatientBtn}</span>
          </button>
        </div>
      </div>

      {/* Quick Search Patient Input */}
      <div className="bg-white p-4 rounded-3xl border border-[#ECE6DC] shadow-xs">
        <form onSubmit={handleSearchSubmit} className="relative">
          <Search className="w-5 h-5 absolute left-4 rtl:left-auto rtl:right-4 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t.dashSearchPlaceholder}
            className="w-full pl-12 rtl:pl-28 rtl:pr-12 pr-28 py-3 bg-[#FAF7F2]/60 border border-[#ECE6DC] rounded-2xl text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#4D9AD1] focus:bg-white text-base transition-colors"
          />
          <button
            type="submit"
            className="absolute right-2 rtl:right-auto rtl:left-2 top-1/2 -translate-y-1/2 bg-[#4D9AD1] hover:bg-[#3884BD] text-white text-sm font-semibold px-4 py-2 rounded-xl transition-colors shadow-xs"
          >
            {t.search}
          </button>
        </form>
      </div>

      {/* Metric Cards Grid Themed with Logo Heart Colors */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Patients */}
        <div className="bg-white p-5 rounded-3xl border border-[#ECE6DC] shadow-xs flex items-center space-x-4 rtl:space-x-reverse">
          <div className="w-13 h-13 rounded-2xl bg-[#EBF4FA] text-[#4D9AD1] border border-[#C8E2F4] flex items-center justify-center flex-shrink-0">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">{t.dashTotalPatients}</p>
            <p className="text-2xl font-extrabold text-slate-900 mt-1">{summary?.totalPatients ?? 0}</p>
          </div>
        </div>

        {/* Total Visits */}
        <div className="bg-white p-5 rounded-3xl border border-[#ECE6DC] shadow-xs flex items-center space-x-4 rtl:space-x-reverse">
          <div className="w-13 h-13 rounded-2xl bg-[#FDF2F5] text-[#F77D9E] border border-[#F9CAD7] flex items-center justify-center flex-shrink-0">
            <CalendarCheck className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">{t.dashTotalVisits}</p>
            <p className="text-2xl font-extrabold text-slate-900 mt-1">{summary?.totalVisits ?? 0}</p>
          </div>
        </div>

        {/* New Patients */}
        <div className="bg-white p-5 rounded-3xl border border-[#ECE6DC] shadow-xs flex items-center space-x-4 rtl:space-x-reverse">
          <div className="w-13 h-13 rounded-2xl bg-[#FEF9EB] text-[#C98B08] border border-[#FCE6A4] flex items-center justify-center flex-shrink-0">
            <UserPlus className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">{t.dashNewPatients}</p>
            <p className="text-2xl font-extrabold text-slate-900 mt-1">{summary?.newPatientsThisMonth ?? 0}</p>
          </div>
        </div>

        {/* Recent Consultations */}
        <div className="bg-white p-5 rounded-3xl border border-[#ECE6DC] shadow-xs flex items-center space-x-4 rtl:space-x-reverse">
          <div className="w-13 h-13 rounded-2xl bg-[#EDF8FD] text-[#3B9EC8] border border-[#BCE1F5] flex items-center justify-center flex-shrink-0">
            <Activity className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">{t.dashRecentVisits}</p>
            <p className="text-2xl font-extrabold text-slate-900 mt-1">{summary?.recentVisitsCount ?? 0}</p>
          </div>
        </div>
      </div>

      {/* Two Column Section: Recently Added Patients & Recent Visits */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recently Added Patients */}
        <div className="bg-white rounded-3xl border border-[#ECE6DC] p-6 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-[#F0EBE1]">
              <h2 className="text-lg font-bold text-slate-900 flex items-center space-x-2 rtl:space-x-reverse">
                <Users className="w-5 h-5 text-[#4D9AD1]" />
                <span>{t.dashRecentPatientsTitle}</span>
              </h2>
              <button
                onClick={() => navigate('/patients')}
                className="text-xs font-bold text-[#4D9AD1] hover:text-[#3884BD] flex items-center space-x-1 rtl:space-x-reverse"
              >
                <span>{t.viewAll}</span>
                <ArrowIcon className="w-3.5 h-3.5" />
              </button>
            </div>

            {(!summary?.recentPatients || summary.recentPatients.length === 0) ? (
              <p className="text-slate-400 text-sm py-6 text-center">{t.dashNoPatients}</p>
            ) : (
              <div className="space-y-3">
                {summary.recentPatients.map((patient) => (
                  <div
                    key={patient.id}
                    onClick={() => navigate(`/patients/${patient.id}`)}
                    className="p-3.5 rounded-2xl border border-[#ECE6DC] bg-[#FAF7F2]/60 hover:bg-[#EBF4FA]/60 hover:border-[#C8E2F4] cursor-pointer transition-colors flex items-center justify-between"
                  >
                    <div>
                      <div className="flex items-center space-x-2 rtl:space-x-reverse">
                        <span className="font-bold text-slate-900 text-sm">{patient.fullName}</span>
                        <span className="font-mono text-xs text-[#3884BD] bg-[#EBF4FA] px-2 py-0.5 rounded-md border border-[#C8E2F4]">
                          {patient.patientCode}
                        </span>
                      </div>
                      {patient.phoneNumber && (
                        <div className="flex items-center text-xs text-slate-500 mt-1 space-x-1 rtl:space-x-reverse">
                          <Phone className="w-3 h-3 text-slate-400" />
                          <span>{patient.phoneNumber}</span>
                        </div>
                      )}
                    </div>
                    <span className="text-xs text-slate-400 font-medium">
                      {new Date(patient.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="mt-4 pt-3 border-t border-[#F0EBE1]">
            <button
              onClick={() => navigate('/patients/new')}
              className="w-full py-2.5 rounded-2xl border border-[#C8E2F4] text-[#3884BD] hover:bg-[#EBF4FA] font-bold text-sm flex items-center justify-center space-x-2 rtl:space-x-reverse transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>{t.navAddPatient}</span>
            </button>
          </div>
        </div>

        {/* Recent Consultations */}
        <div className="bg-white rounded-3xl border border-[#ECE6DC] p-6 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-[#F0EBE1]">
              <h2 className="text-lg font-bold text-slate-900 flex items-center space-x-2 rtl:space-x-reverse">
                <Clock className="w-5 h-5 text-[#F77D9E]" />
                <span>{t.dashRecentVisitsTitle}</span>
              </h2>
              <button
                onClick={() => navigate('/patients')}
                className="text-xs font-bold text-[#F77D9E] hover:text-[#E35C83] flex items-center space-x-1 rtl:space-x-reverse"
              >
                <span>{t.viewAll}</span>
                <ArrowIcon className="w-3.5 h-3.5" />
              </button>
            </div>

            {(!summary?.recentVisits || summary.recentVisits.length === 0) ? (
              <p className="text-slate-400 text-sm py-6 text-center">{t.dashNoVisits}</p>
            ) : (
              <div className="space-y-3">
                {summary.recentVisits.map((visit) => (
                  <div
                    key={visit.id}
                    onClick={() => navigate(`/visits/${visit.id}`)}
                    className="p-3.5 rounded-2xl border border-[#ECE6DC] bg-[#FAF7F2]/60 hover:bg-[#FDF2F5]/60 hover:border-[#F9CAD7] cursor-pointer transition-colors flex items-center justify-between"
                  >
                    <div>
                      <div className="flex items-center space-x-2 rtl:space-x-reverse">
                        <span className="font-bold text-slate-900 text-sm">{visit.patientName}</span>
                        <span className="font-mono text-xs text-slate-500 bg-white border border-[#ECE6DC] px-1.5 py-0.5 rounded-md">
                          {visit.patientCode}
                        </span>
                      </div>
                      {visit.notes && (
                        <p className="text-xs text-slate-600 mt-1 line-clamp-1">{visit.notes}</p>
                      )}
                    </div>
                    <div className="text-start flex-shrink-0 ms-3">
                      <span className="text-xs font-semibold text-slate-500">
                        {new Date(visit.visitDate).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="mt-4 pt-3 border-t border-[#F0EBE1] text-xs text-slate-400 text-center font-medium">
            {t.dashTapConsultationHint}
          </div>
        </div>
      </div>
    </div>
  );
};
