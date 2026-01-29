import { motion, AnimatePresence } from 'motion/react';
import { X, Check, Clock, Calendar, DollarSign, AlertTriangle, FileText, ChevronRight } from 'lucide-react';
import { useI18n } from '../../../contexts/I18nContext';
import { useState } from 'react';

interface OfferSimulationModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function OfferSimulationModal({ isOpen, onClose }: OfferSimulationModalProps) {
  const { language } = useI18n();
  const [step, setStep] = useState<'offer' | 'accepted' | 'declined'>('offer');

  const handleAccept = () => {
    setStep('accepted');
  };

  const handleDecline = () => {
    setStep('declined');
  };

  const reset = () => {
    setStep('offer');
    onClose();
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm" onClick={reset}>
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          onClick={(e) => e.stopPropagation()}
          className="bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden flex flex-col max-h-[90vh]"
        >
          {/* Header */}
          <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 bg-blue-100 text-blue-700 text-xs font-bold uppercase rounded tracking-wider">
                DEMO
              </span>
              <span className="text-sm text-gray-500 font-medium">
                {language === 'pl' ? 'Symulacja oferty' : 'Offer Simulation'}
              </span>
            </div>
            <button onClick={reset} className="text-gray-400 hover:text-gray-600">
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Content */}
          <div className="p-6 overflow-y-auto">
            {step === 'offer' && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-xl font-bold text-gray-900 leading-tight mb-1">
                    Commercial Shoot: "Summer Vibes"
                  </h3>
                  <p className="text-gray-500 text-sm">Client: Red Energy Drink • Campaign 2026</p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 bg-gray-50 rounded-lg border border-gray-100">
                    <div className="flex items-center gap-2 text-gray-500 text-xs uppercase font-semibold mb-1">
                      <Calendar className="w-3 h-3" />
                      {language === 'pl' ? 'Termin' : 'Date'}
                    </div>
                    <div className="font-medium text-gray-900">24-25 June 2026</div>
                  </div>
                  <div className="p-3 bg-gray-50 rounded-lg border border-gray-100">
                    <div className="flex items-center gap-2 text-gray-500 text-xs uppercase font-semibold mb-1">
                      <Clock className="w-3 h-3" />
                      {language === 'pl' ? 'Czas trwania' : 'Duration'}
                    </div>
                    <div className="font-medium text-gray-900">2 days (20h total)</div>
                  </div>
                  <div className="p-3 bg-green-50 rounded-lg border border-green-100 col-span-2">
                    <div className="flex items-center gap-2 text-green-700 text-xs uppercase font-semibold mb-1">
                      <DollarSign className="w-3 h-3" />
                      {language === 'pl' ? 'Estymowane wynagrodzenie' : 'Estimated Payout'}
                    </div>
                    <div className="font-bold text-green-800 text-lg">3 200 PLN + VAT</div>
                    <div className="text-xs text-green-600 mt-0.5">B2B Settlement • 7 days payment</div>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex items-start gap-3">
                    <FileText className="w-5 h-5 text-gray-400 mt-0.5" />
                    <div>
                      <div className="text-sm font-medium text-gray-900">Scope of Work</div>
                      <p className="text-sm text-gray-600">Camera Operator (Sony FX3 provided). Run & Gun style. 3 locations in Warsaw.</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <AlertTriangle className="w-5 h-5 text-amber-500 mt-0.5" />
                    <div>
                      <div className="text-sm font-medium text-gray-900">Risks & Requirements</div>
                      <p className="text-sm text-gray-600">Outdoor shoot. Rain contingency planned. Own car required.</p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {step === 'accepted' && (
              <div className="text-center py-8">
                <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4 animate-bounce">
                  <Check className="w-8 h-8" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-2">
                  {language === 'pl' ? 'Oferta zaakceptowana!' : 'Offer Accepted!'}
                </h3>
                <p className="text-gray-600 mb-8">
                  {language === 'pl' 
                    ? 'W prawdziwym projekcie teraz zobaczysz listę zadań i licznik czasu SLA.' 
                    : 'In a real project, you would now see the task list and SLA timers.'}
                </p>
                <div className="bg-gray-50 rounded-lg p-4 text-left border border-gray-200">
                  <div className="text-xs font-semibold text-gray-400 uppercase mb-2">Next Steps (Demo)</div>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-sm text-gray-700">
                      <div className="w-4 h-4 rounded-full border border-gray-300"></div>
                      <span>Confirm gear list</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-700">
                      <div className="w-4 h-4 rounded-full border border-gray-300"></div>
                      <span>Sign specific NDA</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {step === 'declined' && (
              <div className="text-center py-8">
                <div className="w-16 h-16 bg-gray-100 text-gray-500 rounded-full flex items-center justify-center mx-auto mb-4">
                  <X className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">
                  {language === 'pl' ? 'Oferta odrzucona' : 'Offer Declined'}
                </h3>
                <p className="text-gray-600 mb-6">
                  {language === 'pl'
                    ? 'Dzięki za informację. To pomaga nam lepiej dopasować przyszłe oferty.'
                    : 'Thanks for the feedback. This helps us match future offers better.'}
                </p>
                <div className="text-sm text-gray-500 bg-gray-50 p-3 rounded-lg">
                  {language === 'pl'
                    ? 'W prawdziwej ofercie poprosimy Cię o podanie powodu (np. "Za niska stawka", "Zajęty termin").'
                    : 'In a real offer, we will ask for a reason (e.g., "Rate too low", "Date conflict").'}
                </div>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="p-6 border-t border-gray-100 bg-gray-50">
            {step === 'offer' ? (
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={handleDecline}
                  className="px-4 py-3 bg-white border border-gray-200 text-gray-700 font-semibold rounded-lg hover:bg-gray-50 hover:border-gray-300 transition-colors"
                >
                  {language === 'pl' ? 'Odrzuć' : 'Decline'}
                </button>
                <button
                  onClick={handleAccept}
                  className="px-4 py-3 bg-black text-white font-semibold rounded-lg hover:bg-gray-800 transition-colors shadow-lg shadow-black/10 flex items-center justify-center gap-2"
                >
                  {language === 'pl' ? 'Akceptuję' : 'Accept'}
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                onClick={reset}
                className="w-full px-4 py-3 bg-white border border-gray-200 text-gray-700 font-semibold rounded-lg hover:bg-gray-50 transition-colors"
              >
                {language === 'pl' ? 'Zamknij demo' : 'Close Demo'}
              </button>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
