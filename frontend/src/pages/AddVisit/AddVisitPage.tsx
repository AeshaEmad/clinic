import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Camera as CameraIcon, Image as ImageIcon, ArrowLeft, Trash2, Save, AlertCircle, RotateCw } from 'lucide-react';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { Capacitor } from '@capacitor/core';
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

  // Fetch Patient record for read-only header info
  useEffect(() => {
    const fetchPatient = async () => {
      try {
        const response = await api.get<Patient>(`/api/patients/${patientId}`);
        setPatient(response.data);
      } catch (err) {
        console.error('Failed to load patient details', err);
        setError('Could not load patient information. Please verify the patient ID.');
      } finally {
        setLoadingPatient(false);
      }
    };

    if (patientId) {
      fetchPatient();
    }
  }, [patientId]);

  // Clean up object URLs on unmount
  useEffect(() => {
    return () => {
      selectedImages.forEach((img) => URL.revokeObjectURL(img.previewUrl));
    };
  }, [selectedImages]);

  // Helper to append files safely
  const addFilesToSelection = async (newFiles: File[]) => {
    const validExtensions = ['image/jpeg', 'image/png', 'image/webp'];
    const processedItems: SelectedImageItem[] = [];

    for (const file of newFiles) {
      if (!validExtensions.includes(file.type) && !file.name.match(/\.(jpe?g|png|webp)$/i)) {
        continue;
      }

      // Compress large images while keeping text sharp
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

  // Camera Action (Capacitor Native or Web Fallback)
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
        // User cancelled camera or permission rejected
        if (!err.message?.includes('User cancelled')) {
          console.warn('Native camera error, using fallback:', err);
          fileInputCameraRef.current?.click();
        }
      }
    } else {
      fileInputCameraRef.current?.click();
    }
  };

  // Gallery Action (Capacitor Native or Web Fallback)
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
          console.warn('Native gallery error, using fallback:', err);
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
      e.target.value = ''; // Reset input so same file can be re-selected if removed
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
      setError('A completed visit must have at least one prescription image attached.');
      return;
    }

    setError(null);
    setIsSubmitting(true);
    setUploadProgress(10);

    try {
      const formData = new FormData();
      formData.append('notes', notes.trim());
      formData.append('visitDate', visitDate.toISOString());

      // Append all prescription images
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
      const msg = err.response?.data?.message || 'Failed to upload prescription images and record visit. Please try again.';
      setError(msg);
      setUploadProgress(0);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12">
      {/* Hidden file inputs for web fallback */}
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
      <div className="flex items-center space-x-3">
        <button
          onClick={() => navigate(-1)}
          disabled={isSubmitting}
          className="p-2.5 rounded-xl bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors disabled:opacity-50"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Record New Consultation</h1>
          <p className="text-sm text-slate-500">Capture prescription photos and consultation notes.</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-6 md:p-8 space-y-6 shadow-xs">
        {/* Error notification banner */}
        {error && (
          <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-sm flex items-start space-x-3">
            <AlertCircle className="w-5 h-5 flex-shrink-0 text-rose-500 mt-0.5" />
            <div className="flex-1">
              <span className="font-semibold">Error:</span> {error}
            </div>
          </div>
        )}

        {/* Read-Only Patient & Date Information */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 bg-slate-50/80 rounded-xl border border-slate-200">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Patient Name</span>
            <p className="text-base font-bold text-slate-800 mt-0.5">
              {loadingPatient ? 'Loading patient...' : patient ? `${patient.fullName} (${patient.patientCode})` : '—'}
            </p>
          </div>
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Consultation Date & Time</span>
            <p className="text-base font-semibold text-slate-800 mt-0.5">
              {visitDate.toLocaleDateString(undefined, {
                weekday: 'short',
                year: 'numeric',
                month: 'short',
                day: 'numeric',
              })}{' '}
              at {visitDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </p>
          </div>
        </div>

        {/* Prescription Images Section */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <label className="block text-sm font-bold text-slate-800">
              Prescription Images <span className="text-rose-500">* (at least 1 image required)</span>
            </label>
            <span className="text-xs font-semibold px-2.5 py-1 bg-sky-50 text-sky-700 rounded-lg border border-sky-100">
              {selectedImages.length} {selectedImages.length === 1 ? 'image' : 'images'} selected
            </span>
          </div>

          {/* Action Buttons: Camera & Gallery */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <button
              type="button"
              onClick={handleTakePhoto}
              disabled={isSubmitting}
              className="flex items-center justify-center space-x-3 p-5 rounded-2xl border-2 border-dashed border-sky-300 bg-sky-50/60 hover:bg-sky-100/60 active:bg-sky-200/50 cursor-pointer transition-all text-sky-800 font-semibold text-base min-h-[72px] disabled:opacity-50"
            >
              <CameraIcon className="w-6 h-6 text-sky-600" />
              <span>Take Photo (Camera)</span>
            </button>

            <button
              type="button"
              onClick={handleChooseGallery}
              disabled={isSubmitting}
              className="flex items-center justify-center space-x-3 p-5 rounded-2xl border-2 border-dashed border-teal-300 bg-teal-50/60 hover:bg-teal-100/60 active:bg-teal-200/50 cursor-pointer transition-all text-teal-800 font-semibold text-base min-h-[72px] disabled:opacity-50"
            >
              <ImageIcon className="w-6 h-6 text-teal-600" />
              <span>Choose from Gallery</span>
            </button>
          </div>

          {/* Selected Images Grid & Previews */}
          {selectedImages.length > 0 && (
            <div className="mt-4 p-4 bg-slate-50 rounded-2xl border border-slate-200">
              <p className="text-xs font-semibold text-slate-500 mb-3">Selected Prescriptions Preview:</p>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                {selectedImages.map((img, index) => (
                  <div
                    key={img.id}
                    className="relative group rounded-xl overflow-hidden aspect-square border border-slate-200 bg-white shadow-xs"
                  >
                    <img
                      src={img.previewUrl}
                      alt={`Prescription ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-2 left-2 bg-slate-900/70 text-white text-[11px] font-bold px-2 py-0.5 rounded-md">
                      #{index + 1}
                    </div>
                    <button
                      type="button"
                      onClick={() => removeImage(img.id)}
                      disabled={isSubmitting}
                      className="absolute top-2 right-2 p-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-lg shadow-md transition-colors"
                      title="Remove image"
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
            Consultation Notes & Diagnosis <span className="text-xs font-normal text-slate-400">(optional)</span>
          </label>
          <textarea
            id="notes"
            rows={4}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            disabled={isSubmitting}
            placeholder="Document diagnosis, prescribed medications, dosages, follow-up recommendations..."
            className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:bg-white text-base disabled:opacity-60"
          />
        </div>

        {/* Upload Progress Bar */}
        {isSubmitting && (
          <div className="space-y-2 p-4 bg-sky-50 rounded-xl border border-sky-100">
            <div className="flex items-center justify-between text-xs font-semibold text-sky-800">
              <span className="flex items-center space-x-2">
                <RotateCw className="w-3.5 h-3.5 animate-spin" />
                <span>Uploading prescription images securely...</span>
              </span>
              <span>{uploadProgress}%</span>
            </div>
            <div className="w-full bg-sky-200/60 rounded-full h-2.5 overflow-hidden">
              <div
                className="bg-sky-600 h-2.5 rounded-full transition-all duration-300"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
          </div>
        )}

        {/* Form Actions */}
        <div className="pt-4 border-t border-slate-200 flex items-center justify-end space-x-3">
          <button
            type="button"
            onClick={() => navigate(-1)}
            disabled={isSubmitting}
            className="px-5 py-3 rounded-xl border border-slate-300 text-slate-700 font-semibold hover:bg-slate-50 transition-colors disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={isSubmitting || selectedImages.length === 0}
            className="flex items-center space-x-2 px-6 py-3 rounded-xl bg-sky-600 hover:bg-sky-700 active:bg-sky-800 text-white font-semibold shadow-xs transition-colors disabled:opacity-50 disabled:cursor-not-allowed min-w-[140px] justify-center"
          >
            {isSubmitting ? (
              <>
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>Saving...</span>
              </>
            ) : (
              <>
                <Save className="w-5 h-5" />
                <span>Save Visit</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
