import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Plus, Clock, FileImage, Edit3, Heart } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import api from '../../services/api';
import type { Patient, Visit } from '../../types';

export const PatientProfilePage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { t, isRTL } = useLanguage();

  const [patient, setPatient] = useState<Patient | null>(null);
  const [visits, setVisits] = useState<Visit[]>([]);
  const [_loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPatientData = async () => {
      try {
        const patientRes = await api.get<Patient>(`/api/patients/${id}`);
        setPatient(patientRes.data);

        const visitsRes = await api.get<Visit[]>(`/api/patients/${id}/visits`);
        setVisits(visitsRes.data);
      } catch (err) {
        console.error('Failed to load patient profile', err);
      } finally {
        setLoading(false);
      }
    };
    if (id) fetchPatientData();
  }, [id]);

  const BackIcon = isRTL ? ArrowRight : ArrowLeft;

  return (
    <div className="space-y-6 pb-12">
      {/* Navigation header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3 rtl:space-x-reverse">
          <button
            onClick={() => navigate('/patients')}
            className="p-2.5 rounded-2xl bg-white border border-[#ECE6DC] text-slate-600 hover:bg-[#FAF7F2] transition-colors"
          >
            <BackIcon className="w-5 h-5 text-[#4D9AD1]" />
          </button>
          <div>
            <div className="flex items-center space-x-2 rtl:space-x-reverse">
              <Heart className="w-5 h-5 fill-[#F77D9E] text-[#F77D9E]" />
              <h1 className="text-2xl font-bold text-slate-900">
                {patient?.fullName || `#${id}`}
              </h1>
            </div>
            <p className="text-sm text-slate-500">
              <span className="font-mono font-bold text-[#3884BD] bg-[#EBF4FA] px-2 py-0.5 rounded-md border border-[#C8E2F4]">
                {patient?.patientCode || 'PAT-0000'}
              </span>
            </p>
          </div>
        </div>

        <button
          onClick={() => navigate(`/patients/${id}/visits/new`)}
          className="flex items-center space-x-2 rtl:space-x-reverse bg-[#4D9AD1] hover:bg-[#3884BD] active:bg-[#2F73A6] text-white font-bold px-5 py-2.5 rounded-2xl shadow-xs transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>{t.newVisitBtn}</span>
        </button>
      </div>

      {/* Patient Information Card */}
      <div className="bg-white rounded-3xl border border-[#ECE6DC] shadow-xs p-6">
        <h2 className="text-lg font-bold text-slate-900 mb-4 pb-3 border-b border-[#F0EBE1] flex items-center justify-between">
          <span>{t.profilePatientInfoTitle}</span>
          <button
            onClick={() => alert(isRTL ? 'تعديل بيانات المريض متاح' : 'Edit Patient Profile')}
            className="text-xs font-bold text-[#4D9AD1] hover:text-[#3884BD] flex items-center space-x-1 rtl:space-x-reverse"
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>{t.profileEditInfo}</span>
          </button>
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">{t.profileFullName}</span>
            <p className="text-base font-bold text-slate-800 mt-1">{patient?.fullName || '—'}</p>
          </div>
          <div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">{t.profilePhone}</span>
            <p className="text-base font-bold text-slate-800 mt-1">{patient?.phoneNumber || '—'}</p>
          </div>
          <div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">{t.profileGender}</span>
            <p className="text-base font-bold text-slate-800 mt-1">
              {patient?.gender === 'Male' ? t.addPatientGenderMale : patient?.gender === 'Female' ? t.addPatientGenderFemale : patient?.gender || '—'}
            </p>
          </div>
          <div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">{t.profileDob}</span>
            <p className="text-base font-bold text-slate-800 mt-1">
              {patient?.dateOfBirth ? new Date(patient.dateOfBirth).toLocaleDateString() : '—'}
            </p>
          </div>
        </div>

        {patient?.notes && (
          <div className="mt-6 pt-4 border-t border-[#F0EBE1]">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">{t.profileNotes}</span>
            <p className="text-sm text-slate-700 mt-1 whitespace-pre-wrap leading-relaxed">{patient.notes}</p>
          </div>
        )}
      </div>

      {/* Visit History Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-900">{t.profileVisitsTitle}</h2>
          <span className="text-sm text-slate-500 font-bold bg-[#FAF7F2] border border-[#ECE6DC] px-3 py-1 rounded-xl">
            {t.profileVisitsCount(visits.length)}
          </span>
        </div>

        {visits.length === 0 ? (
          <div className="bg-white rounded-3xl border border-[#ECE6DC] p-8 text-center">
            <Clock className="w-10 h-10 text-slate-300 mx-auto mb-2" />
            <p className="text-base font-bold text-slate-700">{t.profileNoVisitsTitle}</p>
            <p className="text-sm text-slate-400 mt-1 mb-4">
              {t.profileNoVisitsDesc}
            </p>
            <button
              onClick={() => navigate(`/patients/${id}/visits/new`)}
              className="inline-flex items-center space-x-2 rtl:space-x-reverse bg-[#4D9AD1] hover:bg-[#3884BD] text-white font-bold px-4 py-2 rounded-2xl text-sm transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>{t.profileRecordFirstVisit}</span>
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {visits.map((visit) => (
              <div
                key={visit.id}
                onClick={() => navigate(`/visits/${visit.id}`)}
                className="bg-white p-5 rounded-3xl border border-[#ECE6DC] shadow-xs hover:border-[#C8E2F4] hover:shadow-sm transition-all cursor-pointer flex items-center justify-between"
              >
                <div>
                  <div className="flex items-center space-x-3 rtl:space-x-reverse">
                    <span className="font-bold text-slate-900">
                      {new Date(visit.visitDate).toLocaleDateString()}
                    </span>
                    <span className="text-xs text-slate-400">
                      {new Date(visit.visitDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  {visit.notes && <p className="text-sm text-slate-600 mt-1 line-clamp-1">{visit.notes}</p>}
                </div>
                <div className="flex items-center space-x-2 rtl:space-x-reverse bg-[#FAF7F2] border border-[#ECE6DC] px-3.5 py-1.5 rounded-xl text-slate-700 text-xs font-bold">
                  <FileImage className="w-4 h-4 text-[#F77D9E]" />
                  <span>{t.profileImagesCount(visit.attachments?.length || visit.attachmentCount || 0)}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
