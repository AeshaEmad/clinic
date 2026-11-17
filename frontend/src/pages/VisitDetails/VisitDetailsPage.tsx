import React, { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  ZoomIn,
  ZoomOut,
  X,
  ChevronLeft,
  ChevronRight,
  FileImage,
  RotateCcw,
  Calendar,
  Clock,
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import api from '../../services/api';
import type { Visit } from '../../types';

export const VisitDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { t, isRTL } = useLanguage();

  const [visit, setVisit] = useState<Visit | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fullscreen Viewer State
  const [selectedImageIndex, setSelectedImageIndex] = useState<number | null>(null);
  const [zoomLevel, setZoomLevel] = useState<number>(1);

  const fetchVisit = useCallback(async () => {
    try {
      setLoading(true);
      const response = await api.get<Visit>(`/api/visits/${id}`);
      setVisit(response.data);
    } catch (err: any) {
      console.error('Failed to fetch visit details', err);
      setError(err.response?.data?.message || (isRTL ? 'سجل الاستشارة غير موجود.' : 'Consultation record not found.'));
    } finally {
      setLoading(false);
    }
  }, [id, isRTL]);

  useEffect(() => {
    if (id) fetchVisit();
  }, [id, fetchVisit]);

  // Reset zoom when navigating between photos
  useEffect(() => {
    setZoomLevel(1);
  }, [selectedImageIndex]);

  // Keyboard navigation for image lightbox
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (selectedImageIndex === null || !visit?.attachments) return;

      if (e.key === 'Escape') {
        setSelectedImageIndex(null);
      } else if (e.key === 'ArrowLeft' && selectedImageIndex > 0) {
        setSelectedImageIndex((prev) => (prev !== null && prev > 0 ? prev - 1 : prev));
      } else if (e.key === 'ArrowRight' && selectedImageIndex < visit.attachments.length - 1) {
        setSelectedImageIndex((prev) => (prev !== null && prev < visit.attachments.length - 1 ? prev + 1 : prev));
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedImageIndex, visit]);

  const handleZoomIn = () => setZoomLevel((prev) => Math.min(prev + 0.5, 4));
  const handleZoomOut = () => setZoomLevel((prev) => Math.max(prev - 0.5, 0.75));
  const handleResetZoom = () => setZoomLevel(1);

  const getAttachmentUrl = (attachmentId: number) => {
    const apiBase = api.defaults.baseURL || 'http://localhost:5223';
    return `${apiBase}/api/attachments/${attachmentId}`;
  };

  const BackIcon = isRTL ? ArrowRight : ArrowLeft;
  const PrevIcon = isRTL ? ChevronRight : ChevronLeft;
  const NextIcon = isRTL ? ChevronLeft : ChevronRight;

  if (loading) {
    return (
      <div className="bg-white rounded-3xl border border-[#ECE6DC] p-16 text-center max-w-lg mx-auto">
        <div className="w-10 h-10 border-3 border-[#4D9AD1] border-t-transparent rounded-full animate-spin mx-auto mb-3" />
        <p className="text-slate-500 font-bold">{t.loading}</p>
      </div>
    );
  }

  if (error || !visit) {
    return (
      <div className="bg-white rounded-3xl border border-rose-200 p-8 text-center max-w-lg mx-auto space-y-4">
        <p className="text-rose-600 font-bold">{error || (isRTL ? 'الاستشارة غير موجودة.' : 'Consultation not found.')}</p>
        <button
          onClick={() => navigate('/patients')}
          className="px-5 py-2.5 bg-[#FAF7F2] border border-[#ECE6DC] hover:bg-[#EBF4FA] text-slate-700 font-bold text-sm rounded-2xl transition-colors"
        >
          {t.navPatients}
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-12">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3 rtl:space-x-reverse">
          <button
            onClick={() => navigate(`/patients/${visit.patientId}`)}
            className="p-2.5 rounded-2xl bg-white border border-[#ECE6DC] text-slate-600 hover:bg-[#FAF7F2] transition-colors"
            title={t.back}
          >
            <BackIcon className="w-5 h-5 text-[#4D9AD1]" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">{t.visitDetailsTitle}</h1>
            <p className="text-sm text-slate-500 flex items-center space-x-2 rtl:space-x-reverse mt-0.5">
              <span>{t.visitDetailsPatient}</span>
              <span className="font-bold text-[#3884BD]">{visit.patientName}</span>
              <span className="font-mono text-xs bg-[#EBF4FA] border border-[#C8E2F4] text-[#3884BD] px-1.5 py-0.5 rounded">
                {visit.patientCode}
              </span>
            </p>
          </div>
        </div>

        <button
          onClick={() => navigate(`/patients/${visit.patientId}`)}
          className="hidden sm:inline-flex items-center space-x-2 rtl:space-x-reverse px-4 py-2 border border-[#ECE6DC] bg-white rounded-2xl text-sm font-bold text-slate-700 hover:bg-[#FAF7F2] transition-colors"
        >
          <span>{t.visitDetailsViewProfileBtn}</span>
        </button>
      </div>

      {/* Visit Metadata & Clinical Notes */}
      <div className="bg-white rounded-3xl border border-[#ECE6DC] p-6 shadow-xs space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pb-4 border-b border-[#F0EBE1]">
          <div className="flex items-center space-x-3 rtl:space-x-reverse">
            <div className="w-11 h-11 rounded-2xl bg-[#EBF4FA] text-[#4D9AD1] border border-[#C8E2F4] flex items-center justify-center flex-shrink-0">
              <Calendar className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">{t.visitDetailsDate}</span>
              <p className="text-sm font-bold text-slate-800">
                {new Date(visit.visitDate).toLocaleDateString(undefined, {
                  weekday: 'short',
                  year: 'numeric',
                  month: 'short',
                  day: 'numeric',
                })}
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-3 rtl:space-x-reverse">
            <div className="w-11 h-11 rounded-2xl bg-[#FDF2F5] text-[#F77D9E] border border-[#F9CAD7] flex items-center justify-center flex-shrink-0">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">{t.visitDetailsTime}</span>
              <p className="text-sm font-bold text-slate-800">
                {new Date(visit.visitDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-3 rtl:space-x-reverse">
            <div className="w-11 h-11 rounded-2xl bg-[#FEF9EB] text-[#C98B08] border border-[#FCE6A4] flex items-center justify-center flex-shrink-0">
              <FileImage className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">{t.visitDetailsPrescriptionsCount}</span>
              <p className="text-sm font-bold text-slate-800">
                {visit.attachments?.length || 0}
              </p>
            </div>
          </div>
        </div>

        <div>
          <h3 className="text-sm font-bold text-slate-800 mb-2">{t.visitDetailsNotesTitle}</h3>
          <p className="text-base text-slate-800 bg-[#FAF7F2]/60 p-4 rounded-2xl border border-[#ECE6DC] whitespace-pre-wrap leading-relaxed">
            {visit.notes || t.visitDetailsNoNotes}
          </p>
        </div>
      </div>

      {/* Attached Prescription Images Gallery */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-slate-900 flex items-center space-x-2 rtl:space-x-reverse">
            <FileImage className="w-5 h-5 text-[#F77D9E]" />
            <span>{t.visitDetailsPhotosTitle} ({visit.attachments?.length || 0})</span>
          </h3>
          <span className="text-xs text-slate-500 font-bold">{t.visitDetailsTapToZoom}</span>
        </div>

        {(!visit.attachments || visit.attachments.length === 0) ? (
          <div className="bg-white rounded-3xl border border-[#ECE6DC] p-8 text-center text-slate-400">
            {t.visitDetailsNoPhotos}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {visit.attachments.map((att, idx) => {
              const url = getAttachmentUrl(att.id);
              return (
                <div
                  key={att.id}
                  onClick={() => setSelectedImageIndex(idx)}
                  className="group relative aspect-square bg-slate-100 rounded-3xl overflow-hidden border border-[#ECE6DC] shadow-xs cursor-pointer hover:border-[#4D9AD1] hover:shadow-md transition-all"
                >
                  <img
                    src={url}
                    alt={att.originalFileName}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                    loading="lazy"
                  />
                  <div className="absolute top-2 left-2 rtl:left-auto rtl:right-2 bg-slate-900/60 text-white text-xs font-bold px-2 py-0.5 rounded-md backdrop-blur-xs">
                    #{idx + 1}
                  </div>
                  <div className="absolute inset-0 bg-slate-900/40 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center text-white">
                    <ZoomIn className="w-8 h-8 mb-1" />
                    <span className="text-xs font-bold">{t.visitDetailsInspect}</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Fullscreen Prescription Lightbox Viewer with Zoom and Navigation */}
      {selectedImageIndex !== null && visit.attachments && (
        <div className="fixed inset-0 z-50 bg-black/95 backdrop-blur-md flex flex-col justify-between p-4 select-none" dir="ltr">
          {/* Top Control Bar */}
          <div className="flex items-center justify-between text-white border-b border-white/10 pb-3">
            <div className="flex items-center space-x-3">
              <span className="font-bold text-sm">
                {t.visitDetailsLightboxTitle(selectedImageIndex + 1, visit.attachments.length)}
              </span>
              <span className="text-xs text-slate-400 hidden sm:inline">
                ({visit.attachments[selectedImageIndex].originalFileName})
              </span>
            </div>

            {/* Zoom & Exit Controls */}
            <div className="flex items-center space-x-2">
              <button
                type="button"
                onClick={handleZoomIn}
                className="p-2.5 rounded-2xl bg-white/15 hover:bg-white/25 active:bg-white/30 text-white transition-colors"
                title="Zoom In"
              >
                <ZoomIn className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={handleZoomOut}
                className="p-2.5 rounded-2xl bg-white/15 hover:bg-white/25 active:bg-white/30 text-white transition-colors"
                title="Zoom Out"
              >
                <ZoomOut className="w-5 h-5" />
              </button>
              {zoomLevel !== 1 && (
                <button
                  type="button"
                  onClick={handleResetZoom}
                  className="p-2.5 rounded-2xl bg-white/15 hover:bg-white/25 active:bg-white/30 text-white transition-colors flex items-center space-x-1 text-xs"
                  title={t.visitDetailsResetZoom}
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>{Math.round(zoomLevel * 100)}%</span>
                </button>
              )}
              <div className="w-px h-6 bg-white/20 mx-1" />
              <button
                type="button"
                onClick={() => setSelectedImageIndex(null)}
                className="p-2.5 rounded-2xl bg-rose-600/80 hover:bg-rose-600 text-white transition-colors"
                title={t.close}
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Centered Zoomable Image Display */}
          <div className="flex-1 flex items-center justify-center p-2 sm:p-4 overflow-auto">
            <img
              src={getAttachmentUrl(visit.attachments[selectedImageIndex].id)}
              alt="Prescription Full Resolution"
              style={{
                transform: `scale(${zoomLevel})`,
                transition: 'transform 0.15s ease-out',
                cursor: zoomLevel > 1 ? 'grab' : 'zoom-in',
              }}
              onClick={() => {
                if (zoomLevel === 1) handleZoomIn();
                else handleResetZoom();
              }}
              className="max-h-[80vh] max-w-[90vw] object-contain rounded-lg shadow-2xl origin-center"
            />
          </div>

          {/* Bottom Bar: Prev / Next Navigation */}
          <div className="flex items-center justify-between text-white pt-2 border-t border-white/10">
            <button
              disabled={selectedImageIndex === 0}
              onClick={() => setSelectedImageIndex((prev) => (prev !== null && prev > 0 ? prev - 1 : prev))}
              className="flex items-center space-x-2 px-4 py-2.5 rounded-2xl bg-white/15 hover:bg-white/25 text-white disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            >
              <PrevIcon className="w-5 h-5" />
              <span className="hidden sm:inline">{t.visitDetailsPrevBtn}</span>
            </button>

            <span className="text-xs text-slate-400">
              {t.visitDetailsKeyboardHint}
            </span>

            <button
              disabled={selectedImageIndex === visit.attachments.length - 1}
              onClick={() => setSelectedImageIndex((prev) => (prev !== null && prev < visit.attachments.length - 1 ? prev + 1 : prev))}
              className="flex items-center space-x-2 px-4 py-2.5 rounded-2xl bg-white/15 hover:bg-white/25 text-white disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            >
              <span className="hidden sm:inline">{t.visitDetailsNextBtn}</span>
              <NextIcon className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
