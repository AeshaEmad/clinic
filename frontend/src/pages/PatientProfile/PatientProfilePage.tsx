import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Plus, Clock, FileImage, Edit3 } from 'lucide-react';
import api from '../../services/api';
import type { Patient, Visit } from '../../types';

export const PatientProfilePage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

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
        // Will be populated in Sprint 2
      } finally {
        setLoading(false);
      }
    };
    if (id) fetchPatientData();
  }, [id]);

  return (
    <div className="space-y-6">
      {/* Navigation header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <button
            onClick={() => navigate('/patients')}
            className="p-2.5 rounded-xl bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              {patient?.fullName || `Patient #${id}`}
            </h1>
            <p className="text-sm text-slate-500">
              Patient Code: <span className="font-mono font-semibold text-sky-700">{patient?.patientCode || 'PAT-0000'}</span>
            </p>
          </div>
        </div>

        <button
          onClick={() => navigate(`/patients/${id}/visits/new`)}
          className="flex items-center space-x-2 bg-sky-600 hover:bg-sky-700 text-white font-medium px-5 py-2.5 rounded-xl shadow-xs transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>New Visit</span>
        </button>
      </div>

      {/* Patient Information Card */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6">
        <h2 className="text-lg font-bold text-slate-900 mb-4 pb-3 border-b border-slate-100 flex items-center justify-between">
          <span>Patient Information</span>
          <button
            onClick={() => alert('Edit patient profile will be enabled in Sprint 2')}
            className="text-xs font-semibold text-sky-600 hover:text-sky-700 flex items-center space-x-1"
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>Edit Information</span>
          </button>
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div>
            <span className="text-xs font-medium text-slate-400 uppercase tracking-wider">Full Name</span>
            <p className="text-base font-semibold text-slate-800 mt-1">{patient?.fullName || '—'}</p>
          </div>
          <div>
            <span className="text-xs font-medium text-slate-400 uppercase tracking-wider">Phone Number</span>
            <p className="text-base font-semibold text-slate-800 mt-1">{patient?.phoneNumber || '—'}</p>
          </div>
          <div>
            <span className="text-xs font-medium text-slate-400 uppercase tracking-wider">Gender</span>
            <p className="text-base font-semibold text-slate-800 mt-1">{patient?.gender || '—'}</p>
          </div>
          <div>
            <span className="text-xs font-medium text-slate-400 uppercase tracking-wider">Date of Birth</span>
            <p className="text-base font-semibold text-slate-800 mt-1">
              {patient?.dateOfBirth ? new Date(patient.dateOfBirth).toLocaleDateString() : '—'}
            </p>
          </div>
        </div>

        {patient?.notes && (
          <div className="mt-6 pt-4 border-t border-slate-100">
            <span className="text-xs font-medium text-slate-400 uppercase tracking-wider">Clinical Notes</span>
            <p className="text-sm text-slate-700 mt-1 whitespace-pre-wrap">{patient.notes}</p>
          </div>
        )}
      </div>

      {/* Visit History Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-900">Visit History</h2>
          <span className="text-sm text-slate-500 font-medium">
            {visits.length} {visits.length === 1 ? 'consultation' : 'consultations'} recorded
          </span>
        </div>

        {visits.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center">
            <Clock className="w-10 h-10 text-slate-300 mx-auto mb-2" />
            <p className="text-base font-semibold text-slate-700">No visits recorded yet</p>
            <p className="text-sm text-slate-400 mt-1 mb-4">
              Start by recording this patient's first medical consultation and prescription photos.
            </p>
            <button
              onClick={() => navigate(`/patients/${id}/visits/new`)}
              className="inline-flex items-center space-x-2 bg-sky-600 hover:bg-sky-700 text-white font-medium px-4 py-2 rounded-xl text-sm transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Record First Visit</span>
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {visits.map((visit) => (
              <div
                key={visit.id}
                onClick={() => navigate(`/visits/${visit.id}`)}
                className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs hover:border-sky-300 transition-all cursor-pointer flex items-center justify-between"
              >
                <div>
                  <div className="flex items-center space-x-3">
                    <span className="font-semibold text-slate-900">
                      {new Date(visit.visitDate).toLocaleDateString()}
                    </span>
                    <span className="text-xs text-slate-400">
                      {new Date(visit.visitDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  {visit.notes && <p className="text-sm text-slate-600 mt-1 line-clamp-1">{visit.notes}</p>}
                </div>
                <div className="flex items-center space-x-2 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-lg text-slate-700 text-xs font-semibold">
                  <FileImage className="w-4 h-4 text-sky-600" />
                  <span>{visit.attachments?.length || visit.attachmentCount || 0} images</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
