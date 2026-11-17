import React, { useEffect, useState } from 'react';
import { Users, CalendarCheck, UserPlus, Search, Activity, ArrowRight, Clock, Plus, Phone, Heart } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import type { DashboardSummary } from '../../types';

export const DashboardPage: React.FC = () => {
  const navigate = useNavigate();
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

  return (
    <div className="space-y-6">
      {/* Top Banner / Welcome Header with Logo Accents */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-6 rounded-3xl border border-[#ECE6DC] shadow-xs">
        <div>
          <div className="flex items-center space-x-2 mb-1">
            <Heart className="w-5 h-5 fill-[#F77D9E] text-[#F77D9E]" />
            <h1 className="text-2xl font-bold text-slate-900">عيادة قلوب صغيرة</h1>
          </div>
          <p className="text-sm text-slate-500">
            أرشيف ومذكرات المرضى، والاستشارات الطبية، والروشتات السابقة.
          </p>
        </div>
        <div className="flex items-center space-x-3">
          <button
            onClick={() => navigate('/patients/new')}
            className="flex items-center space-x-2 bg-[#4D9AD1] hover:bg-[#3884BD] active:bg-[#2F73A6] text-white font-semibold px-5 py-2.5 rounded-2xl shadow-xs transition-colors"
          >
            <UserPlus className="w-4 h-4" />
            <span>مريض جديد (New Patient)</span>
          </button>
        </div>
      </div>

      {/* Quick Search Patient Input */}
      <div className="bg-white p-4 rounded-3xl border border-[#ECE6DC] shadow-xs">
        <form onSubmit={handleSearchSubmit} className="relative">
          <Search className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="ابحث باسم المريض أو رقم الهاتف أو كود المريض (مثال: PAT-202611-001)..."
            className="w-full pl-12 pr-28 py-3 bg-[#FAF7F2]/60 border border-[#ECE6DC] rounded-2xl text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#4D9AD1] focus:bg-white text-base transition-colors"
          />
          <button
            type="submit"
            className="absolute right-2 top-1/2 -translate-y-1/2 bg-[#4D9AD1] hover:bg-[#3884BD] text-white text-sm font-semibold px-4 py-2 rounded-xl transition-colors shadow-xs"
          >
            بحث
          </button>
        </form>
      </div>

      {/* Metric Cards Grid Themed with Logo Heart Colors */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Patients - Logo Blue Heart */}
        <div className="bg-white p-5 rounded-3xl border border-[#ECE6DC] shadow-xs flex items-center space-x-4">
          <div className="w-13 h-13 rounded-2xl bg-[#EBF4FA] text-[#4D9AD1] border border-[#C8E2F4] flex items-center justify-center flex-shrink-0">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">إجمالي الأطفال والمرضى</p>
            <p className="text-2xl font-extrabold text-slate-900 mt-1">{summary?.totalPatients ?? 0}</p>
          </div>
        </div>

        {/* Total Visits - Logo Pink Heart */}
        <div className="bg-white p-5 rounded-3xl border border-[#ECE6DC] shadow-xs flex items-center space-x-4">
          <div className="w-13 h-13 rounded-2xl bg-[#FDF2F5] text-[#F77D9E] border border-[#F9CAD7] flex items-center justify-center flex-shrink-0">
            <CalendarCheck className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">إجمالي الاستشارات والزيارات</p>
            <p className="text-2xl font-extrabold text-slate-900 mt-1">{summary?.totalVisits ?? 0}</p>
          </div>
        </div>

        {/* New Patients - Logo Yellow Heart */}
        <div className="bg-white p-5 rounded-3xl border border-[#ECE6DC] shadow-xs flex items-center space-x-4">
          <div className="w-13 h-13 rounded-2xl bg-[#FEF9EB] text-[#C98B08] border border-[#FCE6A4] flex items-center justify-center flex-shrink-0">
            <UserPlus className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">المرضى الجدد هذا الشهر</p>
            <p className="text-2xl font-extrabold text-slate-900 mt-1">{summary?.newPatientsThisMonth ?? 0}</p>
          </div>
        </div>

        {/* Recent Consultations */}
        <div className="bg-white p-5 rounded-3xl border border-[#ECE6DC] shadow-xs flex items-center space-x-4">
          <div className="w-13 h-13 rounded-2xl bg-[#EDF8FD] text-[#3B9EC8] border border-[#BCE1F5] flex items-center justify-center flex-shrink-0">
            <Activity className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">زيارات الأسبوع الأخير</p>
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
              <h2 className="text-lg font-bold text-slate-900 flex items-center space-x-2">
                <Users className="w-5 h-5 text-[#4D9AD1]" />
                <span>أحدث المرضى المسجلين</span>
              </h2>
              <button
                onClick={() => navigate('/patients')}
                className="text-xs font-bold text-[#4D9AD1] hover:text-[#3884BD] flex items-center space-x-1"
              >
                <span>عرض الكل</span>
                <ArrowRight className="w-3.5 h-3.5 mr-0.5" />
              </button>
            </div>

            {(!summary?.recentPatients || summary.recentPatients.length === 0) ? (
              <p className="text-slate-400 text-sm py-6 text-center">لا يوجد مرضى مسجلين حتى الآن.</p>
            ) : (
              <div className="space-y-3">
                {summary.recentPatients.map((patient) => (
                  <div
                    key={patient.id}
                    onClick={() => navigate(`/patients/${patient.id}`)}
                    className="p-3.5 rounded-2xl border border-[#ECE6DC] bg-[#FAF7F2]/60 hover:bg-[#EBF4FA]/60 hover:border-[#C8E2F4] cursor-pointer transition-colors flex items-center justify-between"
                  >
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="font-bold text-slate-900 text-sm">{patient.fullName}</span>
                        <span className="font-mono text-xs text-[#3884BD] bg-[#EBF4FA] px-2 py-0.5 rounded-md border border-[#C8E2F4]">
                          {patient.patientCode}
                        </span>
                      </div>
                      {patient.phoneNumber && (
                        <div className="flex items-center text-xs text-slate-500 mt-1 space-x-1">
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
              className="w-full py-2.5 rounded-2xl border border-[#C8E2F4] text-[#3884BD] hover:bg-[#EBF4FA] font-bold text-sm flex items-center justify-center space-x-2 transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>تسجيل مريض جديد (Register Patient)</span>
            </button>
          </div>
        </div>

        {/* Recent Consultations */}
        <div className="bg-white rounded-3xl border border-[#ECE6DC] p-6 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-[#F0EBE1]">
              <h2 className="text-lg font-bold text-slate-900 flex items-center space-x-2">
                <Clock className="w-5 h-5 text-[#F77D9E]" />
                <span>آخر الاستشارات والروشتات</span>
              </h2>
              <button
                onClick={() => navigate('/patients')}
                className="text-xs font-bold text-[#F77D9E] hover:text-[#E35C83] flex items-center space-x-1"
              >
                <span>تصفح السجلات</span>
                <ArrowRight className="w-3.5 h-3.5 mr-0.5" />
              </button>
            </div>

            {(!summary?.recentVisits || summary.recentVisits.length === 0) ? (
              <p className="text-slate-400 text-sm py-6 text-center">لا توجد استشارات مسجلة حتى الآن.</p>
            ) : (
              <div className="space-y-3">
                {summary.recentVisits.map((visit) => (
                  <div
                    key={visit.id}
                    onClick={() => navigate(`/visits/${visit.id}`)}
                    className="p-3.5 rounded-2xl border border-[#ECE6DC] bg-[#FAF7F2]/60 hover:bg-[#FDF2F5]/60 hover:border-[#F9CAD7] cursor-pointer transition-colors flex items-center justify-between"
                  >
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="font-bold text-slate-900 text-sm">{visit.patientName}</span>
                        <span className="font-mono text-xs text-slate-500 bg-white border border-[#ECE6DC] px-1.5 py-0.5 rounded-md">
                          {visit.patientCode}
                        </span>
                      </div>
                      {visit.notes && (
                        <p className="text-xs text-slate-600 mt-1 line-clamp-1">{visit.notes}</p>
                      )}
                    </div>
                    <div className="text-right flex-shrink-0 ml-3">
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
            اضغط على أي استشارة لعرض الروشتات وملاحظات التشخيص وتكبير الصور.
          </div>
        </div>
      </div>
    </div>
  );
};
