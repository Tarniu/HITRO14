import { useState } from 'react';
import { useI18n } from '../../../contexts/I18nContext';
import { GraduationCap, Award, Upload, CheckCircle } from 'lucide-react';

interface ExperienceProofCardProps {
  onUpdate: (data: {
    education?: string;
    certifications?: string[];
  }) => void;
}

export function ExperienceProofCard({ onUpdate }: ExperienceProofCardProps) {
  const { language } = useI18n();
  const [education, setEducation] = useState('');
  const [certifications, setCertifications] = useState<string[]>([]);
  const [newCertification, setNewCertification] = useState('');

  const handleEducationChange = (value: string) => {
    setEducation(value);
    onUpdate({ education: value, certifications });
  };

  const handleAddCertification = () => {
    if (newCertification.trim()) {
      const updated = [...certifications, newCertification.trim()];
      setCertifications(updated);
      setNewCertification('');
      onUpdate({ education, certifications: updated });
    }
  };

  const handleRemoveCertification = (index: number) => {
    const updated = certifications.filter((_, i) => i !== index);
    setCertifications(updated);
    onUpdate({ education, certifications: updated });
  };

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-6">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
          <GraduationCap className="w-5 h-5 text-purple-600" />
        </div>
        <div>
          <h3 className="font-semibold text-gray-900">
            {language === 'pl' ? 'Doświadczenie zawodowe' : 'Professional Experience'}
          </h3>
          <p className="text-xs text-gray-500">
            {language === 'pl' ? 'Potwierdź swoje kwalifikacje' : 'Confirm your qualifications'}
          </p>
        </div>
      </div>

      <div className="space-y-4">
        {/* Education */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <GraduationCap className="w-4 h-4 inline mr-2" />
            {language === 'pl' ? 'Wykształcenie i kursy (opcjonalne)' : 'Education & Courses (optional)'}
          </label>
          <textarea
            value={education}
            onChange={(e) => handleEducationChange(e.target.value)}
            placeholder={language === 'pl' 
              ? 'np. Szkoła Filmowa w Łodzi, Kurs montażu w Premiere Pro...'
              : 'e.g. Film School in Lodz, Premiere Pro Editing Course...'}
            rows={3}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none"
          />
          <p className="text-xs text-gray-500 mt-1">
            {language === 'pl' 
              ? 'Szkoły, kursy, warsztaty - z linkiem lub opisem'
              : 'Schools, courses, workshops - with link or description'}
          </p>
        </div>

        {/* Certifications */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <Award className="w-4 h-4 inline mr-2" />
            {language === 'pl' ? 'Certyfikaty (opcjonalne)' : 'Certifications (optional)'}
          </label>
          
          <div className="flex gap-2 mb-3">
            <input
              type="text"
              value={newCertification}
              onChange={(e) => setNewCertification(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAddCertification()}
              placeholder={language === 'pl' ? 'Link lub nazwa certyfikatu...' : 'Link or certification name...'}
              className="flex-1 px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            />
            <button
              onClick={handleAddCertification}
              disabled={!newCertification.trim()}
              className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 text-sm"
            >
              <Upload className="w-4 h-4" />
              {language === 'pl' ? 'Dodaj' : 'Add'}
            </button>
          </div>

          {certifications.length > 0 && (
            <div className="space-y-2">
              {certifications.map((cert, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-purple-50 rounded-lg">
                  <div className="flex items-center gap-2 flex-1">
                    <CheckCircle className="w-4 h-4 text-purple-600 flex-shrink-0" />
                    <span className="text-sm text-gray-900 truncate">{cert}</span>
                  </div>
                  <button
                    onClick={() => handleRemoveCertification(index)}
                    className="text-red-600 hover:text-red-700 text-xs font-medium ml-2"
                  >
                    {language === 'pl' ? 'Usuń' : 'Remove'}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Status */}
      {certifications.length > 0 ? (
        <div className="mt-4 flex items-start gap-2 p-3 bg-green-50 rounded-lg">
          <CheckCircle className="w-5 h-5 text-green-600 mt-0.5" />
          <div className="flex-1">
            <p className="text-sm font-medium text-green-900">
              {language === 'pl' ? 'Gotowe do weryfikacji' : 'Ready for verification'}
            </p>
            <p className="text-xs text-green-700 mt-0.5">
              {language === 'pl' 
                ? 'Dziękujemy za uzupełnienie danych. Zweryfikujemy je w ciągu 24h.'
                : 'Thank you for providing details. We\'ll verify within 24h.'}
            </p>
          </div>
        </div>
      ) : null}

      <div className="mt-4 text-xs text-gray-500">
        💡 {language === 'pl'
          ? 'Im więcej szczegółów podasz, tym lepsze oferty otrzymasz.'
          : 'The more details you provide, the better offers you\'ll receive.'}
      </div>
    </div>
  );
}