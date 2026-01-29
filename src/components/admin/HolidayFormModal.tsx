/**
 * HOLIDAY FORM MODAL
 * 
 * Modal for creating and editing holidays
 */

import { useState, useEffect } from 'react';
import { X, AlertCircle } from 'lucide-react';
import { Holiday, HolidayFormData, HolidayType, HOLIDAY_TYPE_LABELS, DEFAULT_PREMIUMS } from '../../types/holidays';
import { createHoliday, updateHoliday } from '../../services/holidayService';

interface HolidayFormModalProps {
  mode: 'create' | 'edit';
  holiday?: Holiday | null;
  onClose: () => void;
  onSuccess: () => void;
}

export function HolidayFormModal({ mode, holiday, onClose, onSuccess }: HolidayFormModalProps) {
  const [formData, setFormData] = useState<HolidayFormData>({
    date: holiday?.date || '',
    name: holiday?.name || '',
    nameEn: holiday?.nameEn || '',
    type: holiday?.type || 'STATUTORY',
    premiumPercentage: holiday?.premiumPercentage || 100,
    notes: holiday?.notes || '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Update premium when type changes
  useEffect(() => {
    if (mode === 'create' && !holiday) {
      setFormData((prev) => ({
        ...prev,
        premiumPercentage: DEFAULT_PREMIUMS[prev.type],
      }));
    }
  }, [formData.type, mode, holiday]);

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.date) {
      newErrors.date = 'Data jest wymagana';
    } else if (!/^\d{4}-\d{2}-\d{2}$/.test(formData.date)) {
      newErrors.date = 'Format daty: YYYY-MM-DD';
    }

    if (!formData.name || formData.name.trim().length === 0) {
      newErrors.name = 'Nazwa jest wymagana';
    }

    if (!formData.type) {
      newErrors.type = 'Typ jest wymagany';
    }

    if (formData.premiumPercentage === undefined || formData.premiumPercentage < 0 || formData.premiumPercentage > 200) {
      newErrors.premiumPercentage = 'Premia musi być między 0% a 200%';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validate()) return;

    setSaving(true);
    setError(null);

    try {
      if (mode === 'create') {
        await createHoliday(formData);
      } else if (holiday) {
        await updateHoliday(holiday.id, formData);
      }
      onSuccess();
    } catch (err: any) {
      setError(err.message || 'Wystąpił błąd podczas zapisywania');
      setSaving(false);
    }
  };

  const handleChange = (field: keyof HolidayFormData, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    // Clear error for this field
    if (errors[field]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-2xl font-bold text-gray-900">
            {mode === 'create' ? '➕ Dodaj nowe święto' : '✏️ Edytuj święto'}
          </h2>
          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* Global Error */}
          {error && (
            <div className="p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-red-900">{error}</p>
            </div>
          )}

          {/* Date */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Data <span className="text-red-600">*</span>
            </label>
            <input
              type="date"
              value={formData.date}
              onChange={(e) => handleChange('date', e.target.value)}
              className={`w-full px-4 py-3 border-2 rounded-lg focus:outline-none transition-colors ${
                errors.date
                  ? 'border-red-300 focus:border-red-500'
                  : 'border-gray-300 focus:border-indigo-600'
              }`}
            />
            {errors.date && <p className="text-sm text-red-600 mt-1">{errors.date}</p>}
          </div>

          {/* Name (Polish) */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Nazwa (PL) <span className="text-red-600">*</span>
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => handleChange('name', e.target.value)}
              placeholder="np. Nowy Rok"
              className={`w-full px-4 py-3 border-2 rounded-lg focus:outline-none transition-colors ${
                errors.name
                  ? 'border-red-300 focus:border-red-500'
                  : 'border-gray-300 focus:border-indigo-600'
              }`}
            />
            {errors.name && <p className="text-sm text-red-600 mt-1">{errors.name}</p>}
          </div>

          {/* Name (English) */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Nazwa (EN) <span className="text-gray-500 text-xs">(opcjonalne)</span>
            </label>
            <input
              type="text"
              value={formData.nameEn || ''}
              onChange={(e) => handleChange('nameEn', e.target.value)}
              placeholder="np. New Year's Day"
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-indigo-600 focus:outline-none transition-colors"
            />
          </div>

          {/* Type */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Typ <span className="text-red-600">*</span>
            </label>
            <div className="grid grid-cols-3 gap-3">
              {(['STATUTORY', 'MOVABLE', 'CUSTOM'] as HolidayType[]).map((type) => {
                const isSelected = formData.type === type;
                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => handleChange('type', type)}
                    className={`p-4 border-2 rounded-lg transition-all ${
                      isSelected
                        ? 'border-indigo-600 bg-indigo-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <p className={`text-sm font-medium ${isSelected ? 'text-indigo-900' : 'text-gray-700'}`}>
                      {HOLIDAY_TYPE_LABELS[type].pl}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      {type === 'STATUTORY' && 'Stała data'}
                      {type === 'MOVABLE' && 'Zależna od Wielkanocy'}
                      {type === 'CUSTOM' && 'Niestandardowa'}
                    </p>
                  </button>
                );
              })}
            </div>
            {errors.type && <p className="text-sm text-red-600 mt-1">{errors.type}</p>}
          </div>

          {/* Premium Percentage */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Premia (%) <span className="text-red-600">*</span>
            </label>
            <div className="flex items-center gap-4">
              <input
                type="range"
                min="0"
                max="200"
                step="5"
                value={formData.premiumPercentage || 0}
                onChange={(e) => handleChange('premiumPercentage', parseInt(e.target.value))}
                className="flex-1"
              />
              <div className="w-24">
                <input
                  type="number"
                  min="0"
                  max="200"
                  value={formData.premiumPercentage || 0}
                  onChange={(e) => handleChange('premiumPercentage', parseInt(e.target.value))}
                  className={`w-full px-3 py-2 border-2 rounded-lg text-center font-bold focus:outline-none transition-colors ${
                    errors.premiumPercentage
                      ? 'border-red-300 focus:border-red-500'
                      : 'border-gray-300 focus:border-indigo-600'
                  }`}
                />
              </div>
            </div>
            {errors.premiumPercentage && (
              <p className="text-sm text-red-600 mt-1">{errors.premiumPercentage}</p>
            )}
            <p className="text-xs text-gray-600 mt-2">
              💡 100% = podwójna płaca, zgodnie z Kodeksem Pracy
            </p>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Notatki <span className="text-gray-500 text-xs">(opcjonalne)</span>
            </label>
            <textarea
              value={formData.notes || ''}
              onChange={(e) => handleChange('notes', e.target.value)}
              placeholder="Dodatkowe informacje o święcie..."
              rows={3}
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-indigo-600 focus:outline-none transition-colors resize-none"
            />
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-200">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 text-gray-700 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
            >
              Anuluj
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {saving ? (
                <span className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Zapisywanie...
                </span>
              ) : mode === 'create' ? (
                '➕ Dodaj święto'
              ) : (
                '💾 Zapisz zmiany'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
