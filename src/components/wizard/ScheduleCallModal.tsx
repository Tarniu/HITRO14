import { useState } from 'react';
import { X, Calendar, Clock, Phone, Video, Users, MessageCircle, CheckCircle, AlertCircle } from 'lucide-react';
import { useI18n } from '../../contexts/I18nContext';
import { motion, AnimatePresence } from 'motion/react';

export type ScheduleCallData = {
  preferredDate: string;
  preferredTimeSlot: 'morning' | 'afternoon' | 'evening' | null;
  callType: 'phone' | 'video' | 'in-person' | null;
  phoneNumber: string;
  topicsToDiscuss: string[];
  additionalNotes: string;
};

type ScheduleCallModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: ScheduleCallData) => void;
  projectSummary: {
    packageName: string;
    estimatedBudget: string;
    preferredStartDate?: string;
  };
  initialData?: ScheduleCallData; // For reschedule mode
  isReschedule?: boolean;
};

export function ScheduleCallModal({ 
  isOpen, 
  onClose, 
  onSubmit, 
  projectSummary, 
  initialData,
  isReschedule = false 
}: ScheduleCallModalProps) {
  const { language } = useI18n();

  const [formData, setFormData] = useState<ScheduleCallData>(
    initialData || {
      preferredDate: '',
      preferredTimeSlot: null,
      callType: 'video',
      phoneNumber: '',
      topicsToDiscuss: [],
      additionalNotes: ''
    }
  );

  const [step, setStep] = useState<'form' | 'success'>('form');

  const topics = [
    { id: 'budget', label: language === 'pl' ? 'Budżet i koszty' : 'Budget and costs' },
    { id: 'timeline', label: language === 'pl' ? 'Harmonogram realizacji' : 'Project timeline' },
    { id: 'creative', label: language === 'pl' ? 'Kierunek kreatywny' : 'Creative direction' },
    { id: 'team', label: language === 'pl' ? 'Skład zespołu' : 'Team composition' },
    { id: 'technical', label: language === 'pl' ? 'Aspekty techniczne' : 'Technical aspects' },
    { id: 'other', label: language === 'pl' ? 'Inne kwestie' : 'Other matters' }
  ];

  const timeSlots = [
    { id: 'morning', label: language === 'pl' ? 'Rano (9:00 - 12:00)' : 'Morning (9:00 AM - 12:00 PM)', icon: '🌅' },
    { id: 'afternoon', label: language === 'pl' ? 'Po południu (12:00 - 17:00)' : 'Afternoon (12:00 PM - 5:00 PM)', icon: '☀️' },
    { id: 'evening', label: language === 'pl' ? 'Wieczór (17:00 - 20:00)' : 'Evening (5:00 PM - 8:00 PM)', icon: '🌆' }
  ];

  const callTypes = [
    { 
      id: 'video', 
      label: language === 'pl' ? 'Wideorozmowa' : 'Video call',
      description: language === 'pl' ? 'Google Meet lub Zoom' : 'Google Meet or Zoom',
      icon: Video 
    },
    { 
      id: 'phone', 
      label: language === 'pl' ? 'Rozmowa telefoniczna' : 'Phone call',
      description: language === 'pl' ? 'Zadzwonimy na podany numer' : 'We\'ll call your number',
      icon: Phone 
    },
    { 
      id: 'in-person', 
      label: language === 'pl' ? 'Spotkanie osobiste' : 'In-person meeting',
      description: language === 'pl' ? 'W naszym biurze lub u Ciebie' : 'At our office or yours',
      icon: Users 
    }
  ];

  const toggleTopic = (topicId: string) => {
    setFormData(prev => ({
      ...prev,
      topicsToDiscuss: prev.topicsToDiscuss.includes(topicId)
        ? prev.topicsToDiscuss.filter(t => t !== topicId)
        : [...prev.topicsToDiscuss, topicId]
    }));
  };

  const canSubmit = () => {
    return formData.preferredDate && 
           formData.preferredTimeSlot && 
           formData.callType &&
           (formData.callType !== 'phone' || formData.phoneNumber) &&
           formData.topicsToDiscuss.length > 0;
  };

  const handleSubmit = () => {
    if (canSubmit()) {
      onSubmit(formData);
      setStep('success');
    }
  };

  const handleClose = () => {
    setStep('form');
    setFormData({
      preferredDate: '',
      preferredTimeSlot: null,
      callType: 'video',
      phoneNumber: '',
      topicsToDiscuss: [],
      additionalNotes: ''
    });
    onClose();
  };

  // Get minimum date (tomorrow)
  const getMinDate = () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split('T')[0];
  };

  // Get maximum date (2 weeks from now)
  const getMaxDate = () => {
    const twoWeeks = new Date();
    twoWeeks.setDate(twoWeeks.getDate() + 14);
    return twoWeeks.toISOString().split('T')[0];
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={handleClose}
          className="absolute inset-0 bg-black bg-opacity-50"
        />

        {/* Modal */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="relative bg-white rounded-2xl shadow-2xl max-w-3xl w-full mx-4 max-h-[90vh] overflow-hidden"
        >
          {step === 'form' ? (
            <>
              {/* Header */}
              <div className="bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-5 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
                    <MessageCircle className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h2 className="text-2xl text-white">
                      {isReschedule
                        ? (language === 'pl' ? 'Zmień termin rozmowy' : 'Reschedule call')
                        : (language === 'pl' ? 'Umów bezpłatną rozmowę z producentem o Twoim projekcie' : 'Schedule a free call with a producer about your project')}
                    </h2>
                    <p className="text-sm text-blue-100">
                      {isReschedule
                        ? (language === 'pl' ? 'Wybierz nowy termin rozmowy z producentem' : 'Choose a new time for your call with the producer')
                        : (language === 'pl' 
                          ? 'Zazwyczaj trwa 15–30 minut. Jeśli okaże się, że potrzebujesz głębszego omówienia, zaproponujemy warsztat lub dłuższą konsultację (opcjonalnie płatną).'
                          : 'Usually takes 15-30 minutes. If it turns out you need a deeper discussion, we\'ll suggest a workshop or longer consultation (optionally paid).')}
                    </p>
                  </div>
                </div>
                <button
                  onClick={handleClose}
                  className="flex items-center justify-center w-10 h-10 hover:bg-white hover:bg-opacity-10 rounded-lg transition-all"
                  aria-label="Close"
                >
                  <X className="w-5 h-5 text-white" />
                </button>
              </div>

              {/* Content - Scrollable */}
              <div className="overflow-y-auto" style={{ maxHeight: 'calc(90vh - 200px)' }}>
                <div className="p-6">
                  {/* Project Summary */}
                  <div className="mb-6 p-4 bg-gradient-to-br from-indigo-50 to-blue-50 rounded-lg border border-indigo-200">
                    <h3 className="text-sm text-indigo-900 mb-2">
                      {language === 'pl' ? '📋 Twój projekt:' : '📋 Your project:'}
                    </h3>
                    <div className="space-y-1 text-sm">
                      <p className="text-gray-900">
                        <strong>{language === 'pl' ? 'Pakiet:' : 'Package:'}</strong> {projectSummary.packageName}
                      </p>
                      <p className="text-gray-900">
                        <strong>{language === 'pl' ? 'Szacowany budżet:' : 'Estimated budget:'}</strong> {projectSummary.estimatedBudget}
                      </p>
                      {projectSummary.preferredStartDate && (
                        <p className="text-gray-900">
                          <strong>{language === 'pl' ? 'Preferowana data startu:' : 'Preferred start date:'}</strong> {projectSummary.preferredStartDate}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Call Type Selection */}
                  <div className="mb-6">
                    <label className="block text-gray-900 mb-3">
                      {language === 'pl' ? 'Preferowany typ rozmowy' : 'Preferred call type'}
                    </label>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      {callTypes.map((type) => {
                        const Icon = type.icon;
                        const isSelected = formData.callType === type.id;
                        return (
                          <button
                            key={type.id}
                            onClick={() => setFormData({ ...formData, callType: type.id as any })}
                            className={`p-4 rounded-lg border-2 transition-all text-left ${
                              isSelected
                                ? 'border-indigo-600 bg-indigo-50'
                                : 'border-gray-200 hover:border-indigo-300'
                            }`}
                          >
                            <div className="flex items-center gap-2 mb-2">
                              <Icon className={`w-5 h-5 ${isSelected ? 'text-indigo-600' : 'text-gray-400'}`} />
                              <span className={`${isSelected ? 'text-indigo-900' : 'text-gray-900'}`}>
                                {type.label}
                              </span>
                            </div>
                            <p className="text-xs text-gray-600">{type.description}</p>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Phone Number (if phone call selected) */}
                  {formData.callType === 'phone' && (
                    <div className="mb-6">
                      <label className="block text-gray-900 mb-2">
                        {language === 'pl' ? 'Numer telefonu' : 'Phone number'}
                        <span className="text-red-500 ml-1">*</span>
                      </label>
                      <input
                        type="tel"
                        value={formData.phoneNumber}
                        onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })}
                        placeholder={language === 'pl' ? '+48 123 456 789' : '+1 234 567 890'}
                        className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-indigo-600 focus:outline-none"
                      />
                    </div>
                  )}

                  {/* Preferred Date */}
                  <div className="mb-6">
                    <label className="block text-gray-900 mb-2">
                      {language === 'pl' ? 'Preferowana data' : 'Preferred date'}
                      <span className="text-red-500 ml-1">*</span>
                    </label>
                    <div className="relative">
                      <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <input
                        type="date"
                        value={formData.preferredDate}
                        onChange={(e) => setFormData({ ...formData, preferredDate: e.target.value })}
                        min={getMinDate()}
                        max={getMaxDate()}
                        className="w-full pl-12 pr-4 py-3 border-2 border-gray-300 rounded-lg focus:border-indigo-600 focus:outline-none"
                      />
                    </div>
                    <p className="text-xs text-gray-600 mt-1">
                      {language === 'pl' 
                        ? 'Rozmowy są dostępne od jutra do 2 tygodni w przyszłości'
                        : 'Calls are available from tomorrow to 2 weeks ahead'}
                    </p>
                  </div>

                  {/* Preferred Time Slot */}
                  <div className="mb-6">
                    <label className="block text-gray-900 mb-3">
                      {language === 'pl' ? 'Preferowana pora dnia' : 'Preferred time of day'}
                      <span className="text-red-500 ml-1">*</span>
                    </label>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      {timeSlots.map((slot) => {
                        const isSelected = formData.preferredTimeSlot === slot.id;
                        return (
                          <button
                            key={slot.id}
                            onClick={() => setFormData({ ...formData, preferredTimeSlot: slot.id as any })}
                            className={`p-3 rounded-lg border-2 transition-all text-left ${
                              isSelected
                                ? 'border-indigo-600 bg-indigo-50'
                                : 'border-gray-200 hover:border-indigo-300'
                            }`}
                          >
                            <div className="flex items-center gap-2">
                              <span className="text-xl">{slot.icon}</span>
                              <span className={`text-sm ${isSelected ? 'text-indigo-900' : 'text-gray-900'}`}>
                                {slot.label}
                              </span>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Topics to Discuss */}
                  <div className="mb-6">
                    <label className="block text-gray-900 mb-3">
                      {language === 'pl' ? 'O czym chcesz porozmawiać?' : 'What would you like to discuss?'}
                      <span className="text-red-500 ml-1">*</span>
                    </label>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                      {topics.map((topic) => {
                        const isSelected = formData.topicsToDiscuss.includes(topic.id);
                        return (
                          <button
                            key={topic.id}
                            onClick={() => toggleTopic(topic.id)}
                            className={`p-3 rounded-lg border-2 transition-all text-sm ${
                              isSelected
                                ? 'border-indigo-600 bg-indigo-50 text-indigo-900'
                                : 'border-gray-200 hover:border-indigo-300 text-gray-700'
                            }`}
                          >
                            <div className="flex items-center gap-2">
                              {isSelected && <CheckCircle className="w-4 h-4 text-indigo-600 flex-shrink-0" />}
                              <span>{topic.label}</span>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Additional Notes */}
                  <div className="mb-6">
                    <label className="block text-gray-900 mb-2">
                      {language === 'pl' ? 'Dodatkowe informacje' : 'Additional information'}
                      <span className="text-gray-500 text-sm ml-2">
                        ({language === 'pl' ? 'opcjonalne' : 'optional'})
                      </span>
                    </label>
                    <textarea
                      value={formData.additionalNotes}
                      onChange={(e) => setFormData({ ...formData, additionalNotes: e.target.value })}
                      rows={4}
                      placeholder={language === 'pl' 
                        ? 'Czy jest coś konkretnego, o czym chciałbyś porozmawiać podczas rozmowy?'
                        : 'Is there anything specific you\'d like to discuss during the call?'}
                      className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-indigo-600 focus:outline-none"
                    />
                  </div>

                  {/* Info Box */}
                  <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                    <div className="flex items-start gap-3">
                      <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                      <div className="text-sm text-blue-900">
                        <p className="mb-2">
                          {language === 'pl' 
                            ? '💡 Co dalej po umówieniu rozmowy?'
                            : '💡 What happens after scheduling?'}
                        </p>
                        <ul className="space-y-1 text-blue-800 ml-4">
                          <li>• {language === 'pl' 
                            ? 'Otrzymasz email z potwierdzeniem i linkiem do rozmowy'
                            : 'You\'ll receive a confirmation email with the call link'}</li>
                          <li>• {language === 'pl' 
                            ? 'Producent przygotuje się na podstawie Twojego projektu'
                            : 'The producer will prepare based on your project details'}</li>
                          <li>• {language === 'pl' 
                            ? 'Rozmowa zazwyczaj trwa 15-30 minut'
                            : 'The call typically takes 15-30 minutes'}</li>
                          <li>• {language === 'pl' 
                            ? 'Możesz anulować lub przełożyć rozmowę do 24h przed'
                            : 'You can cancel or reschedule up to 24h before'}</li>
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Footer - Sticky */}
              <div className="sticky bottom-0 border-t border-gray-200 px-6 py-4 flex items-center justify-between bg-gray-50">
                <button
                  onClick={handleClose}
                  className="px-4 py-2 text-gray-600 hover:text-gray-900 transition-colors"
                >
                  {language === 'pl' ? 'Wróć' : 'Back'}
                </button>
                <button
                  onClick={handleSubmit}
                  disabled={!canSubmit()}
                  className={`px-6 py-3 rounded-lg transition-all ${
                    canSubmit()
                      ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:shadow-lg'
                      : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  }`}
                >
                  {language === 'pl' ? 'Umów spotkanie' : 'Schedule meeting'}
                </button>
              </div>
            </>
          ) : (
            // Success State
            <div className="p-8 text-center">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', duration: 0.5 }}
                className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6"
              >
                <CheckCircle className="w-10 h-10 text-green-600" />
              </motion.div>

              <h3 className="text-2xl text-gray-900 mb-3">
                {language === 'pl' ? 'Rozmowa została umówiona!' : 'Call scheduled successfully!'}
              </h3>

              <p className="text-gray-700 mb-6 max-w-md mx-auto">
                {language === 'pl'
                  ? 'Otrzymasz wkrótce email z potwierdzeniem i szczegółami rozmowy. Producent skontaktuje się z Tobą w wybranym terminie.'
                  : 'You\'ll receive a confirmation email with call details shortly. The producer will contact you at the scheduled time.'}
              </p>

              <div className="p-4 bg-indigo-50 rounded-lg border border-indigo-200 mb-6 max-w-md mx-auto">
                <div className="flex items-center gap-2 mb-2">
                  <Calendar className="w-5 h-5 text-indigo-600" />
                  <span className="text-indigo-900">
                    {new Date(formData.preferredDate).toLocaleDateString(language === 'pl' ? 'pl-PL' : 'en-US', {
                      weekday: 'long',
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="w-5 h-5 text-indigo-600" />
                  <span className="text-indigo-900">
                    {timeSlots.find(s => s.id === formData.preferredTimeSlot)?.label}
                  </span>
                </div>
              </div>

              <div className="flex gap-3 justify-center">
                <button
                  onClick={handleClose}
                  className="px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg hover:shadow-lg transition-all"
                >
                  {language === 'pl' ? 'Gotowe' : 'Done'}
                </button>
              </div>

              <p className="text-sm text-gray-600 mt-6">
                {language === 'pl' 
                  ? 'Link do zarządzania rozmową zostanie wysłany na Twój email'
                  : 'A link to manage your call will be sent to your email'}
              </p>
            </div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
}