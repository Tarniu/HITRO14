import { useState } from 'react';
import { X, AlertTriangle, MessageCircle, Upload, CheckCircle } from 'lucide-react';
import { Button } from '../ui/button';
import { ConsultationStatus } from '../../types/userProfile';

interface DisputeResolutionModalProps {
  isOpen: boolean;
  onClose: () => void;
  consultation: ConsultationStatus;
  userType: 'client' | 'consultant';
  language: 'pl' | 'en';
  onSubmitDispute: (evidence: DisputeEvidence) => void;
}

interface DisputeEvidence {
  claim: string;
  description: string;
  screenshots?: File[];
  timestamp?: string;
}

export function DisputeResolutionModal({
  isOpen,
  onClose,
  consultation,
  userType,
  language,
  onSubmitDispute
}: DisputeResolutionModalProps) {
  const [claim, setClaim] = useState<'I_WAS_PRESENT' | 'TECHNICAL_ISSUE' | 'OTHER'>('I_WAS_PRESENT');
  const [description, setDescription] = useState('');
  const [screenshots, setScreenshots] = useState<File[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    setScreenshots([...screenshots, ...files]);
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);

    const evidence: DisputeEvidence = {
      claim,
      description,
      screenshots,
      timestamp: new Date().toISOString()
    };

    await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate API call

    onSubmitDispute(evidence);
    setIsSubmitting(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[300] flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 rounded-t-2xl flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center">
              <AlertTriangle className="w-5 h-5 text-orange-600" />
            </div>
            <div>
              <h2 className="text-2xl font-semibold text-gray-900">
                {language === 'pl' ? 'Zgłoś spór' : 'Report Dispute'}
              </h2>
              <p className="text-gray-500 text-sm mt-0.5">
                {language === 'pl'
                  ? 'Pomożemy wyjaśnić co się stało'
                  : 'We\'ll help clarify what happened'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X className="w-5 h-5 text-gray-400" />
          </button>
        </div>

        {/* Content */}
        <div className="px-6 py-6 space-y-6">
          {/* Consultation Info */}
          <div className="p-4 bg-gray-50 rounded-lg">
            <p className="text-sm text-gray-600 mb-1">
              {language === 'pl' ? 'Konsultacja' : 'Consultation'}
            </p>
            <p className="text-lg font-semibold text-gray-900">
              {consultation.brandName}
            </p>
            <p className="text-sm text-gray-600 mt-1">
              {consultation.scheduledDate} • {consultation.scheduledTime}
            </p>
          </div>

          {/* Current Status */}
          <div className="p-4 bg-orange-50 border border-orange-200 rounded-lg">
            <div className="flex items-start gap-2">
              <AlertTriangle className="w-5 h-5 text-orange-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-orange-900 mb-1">
                  {language === 'pl' ? 'Status obecny' : 'Current status'}
                </p>
                <p className="text-sm text-orange-800">
                  {consultation.status === 'MISSED_CLIENT_NO_SHOW' &&
                    (language === 'pl' ? 'Oznaczono jako: Klient nie dołączył' : 'Marked as: Client no-show')}
                  {consultation.status === 'MISSED_CONSULTANT_NO_SHOW' &&
                    (language === 'pl' ? 'Oznaczono jako: Konsultant nie dołączył' : 'Marked as: Consultant no-show')}
                  {consultation.status === 'MISSED_BOTH_ABSENT' &&
                    (language === 'pl' ? 'Oznaczono jako: Obie strony nieobecne' : 'Marked as: Both sides absent')}
                </p>
              </div>
            </div>
          </div>

          {/* Claim Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-900 mb-3">
              {language === 'pl' ? 'Twoje zgłoszenie' : 'Your claim'}
            </label>
            <div className="space-y-2">
              <button
                onClick={() => setClaim('I_WAS_PRESENT')}
                className={`w-full p-4 border-2 rounded-lg text-left transition-all ${
                  claim === 'I_WAS_PRESENT'
                    ? 'border-indigo-600 bg-indigo-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                      claim === 'I_WAS_PRESENT'
                        ? 'border-indigo-600 bg-indigo-600'
                        : 'border-gray-300'
                    }`}
                  >
                    {claim === 'I_WAS_PRESENT' && (
                      <CheckCircle className="w-4 h-4 text-white" />
                    )}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-gray-900">
                      {language === 'pl' ? 'Byłem obecny' : 'I was present'}
                    </p>
                    <p className="text-xs text-gray-600">
                      {language === 'pl'
                        ? 'Dołączyłem do spotkania, ale system nie zarejestrował mojej obecności'
                        : 'I joined the meeting but the system didn\'t register my attendance'}
                    </p>
                  </div>
                </div>
              </button>

              <button
                onClick={() => setClaim('TECHNICAL_ISSUE')}
                className={`w-full p-4 border-2 rounded-lg text-left transition-all ${
                  claim === 'TECHNICAL_ISSUE'
                    ? 'border-indigo-600 bg-indigo-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                      claim === 'TECHNICAL_ISSUE'
                        ? 'border-indigo-600 bg-indigo-600'
                        : 'border-gray-300'
                    }`}
                  >
                    {claim === 'TECHNICAL_ISSUE' && (
                      <CheckCircle className="w-4 h-4 text-white" />
                    )}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-gray-900">
                      {language === 'pl' ? 'Problem techniczny' : 'Technical issue'}
                    </p>
                    <p className="text-xs text-gray-600">
                      {language === 'pl'
                        ? 'Problemy z połączeniem, platformą lub sprzętem uniemożliwiły dołączenie'
                        : 'Connection, platform, or hardware issues prevented me from joining'}
                    </p>
                  </div>
                </div>
              </button>

              <button
                onClick={() => setClaim('OTHER')}
                className={`w-full p-4 border-2 rounded-lg text-left transition-all ${
                  claim === 'OTHER'
                    ? 'border-indigo-600 bg-indigo-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                      claim === 'OTHER'
                        ? 'border-indigo-600 bg-indigo-600'
                        : 'border-gray-300'
                    }`}
                  >
                    {claim === 'OTHER' && (
                      <CheckCircle className="w-4 h-4 text-white" />
                    )}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-gray-900">
                      {language === 'pl' ? 'Inne' : 'Other'}
                    </p>
                    <p className="text-xs text-gray-600">
                      {language === 'pl'
                        ? 'Opisz szczegóły poniżej'
                        : 'Describe details below'}
                    </p>
                  </div>
                </div>
              </button>
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-gray-900 mb-2">
              {language === 'pl' ? 'Opisz co się stało' : 'Describe what happened'}
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={
                language === 'pl'
                  ? 'Podaj jak najwięcej szczegółów: o której godzinie próbowałeś dołączyć, jakie kroki podjąłeś, czy były jakieś komunikaty błędów...'
                  : 'Provide as many details as possible: what time you tried to join, what steps you took, any error messages...'
              }
              rows={6}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:border-transparent resize-none text-sm"
            />
            <p className="text-xs text-gray-500 mt-2">
              {language === 'pl'
                ? 'Im więcej szczegółów, tym szybciej rozwiążemy sprawę'
                : 'The more details, the faster we can resolve this'}
            </p>
          </div>

          {/* Evidence Upload */}
          <div>
            <label className="block text-sm font-medium text-gray-900 mb-2">
              {language === 'pl' ? 'Dowody (opcjonalnie)' : 'Evidence (optional)'}
            </label>
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-indigo-400 transition-colors">
              <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
              <label className="cursor-pointer">
                <span className="text-sm text-indigo-600 hover:text-indigo-700 font-medium">
                  {language === 'pl' ? 'Dodaj zrzuty ekranu' : 'Upload screenshots'}
                </span>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
              <p className="text-xs text-gray-500 mt-1">
                {language === 'pl'
                  ? 'PNG, JPG do 5MB każdy'
                  : 'PNG, JPG up to 5MB each'}
              </p>
            </div>

            {screenshots.length > 0 && (
              <div className="mt-3 space-y-2">
                {screenshots.map((file, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-2 bg-gray-50 rounded-lg"
                  >
                    <div className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-green-600" />
                      <span className="text-sm text-gray-900">{file.name}</span>
                    </div>
                    <button
                      onClick={() => setScreenshots(screenshots.filter((_, i) => i !== index))}
                      className="text-xs text-red-600 hover:text-red-700"
                    >
                      {language === 'pl' ? 'Usuń' : 'Remove'}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Info */}
          <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <div className="flex items-start gap-2">
              <MessageCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-blue-900 mb-1">
                  {language === 'pl' ? 'Co się dalej stanie?' : 'What happens next?'}
                </p>
                <ul className="text-xs text-blue-800 space-y-1 ml-4 list-disc">
                  <li>
                    {language === 'pl'
                      ? 'Administrator przejrzy zgłoszenie w ciągu 24h'
                      : 'Admin will review your dispute within 24h'}
                  </li>
                  <li>
                    {language === 'pl'
                      ? 'Możemy poprosić o dodatkowe informacje'
                      : 'We may ask for additional information'}
                  </li>
                  <li>
                    {language === 'pl'
                      ? 'Podejmiemy najbardziej fair decyzję dla obu stron'
                      : 'We\'ll make the fairest decision for both parties'}
                  </li>
                  <li>
                    {language === 'pl'
                      ? 'Otrzymasz powiadomienie z wynikiem'
                      : 'You\'ll receive a notification with the outcome'}
                  </li>
                </ul>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-3 pt-4 border-t border-gray-200">
            <Button
              onClick={onClose}
              variant="outline"
              className="flex-1"
              disabled={isSubmitting}
            >
              {language === 'pl' ? 'Anuluj' : 'Cancel'}
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={!description.trim() || isSubmitting}
              className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white"
            >
              {isSubmitting
                ? (language === 'pl' ? 'Wysyłanie...' : 'Submitting...')
                : (language === 'pl' ? 'Wyślij zgłoszenie' : 'Submit dispute')}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
