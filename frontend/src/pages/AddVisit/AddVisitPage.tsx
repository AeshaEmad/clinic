import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Camera, Image, ArrowLeft, Trash2, Save, AlertCircle } from 'lucide-react';
import api from '../../services/api';

export const AddVisitPage: React.FC = () => {
  const navigate = useNavigate();
  const { patientId } = useParams<{ patientId: string }>();

  const [notes, setNotes] = useState('');
  const [selectedImages, setSelectedImages] = useState<{ id: string; file?: File; previewUrl: string }[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const filesArray = Array.from(e.target.files);
      const newItems = filesArray.map((file) => ({
        id: Math.random().toString(36).substring(7),
        file,
        previewUrl: URL.createObjectURL(file),
      }));
      setSelectedImages((prev) => [...prev, ...newItems]);
    }
  };

  const removeImage = (idToRemove: string) => {
    setSelectedImages((prev) => prev.filter((img) => img.id !== idToRemove));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedImages.length === 0) {
      setError('A completed visit must have at least one prescription image attached.');
      return;
    }
    setError(null);
    setIsSubmitting(true);

    try {
      // 1. Create Visit Record
      const visitRes = await api.post(`/api/patients/${patientId}/visits`, {
        notes,
        visitDate: new Date().toISOString(),
      });
      const createdVisit = visitRes.data;

      // 2. Upload images in Sprint 3
      navigate(`/visits/${createdVisit.id}`);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to record visit. Full Visit flow activates in Sprint 3.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center space-x-3">
        <button
          onClick={() => navigate(-1)}
          className="p-2.5 rounded-xl bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Record New Consultation</h1>
          <p className="text-sm text-slate-500">Attach prescription photographs and clinical consultation notes.</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-6 md:p-8 space-y-6">
        {error && (
          <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-sm flex items-center space-x-2">
            <AlertCircle className="w-5 h-5 flex-shrink-0 text-rose-500" />
            <span>{error}</span>
          </div>
        )}

        {/* Prescription Attachment Actions */}
        <div>
          <label className="block text-sm font-semibold text-slate-800 mb-3">
            Prescription Images <span className="text-rose-500">* (at least 1 required)</span>
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
            <label className="flex items-center justify-center space-x-3 p-5 rounded-2xl border-2 border-dashed border-sky-300 bg-sky-50/50 hover:bg-sky-50 hover:border-sky-400 cursor-pointer transition-all text-sky-700 font-semibold text-base min-h-[70px]">
              <Camera className="w-6 h-6 text-sky-600" />
              <span>Take Photo (Camera)</span>
              <input
                type="file"
                accept="image/*"
                capture="environment"
                onChange={handleFileSelect}
                className="hidden"
              />
            </label>

            <label className="flex items-center justify-center space-x-3 p-5 rounded-2xl border-2 border-dashed border-teal-300 bg-teal-50/50 hover:bg-teal-50 hover:border-teal-400 cursor-pointer transition-all text-teal-700 font-semibold text-base min-h-[70px]">
              <Image className="w-6 h-6 text-teal-600" />
              <span>Choose from Gallery</span>
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={handleFileSelect}
                className="hidden"
              />
            </label>
          </div>

          {/* Selected Image Previews */}
          {selectedImages.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 mt-4 p-4 bg-slate-50 rounded-2xl border border-slate-200">
              {selectedImages.map((img) => (
                <div key={img.id} className="relative group rounded-xl overflow-hidden aspect-square border border-slate-200 bg-white shadow-xs">
                  <img src={img.previewUrl} alt="Prescription Preview" className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => removeImage(img.id)}
                    className="absolute top-2 right-2 p-1.5 bg-rose-600 text-white rounded-lg opacity-90 hover:opacity-100 shadow-md transition-opacity"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Clinical Notes */}
        <div>
          <label htmlFor="notes" className="block text-sm font-semibold text-slate-800 mb-2">
            Consultation Notes & Diagnosis <span className="text-xs font-normal text-slate-400">(optional)</span>
          </label>
          <textarea
            id="notes"
            rows={4}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Clinical diagnosis, prescribed medications, follow-up timeline..."
            className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:bg-white text-base"
          />
        </div>

        {/* Form Actions */}
        <div className="pt-4 border-t border-slate-200 flex items-center justify-end space-x-3">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="px-5 py-3 rounded-xl border border-slate-300 text-slate-700 font-semibold hover:bg-slate-50 transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={isSubmitting}
            className="flex items-center space-x-2 px-6 py-3 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-semibold shadow-xs transition-colors disabled:opacity-60"
          >
            <Save className="w-5 h-5" />
            <span>Save Visit</span>
          </button>
        </div>
      </div>
    </div>
  );
};
