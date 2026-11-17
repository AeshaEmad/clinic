import React, { useEffect, useState } from 'react';
import { Users, CalendarCheck, UserPlus, Search, Activity, ArrowRight, Clock, Plus, Phone } from 'lucide-react';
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
      {/* Top Banner / Welcome Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Clinic Dashboard</h1>
          <p className="text-sm text-slate-500 mt-1">
            Overview of patients, recent consultations, and prescription archives.
          </p>
        </div>
        <div className="flex items-center space-x-3">
          <button
            onClick={() => navigate('/patients/new')}
            className="flex items-center space-x-2 bg-sky-600 hover:bg-sky-700 text-white font-medium px-4 py-2.5 rounded-xl shadow-xs transition-colors"
          >
            <UserPlus className="w-4 h-4" />
            <span>New Patient</span>
          </button>
        </div>
      </div>

      {/* Quick Search Patient Input */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
        <form onSubmit={handleSearchSubmit} className="relative">
          <Search className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search patient by name, phone number, or patient code (e.g. PAT-202611-001)..."
            className="w-full pl-12 pr-28 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:bg-white text-base"
          />
          <button
            type="submit"
            className="absolute right-2 top-1/2 -translate-y-1/2 bg-sky-600 hover:bg-sky-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors"
          >
            Search
          </button>
        </form>
      </div>

      {/* Metric Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center space-x-4">
          <div className="w-12 h-12 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Total Patients</p>
            <p className="text-2xl font-bold text-slate-900 mt-1">{summary?.totalPatients ?? 0}</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center space-x-4">
          <div className="w-12 h-12 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center">
            <CalendarCheck className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Total Visits</p>
            <p className="text-2xl font-bold text-slate-900 mt-1">{summary?.totalVisits ?? 0}</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center space-x-4">
          <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <UserPlus className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">New Patients</p>
            <p className="text-2xl font-bold text-slate-900 mt-1">{summary?.newPatientsThisMonth ?? 0}</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center space-x-4">
          <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <Activity className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Recent Visits</p>
            <p className="text-2xl font-bold text-slate-900 mt-1">{summary?.recentVisitsCount ?? 0}</p>
          </div>
        </div>
      </div>

      {/* Two Column Section: Recently Added Patients & Recent Visits */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recently Added Patients */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100">
              <h2 className="text-lg font-bold text-slate-900 flex items-center space-x-2">
                <Users className="w-5 h-5 text-sky-600" />
                <span>Recently Added Patients</span>
              </h2>
              <button
                onClick={() => navigate('/patients')}
                className="text-xs font-semibold text-sky-600 hover:text-sky-700 flex items-center space-x-1"
              >
                <span>View All</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {(!summary?.recentPatients || summary.recentPatients.length === 0) ? (
              <p className="text-slate-400 text-sm py-4 text-center">No patients registered yet.</p>
            ) : (
              <div className="space-y-3">
                {summary.recentPatients.map((patient) => (
                  <div
                    key={patient.id}
                    onClick={() => navigate(`/patients/${patient.id}`)}
                    className="p-3.5 rounded-xl border border-slate-100 bg-slate-50/60 hover:bg-sky-50/50 hover:border-sky-200 cursor-pointer transition-colors flex items-center justify-between"
                  >
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="font-semibold text-slate-900 text-sm">{patient.fullName}</span>
                        <span className="font-mono text-xs text-sky-700 bg-sky-50 px-2 py-0.5 rounded border border-sky-100">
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
                    <span className="text-xs text-slate-400">
                      {new Date(patient.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100">
            <button
              onClick={() => navigate('/patients/new')}
              className="w-full py-2.5 rounded-xl border border-sky-200 text-sky-700 hover:bg-sky-50 font-semibold text-sm flex items-center justify-center space-x-2 transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Register New Patient</span>
            </button>
          </div>
        </div>

        {/* Recent Consultations */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100">
              <h2 className="text-lg font-bold text-slate-900 flex items-center space-x-2">
                <Clock className="w-5 h-5 text-teal-600" />
                <span>Recent Consultations</span>
              </h2>
              <button
                onClick={() => navigate('/patients')}
                className="text-xs font-semibold text-teal-600 hover:text-teal-700 flex items-center space-x-1"
              >
                <span>Browse Records</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {(!summary?.recentVisits || summary.recentVisits.length === 0) ? (
              <p className="text-slate-400 text-sm py-4 text-center">No consultations recorded yet.</p>
            ) : (
              <div className="space-y-3">
                {summary.recentVisits.map((visit) => (
                  <div
                    key={visit.id}
                    onClick={() => navigate(`/visits/${visit.id}`)}
                    className="p-3.5 rounded-xl border border-slate-100 bg-slate-50/60 hover:bg-teal-50/50 hover:border-teal-200 cursor-pointer transition-colors flex items-center justify-between"
                  >
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="font-semibold text-slate-900 text-sm">{visit.patientName}</span>
                        <span className="font-mono text-xs text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded">
                          {visit.patientCode}
                        </span>
                      </div>
                      {visit.notes && (
                        <p className="text-xs text-slate-600 mt-1 line-clamp-1">{visit.notes}</p>
                      )}
                    </div>
                    <div className="text-right flex-shrink-0 ml-3">
                      <span className="text-xs font-medium text-slate-500">
                        {new Date(visit.visitDate).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 text-xs text-slate-400 text-center">
            Tap any consultation to inspect notes and prescriptions.
          </div>
        </div>
      </div>
    </div>
  );
};
