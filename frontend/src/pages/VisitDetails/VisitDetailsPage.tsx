import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, ZoomIn, X, ChevronLeft, ChevronRight, FileImage } from 'lucide-react';
import api from '../../services/api';
import type { Visit } from '../../types';

export const VisitDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [visit, setVisit] = useState<Visit | null>(null);
  const [_loading, setLoading] = useState(true);
  const [selectedImageIndex, setSelectedImageIndex] = useState<number | null>(null);

  useEffect(() => {
    const fetchVisit = async () => {
      try {
        const response = await api.get<Visit>(`/api/visits/${id}`);
        setVisit(response.data);
      } catch (err) {
        // Will be populated in Sprint 3
      } finally {
        setLoading(false);
      }
    };
    if (id) fetchVisit();
  }, [id]);

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Page Header */}
      <div className="flex items-center space-x-3">
        <button
          onClick={() => navigate(-1)}
          className="p-2.5 rounded-xl bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Consultation Details
          </h1>
          <p className="text-sm text-slate-500">
            Visit Date: {visit ? new Date(visit.visitDate).toLocaleString() : 'Loading...'}
          </p>
        </div>
      </div>

      {/* Visit Metadata & Clinical Notes */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Patient File</span>
            <p className="text-lg font-bold text-slate-800">{visit?.patientName || 'Patient Record'}</p>
          </div>
          <div className="text-right">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Recorded On</span>
            <p className="text-sm font-medium text-slate-700">
              {visit?.createdAt ? new Date(visit.createdAt).toLocaleDateString() : '—'}
            </p>
          </div>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-slate-700 mb-2">Doctor's Consultation Notes:</h3>
          <p className="text-base text-slate-800 bg-slate-50 p-4 rounded-xl border border-slate-200 whitespace-pre-wrap">
            {visit?.notes || 'No specific notes recorded for this consultation.'}
          </p>
        </div>
      </div>

      {/* Attached Prescription Images Gallery */}
      <div className="space-y-4">
        <h3 className="text-lg font-bold text-slate-900 flex items-center space-x-2">
          <FileImage className="w-5 h-5 text-sky-600" />
          <span>Attached Prescription Photographs ({visit?.attachments?.length || 0})</span>
        </h3>

        {(!visit?.attachments || visit.attachments.length === 0) ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-slate-400">
            No prescription images stored for this visit.
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {visit.attachments.map((att, idx) => (
              <div
                key={att.id}
                onClick={() => setSelectedImageIndex(idx)}
                className="group relative aspect-square bg-slate-100 rounded-2xl overflow-hidden border border-slate-200 shadow-xs cursor-pointer hover:border-sky-400 transition-all"
              >
                <img
                  src={att.viewUrl || `/api/attachments/${att.id}`}
                  alt={att.originalFileName}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                />
                <div className="absolute inset-0 bg-slate-900/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white">
                  <ZoomIn className="w-8 h-8" />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Fullscreen Lightbox / Zoom Viewer (Sprint 3) */}
      {selectedImageIndex !== null && visit?.attachments && (
        <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex flex-col justify-between p-4">
          <div className="flex items-center justify-between text-white">
            <span className="text-sm font-medium">
              Image {selectedImageIndex + 1} of {visit.attachments.length}
            </span>
            <button
              onClick={() => setSelectedImageIndex(null)}
              className="p-2 rounded-xl bg-white/20 hover:bg-white/30 text-white"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          <div className="flex-1 flex items-center justify-center p-4">
            <img
              src={visit.attachments[selectedImageIndex].viewUrl || `/api/attachments/${visit.attachments[selectedImageIndex].id}`}
              alt="Prescription Full View"
              className="max-h-full max-w-full object-contain rounded-lg"
            />
          </div>

          <div className="flex items-center justify-center space-x-6 pb-4">
            <button
              disabled={selectedImageIndex === 0}
              onClick={() => setSelectedImageIndex((prev) => (prev !== null && prev > 0 ? prev - 1 : prev))}
              className="p-3 rounded-full bg-white/20 hover:bg-white/30 text-white disabled:opacity-30"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
            <button
              disabled={selectedImageIndex === visit.attachments.length - 1}
              onClick={() => setSelectedImageIndex((prev) => (prev !== null && prev < visit.attachments.length - 1 ? prev + 1 : prev))}
              className="p-3 rounded-full bg-white/20 hover:bg-white/30 text-white disabled:opacity-30"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
