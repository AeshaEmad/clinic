import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Search, UserPlus, Phone, Calendar, ArrowRight, ArrowLeft, Inbox, Heart } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import api from '../../services/api';
import type { Patient } from '../../types';

export const PatientsPage: React.FC = () => {
  const navigate = useNavigate();
  const { t, isRTL } = useLanguage();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialSearch = searchParams.get('search') || '';

  const [patients, setPatients] = useState<Patient[]>([]);
  const [searchTerm, setSearchTerm] = useState(initialSearch);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPatients(initialSearch);
  }, [initialSearch]);

  const fetchPatients = async (query = '') => {
    setLoading(true);
    try {
      const response = await api.get<Patient[]>('/api/patients', {
        params: { search: query },
      });
      setPatients(response.data);
    } catch (err) {
      setPatients([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchParams(searchTerm ? { search: searchTerm } : {});
    fetchPatients(searchTerm);
  };

  const ArrowIcon = isRTL ? ArrowLeft : ArrowRight;

  return (
    <div className="space-y-6 pb-12">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-6 rounded-3xl border border-[#ECE6DC] shadow-xs">
        <div>
          <div className="flex items-center space-x-2 rtl:space-x-reverse mb-1">
            <Heart className="w-5 h-5 fill-[#F77D9E] text-[#F77D9E]" />
            <h1 className="text-2xl font-bold text-slate-900">{t.patientsTitle}</h1>
          </div>
          <p className="text-sm text-slate-500">{t.patientsSubtitle}</p>
        </div>
        <button
          onClick={() => navigate('/patients/new')}
          className="flex items-center space-x-2 rtl:space-x-reverse bg-[#4D9AD1] hover:bg-[#3884BD] text-white font-semibold px-5 py-2.5 rounded-2xl shadow-xs transition-colors self-start sm:self-auto"
        >
          <UserPlus className="w-4 h-4" />
          <span>{t.newPatientBtn}</span>
        </button>
      </div>

      {/* Search Bar */}
      <div className="bg-white p-4 rounded-3xl border border-[#ECE6DC] shadow-xs">
        <form onSubmit={handleSearchSubmit} className="relative">
          <Search className="w-5 h-5 absolute left-4 rtl:left-auto rtl:right-4 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder={t.patientsSearchPlaceholder}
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

      {/* Patient List State */}
      {loading ? (
        <div className="bg-white rounded-3xl border border-[#ECE6DC] p-12 text-center">
          <div className="inline-block w-8 h-8 border-3 border-[#4D9AD1] border-t-transparent rounded-full animate-spin mb-3" />
          <p className="text-slate-500 text-sm font-semibold">{t.patientsLoading}</p>
        </div>
      ) : patients.length === 0 ? (
        <div className="bg-white rounded-3xl border border-[#ECE6DC] p-12 text-center max-w-lg mx-auto">
          <div className="w-16 h-16 bg-[#FAF7F2] rounded-2xl flex items-center justify-center mx-auto mb-4 text-slate-400 border border-[#ECE6DC]">
            <Inbox className="w-8 h-8 text-[#4D9AD1]" />
          </div>
          <h3 className="text-lg font-bold text-slate-800">{t.patientsNotFoundTitle}</h3>
          <p className="text-slate-500 text-sm mt-1 mb-6">
            {searchTerm
              ? t.patientsNotFoundQuery(searchTerm)
              : t.patientsNotFoundEmpty}
          </p>
          <button
            onClick={() => navigate('/patients/new')}
            className="inline-flex items-center space-x-2 rtl:space-x-reverse bg-[#4D9AD1] hover:bg-[#3884BD] text-white font-semibold px-5 py-2.5 rounded-2xl shadow-xs transition-colors"
          >
            <UserPlus className="w-4 h-4" />
            <span>{t.patientsRegisterFirst}</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {patients.map((patient) => (
            <div
              key={patient.id}
              onClick={() => navigate(`/patients/${patient.id}`)}
              className="bg-white p-5 rounded-3xl border border-[#ECE6DC] shadow-xs hover:shadow-md hover:border-[#C8E2F4] transition-all cursor-pointer flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="font-mono text-xs font-bold px-2.5 py-1 bg-[#EBF4FA] text-[#3884BD] rounded-lg border border-[#C8E2F4]">
                    {patient.patientCode}
                  </span>
                  {patient.gender && (
                    <span className="text-xs font-semibold text-slate-600 bg-[#FAF7F2] border border-[#ECE6DC] px-2.5 py-0.5 rounded-full">
                      {patient.gender === 'Male' ? t.addPatientGenderMale : patient.gender === 'Female' ? t.addPatientGenderFemale : patient.gender}
                    </span>
                  )}
                </div>
                <h3 className="text-lg font-bold text-slate-900 hover:text-[#4D9AD1] transition-colors">
                  {patient.fullName}
                </h3>
                {patient.phoneNumber && (
                  <div className="flex items-center text-sm text-slate-600 mt-2 space-x-2 rtl:space-x-reverse">
                    <Phone className="w-4 h-4 text-slate-400" />
                    <span>{patient.phoneNumber}</span>
                  </div>
                )}
                {patient.lastVisitDate && (
                  <div className="flex items-center text-xs text-slate-500 mt-1 space-x-2 rtl:space-x-reverse">
                    <Calendar className="w-3.5 h-3.5 text-slate-400" />
                    <span>{t.patientsLastVisit} {new Date(patient.lastVisitDate).toLocaleDateString()}</span>
                  </div>
                )}
              </div>

              <div className="pt-4 mt-4 border-t border-[#F0EBE1] flex items-center justify-between text-[#4D9AD1] text-sm font-bold">
                <span>{t.patientsViewProfileAndVisits}</span>
                <ArrowIcon className="w-4 h-4" />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
