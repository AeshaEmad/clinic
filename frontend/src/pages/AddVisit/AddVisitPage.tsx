import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Camera as CameraIcon, Image as ImageIcon, ArrowLeft, ArrowRight, Trash2, Save, AlertCircle, RotateCw, Heart } from 'lucide-react';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { Capacitor } from '@capacitor/core';
import { useLanguage } from '../../context/LanguageContext';
import api from '../../services/api';
import type { Patient } from '../../types';
import { compressPrescriptionImage } from '../../utils/imageCompressor';

interface SelectedImageItem {
  id: string;
  file: File;
  previewUrl: string;
  originalSize: number;
}

export const AddVisitPage: React.FC = () => {
  const navigate = useNavigate();
  const { patientId } = useParams<{ patientId: string }>();
  const { t, isRTL } = useLanguage();

  const [patient, setPatient] = useState<Patient | null>(null);
  const [loadingPatient, setLoadingPatient] = useState(true);

  // Visit Metadata
  const [visitDate] = useState(() => new Date());
  const [notes, setNotes] = useState('');

  // Prescription Photos
  const [selectedImages, setSelectedImages] = useState<SelectedImageItem[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number>(0);
  const [error, setError] = useState<string | null>(null);

  const fileInputCameraRef = useRef<HTMLInputElement>(null);
  const fileInputGalleryRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const fetchPatient = async () => {
      try {
        const response = await api.get<Patient>(`/api/patients/${patientId}`);
        setPatient(response.data);
      } catch (err) {
        console.error('Failed to load patient details', err);
        setError(isRTL ? 'تعذر تحميل بيانات المريض. يرجى التحقق من الرقم التعريفي.' : 'Could not load patient details.');
      } finally {
        setLoadingPatient(false);
      }
    };

    if (patientId) {
      fetchPatient();
    }
  }, [patientId, isRTL]);

  useEffect(() => {
    return () => {
      selectedImages.forEach((img) => URL.revokeObjectURL(img.previewUrl));
    };
  }, [selectedImages]);

  const addFilesToSelection = async (newFiles: File[]) => {
    const validExtensions = ['image/jpeg', 'image/png', 'image/webp'];
    const processedItems: SelectedImageItem[] = [];

    for (const file of newFiles) {
      if (!validExtensions.includes(file.type) && !file.name.match(/\.(jpe?g|png|webp)$/i)) {
        continue;
      }

      const compressed = await compressPrescriptionImage(file);
      const previewUrl = URL.createObjectURL(compressed);

      processedItems.push({
        id: Math.random().toString(36).substring(7),
        file: compressed,
        previewUrl,
        originalSize: file.size,
      });
    }

    if (processedItems.length > 0) {
      setSelectedImages((prev) => [...prev, ...processedItems]);
      setError(null);
    }
  };

  const handleTakePhoto = async () => {
    if (Capacitor.isNativePlatform()) {
      try {
        const photo = await Camera.getPhoto({
          quality: 90,
          allowEditing: false,
          resultType: CameraResultType.Uri,
          source: CameraSource.Camera,
        });

        if (photo.webPath) {
          const response = await fetch(photo.webPath);
          const blob = await response.blob();
          const file = new File([blob], `prescription_${Date.now()}.jpg`, { type: 'image/jpeg' });
          await addFilesToSelection([file]);
        }
      } catch (err: any) {
        if (!err.message?.includes('User cancelled')) {
          fileInputCameraRef.current?.click();
        }
      }
    } else {
      fileInputCameraRef.current?.click();
    }
  };

  const handleChooseGallery = async () => {
    if (Capacitor.isNativePlatform()) {
      try {
        const photos = await Camera.pickImages({
          quality: 90,
          limit: 10,
        });

        const files: File[] = [];
        for (const photo of photos.photos) {
          if (photo.webPath) {
            const response = await fetch(photo.webPath);
            const blob = await response.blob();
            files.push(new File([blob], `gallery_${Date.now()}_${files.length}.jpg`, { type: 'image/jpeg' }));
          }
        }
        if (files.length > 0) {
          await addFilesToSelection(files);
        }
      } catch (err: any) {
        if (!err.message?.includes('User cancelled')) {
          fileInputGalleryRef.current?.click();
        }
      }
    } else {
      fileInputGalleryRef.current?.click();
    }
  };

  const handleFileInputChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      await addFilesToSelection(Array.from(e.target.files));
      e.target.value = '';
    }
  };

  const removeImage = (idToRemove: string) => {
    setSelectedImages((prev) => {
      const target = prev.find((i) => i.id === idToRemove);
      if (target) {
        URL.revokeObjectURL(target.previewUrl);
      }
      return prev.filter((i) => i.id !== idToRemove);
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (selectedImages.length === 0) {
      setError(t.addVisitImageReqError);
      return;
    }

    setError(null);
    setIsSubmitting(true);
    setUploadProgress(10);

    try {
      const formData = new FormData();
      formData.append('notes', notes.trim());
      formData.append('visitDate', visitDate.toISOString());

      selectedImages.forEach((img) => {
        formData.append('files', img.file, img.file.name);
      });

      const response = await api.post(`/api/patients/${patientId}/visits`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        onUploadProgress: (progressEvent) => {
          if (progressEvent.total) {
            const percentCompleted = Math.round((progressEvent.loaded * 90) / progressEvent.total);
            setUploadProgress(Math.max(10, percentCompleted));
          }
        },
      });

      setUploadProgress(100);
      const createdVisit = response.data;
      navigate(`/visits/${createdVisit.id}`);
    } catch (err: any) {
      console.error('Failed to create visit', err);
      const msg = err.response?.data?.message || t.addVisitFailedError;
      setError(msg);
      setUploadProgress(0);
    } finally {
      setIsSubmitting(false);
    }
  };

  const BackIcon = isRTL ? ArrowRight : ArrowLeft;

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12">
      <input
        type="file"
        ref={fileInputCameraRef}
        accept="image/jpeg,image/png,image/webp"
        capture="environment"
        onChange={handleFileInputChange}
        className="hidden"
      />
      <input
        type="file"
        ref={fileInputGalleryRef}
        accept="image/jpeg,image/png,image/webp"
        multiple
        onChange={handleFileInputChange}
        className="hidden"
      />

      {/* Header and Back Button */}
      <div className="flex items-center space-x-3 rtl:space-x-reverse">
        <button
          onClick={() => navigate(-1)}
          disabled={isSubmitting}
          className="p-2.5 rounded-2xl bg-white border border-[#ECE6DC] text-slate-600 hover:bg-[#FAF7F2] transition-colors disabled:opacity-50"
        >
          <BackIcon className="w-5 h-5 text-[#4D9AD1]" />
        </button>
        <div>
          <div className="flex items-center space-x-2 rtl:space-x-reverse">
            <Heart className="w-5 h-5 fill-[#F77D9E] text-[#F77D9E]" />
            <h1 className="text-2xl font-bold text-slate-900">{t.addVisitTitle}</h1>
          </div>
          <p className="text-sm text-slate-500">{t.addVisitSubtitle}</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-3xl border border-[#ECE6DC] p-6 md:p-8 space-y-6 shadow-xs">
        {error && (
          <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-sm flex items-start space-x-3 rtl:space-x-reverse font-medium">
            <AlertCircle className="w-5 h-5 flex-shrink-0 text-rose-500 mt-0.5" />
            <div className="flex-1">
              <span>{error}</span>
            </div>
          </div>
        )}

        {/* Read-Only Patient & Date Information */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 bg-[#FAF7F2]/80 rounded-2xl border border-[#ECE6DC]">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">{t.addVisitPatientNameLabel}</span>
            <p className="text-base font-bold text-slate-900 mt-0.5">
              {loadingPatient ? t.loading : patient ? `${patient.fullName} (${patient.patientCode})` : '—'}
            </p>
          </div>
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">{t.addVisitDateLabel}</span>
            <p className="text-base font-bold text-slate-900 mt-0.5">
              {visitDate.toLocaleDateString(undefined, {
                weekday: 'short',
                year: 'numeric',
                month: 'short',
                day: 'numeric',
              })}{' '}
              - {visitDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </p>
          </div>
        </div>

        {/* Prescription Images Section */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <label className="block text-sm font-bold text-slate-800">
              {t.addVisitPrescriptionsLabel} <span className="text-[#F77D9E]">{t.addVisitPrescriptionsReq}</span>
            </label>
            <span className="text-xs font-bold px-2.5 py-1 bg-[#EBF4FA] text-[#3884BD] rounded-xl border border-[#C8E2F4]">
              {t.addVisitSelectedCount(selectedImages.length)}
            </span>
          </div>

          {/* Action Buttons: Camera & Gallery */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <button
              type="button"
              onClick={handleTakePhoto}
              disabled={isSubmitting}
              className="flex items-center justify-center space-x-3 rtl:space-x-reverse p-5 rounded-3xl border-2 border-dashed border-[#C8E2F4] bg-[#EBF4FA]/60 hover:bg-[#EBF4FA] active:bg-[#D4EBF8] cursor-pointer transition-all text-[#3884BD] font-bold text-base min-h-[72px] disabled:opacity-50"
            >
              <CameraIcon className="w-6 h-6 text-[#4D9AD1]" />
              <span>{t.addVisitTakePhotoBtn}</span>
            </button>

            <button
              type="button"
              onClick={handleChooseGallery}
              disabled={isSubmitting}
              className="flex items-center justify-center space-x-3 rtl:space-x-reverse p-5 rounded-3xl border-2 border-dashed border-[#F9CAD7] bg-[#FDF2F5]/60 hover:bg-[#FDF2F5] active:bg-[#FCE7EE] cursor-pointer transition-all text-[#E35C83] font-bold text-base min-h-[72px] disabled:opacity-50"
            >
              <ImageIcon className="w-6 h-6 text-[#F77D9E]" />
              <span>{t.addVisitGalleryBtn}</span>
            </button>
          </div>

          {/* Selected Images Grid & Previews */}
          {selectedImages.length > 0 && (
            <div className="mt-4 p-4 bg-[#FAF7F2] rounded-3xl border border-[#ECE6DC]">
              <p className="text-xs font-bold text-slate-500 mb-3">{t.addVisitPreviewTitle}</p>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                {selectedImages.map((img, index) => (
                  <div
                    key={img.id}
                    className="relative group rounded-2xl overflow-hidden aspect-square border border-[#ECE6DC] bg-white shadow-xs"
                  >
                    <img
                      src={img.previewUrl}
                      alt={`Prescription ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-2 left-2 rtl:left-auto rtl:right-2 bg-slate-900/70 text-white text-[11px] font-bold px-2 py-0.5 rounded-md">
                      #{index + 1}
                    </div>
                    <button
                      type="button"
                      onClick={() => removeImage(img.id)}
                      disabled={isSubmitting}
                      className="absolute top-2 right-2 rtl:right-auto rtl:left-2 p-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl shadow-md transition-colors"
                      title={t.delete}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Consultation Notes */}
        <div>
          <label htmlFor="notes" className="block text-sm font-bold text-slate-800 mb-2">
            {t.addVisitNotesLabel} <span className="text-xs font-normal text-slate-400">{t.addVisitNotesOptional}</span>
          </label>
          <textarea
            id="notes"
            rows={4}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            disabled={isSubmitting}
            placeholder={t.addVisitNotesPlaceholder}
            className="w-full p-4 bg-[#FAF7F2]/60 border border-[#ECE6DC] rounded-2xl text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#4D9AD1] focus:bg-white text-base disabled:opacity-60 transition-colors"
          />
        </div>

        {/* Upload Progress Bar */}
        {isSubmitting && (
          <div className="space-y-2 p-4 bg-[#EBF4FA] rounded-2xl border border-[#C8E2F4]">
            <div className="flex items-center justify-between text-xs font-bold text-[#3884BD]">
              <span className="flex items-center space-x-2 rtl:space-x-reverse">
                <RotateCw className="w-3.5 h-3.5 animate-spin" />
                <span>{t.addVisitUploading}</span>
              </span>
              <span>{uploadProgress}%</span>
            </div>
            <div className="w-full bg-[#C8E2F4] rounded-full h-2.5 overflow-hidden">
              <div
                className="bg-[#4D9AD1] h-2.5 rounded-full transition-all duration-300"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
          </div>
        )}

        {/* Form Actions */}
        <div className="pt-4 border-t border-[#F0EBE1] flex items-center justify-end space-x-3 rtl:space-x-reverse">
          <button
            type="button"
            onClick={() => navigate(-1)}
            disabled={isSubmitting}
            className="px-5 py-3 rounded-2xl border border-[#ECE6DC] text-slate-700 font-bold hover:bg-[#FAF7F2] transition-colors disabled:opacity-50"
          >
            {t.cancel}
          </button>
          <button
            type="submit"
            disabled={isSubmitting || selectedImages.length === 0}
            className="flex items-center space-x-2 rtl:space-x-reverse px-6 py-3 rounded-2xl bg-[#4D9AD1] hover:bg-[#3884BD] active:bg-[#2F73A6] text-white font-bold shadow-xs transition-colors disabled:opacity-50 disabled:cursor-not-allowed min-w-[150px] justify-center"
          >
            {isSubmitting ? (
              <>
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>{t.saving}</span>
              </>
            ) : (
              <>
                <Save className="w-5 h-5" />
                <span>{t.saveVisit}</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};
