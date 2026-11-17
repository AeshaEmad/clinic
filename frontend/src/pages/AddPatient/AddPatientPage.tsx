import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Phone, Calendar, ArrowLeft, ArrowRight, Save, Heart } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import api from '../../services/api';

export const AddPatientPage: React.FC = () => {
  const navigate = useNavigate();
  const { t, isRTL } = useLanguage();

  const [fullName, setFullName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [gender, setGender] = useState('');
  const [notes, setNotes] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!fullName.trim()) {
      setError(t.addPatientNameError);
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await api.post('/api/patients', {
        fullName: fullName.trim(),
        phoneNumber: phoneNumber.trim() || undefined,
        dateOfBirth: dateOfBirth ? new Date(dateOfBirth).toISOString() : undefined,
        gender: gender || undefined,
        notes: notes.trim() || undefined,
      });

      const newPatient = response.data;
      navigate(`/patients/${newPatient.id}`);
    } catch (err: any) {
      setError(err.response?.data?.message || (isRTL ? 'فشل حفظ المريض، يرجى المحاولة مرة أخرى.' : 'Failed to save patient. Please try again.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  const BackIcon = isRTL ? ArrowRight : ArrowLeft;

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-12">
      {/* Back button and page header */}
      <div className="flex items-center space-x-3 rtl:space-x-reverse">
        <button
          onClick={() => navigate(-1)}
          className="p-2.5 rounded-2xl bg-white border border-[#ECE6DC] text-slate-600 hover:bg-[#FAF7F2] transition-colors"
          type="button"
        >
          <BackIcon className="w-5 h-5 text-[#4D9AD1]" />
        </button>
        <div>
          <div className="flex items-center space-x-2 rtl:space-x-reverse">
            <Heart className="w-5 h-5 fill-[#F77D9E] text-[#F77D9E]" />
            <h1 className="text-2xl font-bold text-slate-900">{t.addPatientTitle}</h1>
          </div>
          <p className="text-sm text-slate-500">{t.addPatientSubtitle}</p>
        </div>
      </div>

      {/* Form Container */}
      <div className="bg-white rounded-3xl border border-[#ECE6DC] shadow-xs p-6 md:p-8">
        {error && (
          <div className="mb-6 p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-sm font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Full Name */}
          <div>
            <label htmlFor="fullName" className="block text-sm font-bold text-slate-700 mb-2">
              {t.addPatientFullNameLabel} <span className="text-[#F77D9E]">{t.addPatientFullNameReq}</span>
            </label>
            <div className="relative">
              <User className="w-5 h-5 absolute left-3.5 rtl:left-auto rtl:right-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                id="fullName"
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder={t.addPatientFullNamePlaceholder}
                className="w-full pl-11 rtl:pl-4 rtl:pr-11 pr-4 py-3 bg-[#FAF7F2]/60 border border-[#ECE6DC] rounded-2xl text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#4D9AD1] focus:bg-white text-base transition-colors"
              />
            </div>
          </div>

          {/* Phone Number & Gender */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label htmlFor="phoneNumber" className="block text-sm font-bold text-slate-700 mb-2">
                {t.addPatientPhoneLabel} <span className="text-xs font-normal text-slate-400">{t.addPatientPhoneOptional}</span>
              </label>
              <div className="relative">
                <Phone className="w-5 h-5 absolute left-3.5 rtl:left-auto rtl:right-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  id="phoneNumber"
                  type="tel"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  placeholder={t.addPatientPhonePlaceholder}
                  className="w-full pl-11 rtl:pl-4 rtl:pr-11 pr-4 py-3 bg-[#FAF7F2]/60 border border-[#ECE6DC] rounded-2xl text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#4D9AD1] focus:bg-white text-base transition-colors"
                />
              </div>
            </div>

            <div>
              <label htmlFor="gender" className="block text-sm font-bold text-slate-700 mb-2">
                {t.addPatientGenderLabel} <span className="text-xs font-normal text-slate-400">{t.addPatientGenderOptional}</span>
              </label>
              <select
                id="gender"
                value={gender}
                onChange={(e) => setGender(e.target.value)}
                className="w-full px-4 py-3 bg-[#FAF7F2]/60 border border-[#ECE6DC] rounded-2xl text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#4D9AD1] focus:bg-white text-base transition-colors"
              >
                <option value="">{t.addPatientGenderSelect}</option>
                <option value="Male">{t.addPatientGenderMale}</option>
                <option value="Female">{t.addPatientGenderFemale}</option>
              </select>
            </div>
          </div>

          {/* Date of Birth */}
          <div>
            <label htmlFor="dateOfBirth" className="block text-sm font-bold text-slate-700 mb-2">
              {t.addPatientDobLabel} <span className="text-xs font-normal text-slate-400">{t.addPatientDobHelp}</span>
            </label>
            <div className="relative">
              <Calendar className="w-5 h-5 absolute left-3.5 rtl:left-auto rtl:right-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                id="dateOfBirth"
                type="date"
                value={dateOfBirth}
                onChange={(e) => setDateOfBirth(e.target.value)}
                className="w-full pl-11 rtl:pl-4 rtl:pr-11 pr-4 py-3 bg-[#FAF7F2]/60 border border-[#ECE6DC] rounded-2xl text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#4D9AD1] focus:bg-white text-base transition-colors"
              />
            </div>
          </div>

          {/* General Notes */}
          <div>
            <label htmlFor="notes" className="block text-sm font-bold text-slate-700 mb-2">
              {t.addPatientNotesLabel} <span className="text-xs font-normal text-slate-400">{t.addPatientNotesHelp}</span>
            </label>
            <textarea
              id="notes"
              rows={4}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={t.addPatientNotesPlaceholder}
              className="w-full p-4 bg-[#FAF7F2]/60 border border-[#ECE6DC] rounded-2xl text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#4D9AD1] focus:bg-white text-base transition-colors"
            />
          </div>

          {/* Form Actions */}
          <div className="pt-4 border-t border-[#F0EBE1] flex items-center justify-end space-x-3 rtl:space-x-reverse">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="px-5 py-3 rounded-2xl border border-[#ECE6DC] text-slate-700 font-semibold hover:bg-[#FAF7F2] transition-colors"
            >
              {t.cancel}
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex items-center space-x-2 rtl:space-x-reverse px-6 py-3 rounded-2xl bg-[#4D9AD1] hover:bg-[#3884BD] active:bg-[#2F73A6] text-white font-bold shadow-xs transition-colors disabled:opacity-60"
            >
              {isSubmitting ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <Save className="w-5 h-5" />
                  <span>{t.savePatient}</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
