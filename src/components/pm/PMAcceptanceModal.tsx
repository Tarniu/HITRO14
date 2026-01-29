/**
 * PM ACCEPTANCE MODAL
 * 
 * Modal for PM to accept/decline project offers
 * Includes capacity meter, load score breakdown, and SLA timer
 */

import { useState, useEffect } from 'react';
import { X, Clock, DollarSign, AlertTriangle, CheckCircle, XCircle } from 'lucide-react';
import { Order } from '../../contexts/OrderContext';
import { useI18n } from '../../contexts/I18nContext';
import { 
  calculateLoadScore, 
  calculateCurrentCapacity,
  canAcceptProject,
  extractRiskFlags
} from '../../services/pmLoadScoreService';
import { calculatePMCompensation } from '../../services/compensationCalculatorService';
import { CapacityMeter } from './CapacityMeter';
import { LoadScoreBreakdown } from './LoadScoreBreakdown';
import { RiskSummaryChips } from './RiskSummaryChips';
import { CompensationBreakdown } from './CompensationBreakdown';
import { toast } from 'sonner';

type PMAcceptanceModalProps = {
  order: Order;
  pmId: string;
  pmName: string;
  currentUnits: number;
  maxUnits: number;
  compensationAmount: number;
  compensationCurrency: string;
  offerDeadline: Date;
  activeOrders: Order[];
  onAccept: () => void;
  onDecline: (reason: string, reasonText?: string) => void;
  onClose: () => void;
};

const DECLINE_REASONS = [
  { value: 'TIME_UNAVAILABLE', labelPl: 'Brak dostępności w tym czasie', labelEn: 'Not available at this time' },
  { value: 'PROJECT_CONFLICT', labelPl: 'Konflikt z innym projektem', labelEn: 'Conflict with another project' },
  { value: 'DEADLINE_TOO_SHORT', labelPl: 'Za krótki deadline', labelEn: 'Deadline too short' },
  { value: 'SCOPE_UNCLEAR', labelPl: 'Niejasny scope', labelEn: 'Unclear scope' },
  { value: 'CAPACITY_EXCEEDED', labelPl: 'Przekroczenie capacity', labelEn: 'Capacity exceeded' },
  { value: 'OTHER', labelPl: 'Inny powód', labelEn: 'Other reason' }
];

export function PMAcceptanceModal({
  order,
  pmId,
  pmName,
  currentUnits,
  maxUnits,
  compensationAmount,
  compensationCurrency,
  offerDeadline,
  activeOrders,
  onAccept,
  onDecline,
  onClose
}: PMAcceptanceModalProps) {
  const { t, language } = useI18n();
  const [timeRemaining, setTimeRemaining] = useState('');
  const [isExpired, setIsExpired] = useState(false);
  const [showDeclineForm, setShowDeclineForm] = useState(false);
  const [declineReason, setDeclineReason] = useState('');
  const [declineReasonText, setDeclineReasonText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Calculate load score
  const loadScoreBreakdown = calculateLoadScore(order);
  const riskFlags = extractRiskFlags(order, loadScoreBreakdown);
  
  // Calculate compensation (NEW!)
  const compensation = calculatePMCompensation(order, undefined, undefined, language);
  
  // Check capacity
  const capacityCheck = canAcceptProject(currentUnits, loadScoreBreakdown.capacityUnits, maxUnits);
  const canAcceptWithoutOverride = capacityCheck.canAccept;

  // SLA Timer
  useEffect(() => {
    const updateTimer = () => {
      const now = new Date();
      const deadline = new Date(offerDeadline);
      const diff = deadline.getTime() - now.getTime();

      if (diff <= 0) {
        setIsExpired(true);
        setTimeRemaining('Expired');
        return;
      }

      const hours = Math.floor(diff / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);

      setTimeRemaining(`${hours}h ${minutes}m ${seconds}s`);
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);

    return () => clearInterval(interval);
  }, [offerDeadline]);

  const handleAccept = async () => {
    if (isExpired) {
      toast.error(language === 'pl' ? 'Oferta wygasła' : 'Offer expired');
      return;
    }

    if (!canAcceptWithoutOverride) {
      toast.error(
        language === 'pl' 
          ? 'Przekroczenie limitu capacity. Poproś admina o override.'
          : 'Capacity limit exceeded. Request admin override.'
      );
      return;
    }

    setIsSubmitting(true);
    try {
      await onAccept();
      toast.success(language === 'pl' ? 'Projekt zaakceptowany!' : 'Project accepted!');
      onClose();
    } catch (error) {
      toast.error(language === 'pl' ? 'Błąd akceptacji' : 'Error accepting project');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDecline = async () => {
    if (!declineReason) {
      toast.error(language === 'pl' ? 'Wybierz powód odrzucenia' : 'Select decline reason');
      return;
    }

    if (declineReason === 'OTHER' && !declineReasonText.trim()) {
      toast.error(language === 'pl' ? 'Opisz powód odrzucenia' : 'Describe decline reason');
      return;
    }

    setIsSubmitting(true);
    try {
      await onDecline(declineReason, declineReasonText);
      toast.success(language === 'pl' ? 'Projekt odrzucony' : 'Project declined');
      onClose();
    } catch (error) {
      toast.error(language === 'pl' ? 'Błąd odrzucenia' : 'Error declining project');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-200 bg-gradient-to-r from-purple-50 to-blue-50 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-gray-900">
              {language === 'pl' ? 'Nowa oferta projektu' : 'New Project Offer'}
            </h2>
            <p className="text-sm text-gray-600">
              {order.packageName || order.id}
            </p>
          </div>

          <button onClick={onClose} className="p-2 hover:bg-white/50 rounded-lg transition-colors">
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {/* Content - Scrollable */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* SLA Timer */}
          <div className={`rounded-lg p-4 border-2 ${
            isExpired ? 'bg-red-50 border-red-300' :
            timeRemaining.startsWith('0h') ? 'bg-orange-50 border-orange-300' :
            'bg-blue-50 border-blue-300'
          }`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Clock className={`w-6 h-6 ${
                  isExpired ? 'text-red-600' :
                  timeRemaining.startsWith('0h') ? 'text-orange-600' :
                  'text-blue-600'
                }`} />
                <div>
                  <div className="text-sm text-gray-600">
                    {language === 'pl' ? 'Czas na odpowiedź:' : 'Time to respond:'}
                  </div>
                  <div className={`text-2xl font-bold ${
                    isExpired ? 'text-red-600' :
                    timeRemaining.startsWith('0h') ? 'text-orange-600' :
                    'text-blue-600'
                  }`}>
                    {timeRemaining}
                  </div>
                </div>
              </div>

              {isExpired && (
                <div className="px-3 py-1 bg-red-600 text-white rounded-full text-sm font-semibold">
                  {language === 'pl' ? 'WYGASŁO' : 'EXPIRED'}
                </div>
              )}
            </div>
          </div>

          {/* Risk Summary Chips */}
          <RiskSummaryChips flags={riskFlags} language={language} />

          {/* Capacity Meter */}
          <CapacityMeter
            currentUnits={currentUnits}
            maxUnits={maxUnits}
            projectUnits={loadScoreBreakdown.capacityUnits}
            language={language}
            showProjectImpact={true}
          />

          {/* Load Score Breakdown */}
          <LoadScoreBreakdown breakdown={loadScoreBreakdown} language={language} />

          {/* Compensation Breakdown (NEW!) */}
          <CompensationBreakdown
            compensation={compensation}
            language={language}
            showPotential={true}
            compact={false}
          />

          {/* Project Details */}
          <div className="border border-gray-200 rounded-lg p-4 space-y-3">
            <div className="font-medium text-gray-900">
              {language === 'pl' ? 'Szczegóły projektu:' : 'Project details:'}
            </div>

            <div className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <span className="text-gray-600">{language === 'pl' ? 'Klient:' : 'Client:'}</span>
                <span className="ml-2 font-medium text-gray-900">{order.clientName || 'N/A'}</span>
              </div>
              <div>
                <span className="text-gray-600">{language === 'pl' ? 'Data realizacji:' : 'Shoot date:'}</span>
                <span className="ml-2 font-medium text-gray-900">
                  {order.shootDate ? new Date(order.shootDate).toLocaleDateString() : 'TBD'}
                </span>
              </div>
              <div>
                <span className="text-gray-600">{language === 'pl' ? 'Wartość projektu:' : 'Project value:'}</span>
                <span className="ml-2 font-medium text-gray-900">
                  {order.totalPrice?.toLocaleString()} {order.currency}
                </span>
              </div>
              <div>
                <span className="text-gray-600">{language === 'pl' ? 'Lokalizacja:' : 'Location:'}</span>
                <span className="ml-2 font-medium text-gray-900">{order.location || 'TBD'}</span>
              </div>
            </div>
          </div>

          {/* Decline Form */}
          {showDeclineForm && (
            <div className="border-2 border-orange-300 bg-orange-50 rounded-lg p-4 space-y-4">
              <div className="font-medium text-orange-900">
                {language === 'pl' ? 'Powód odrzucenia:' : 'Decline reason:'}
              </div>

              <select
                value={declineReason}
                onChange={(e) => setDeclineReason(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg"
              >
                <option value="">
                  {language === 'pl' ? 'Wybierz powód...' : 'Select reason...'}
                </option>
                {DECLINE_REASONS.map(reason => (
                  <option key={reason.value} value={reason.value}>
                    {language === 'pl' ? reason.labelPl : reason.labelEn}
                  </option>
                ))}
              </select>

              {declineReason === 'OTHER' && (
                <textarea
                  value={declineReasonText}
                  onChange={(e) => setDeclineReasonText(e.target.value)}
                  placeholder={language === 'pl' ? 'Opisz powód...' : 'Describe reason...'}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                />
              )}
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="px-6 py-4 border-t border-gray-200 bg-gray-50 flex gap-3">
          {!showDeclineForm ? (
            <>
              <button
                onClick={() => setShowDeclineForm(true)}
                disabled={isExpired || isSubmitting}
                className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                <XCircle className="w-5 h-5" />
                {language === 'pl' ? 'Odrzuć' : 'Decline'}
              </button>

              <button
                onClick={handleAccept}
                disabled={isExpired || !canAcceptWithoutOverride || isSubmitting}
                className="flex-1 px-6 py-3 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                <CheckCircle className="w-5 h-5" />
                {language === 'pl' ? 'Akceptuj projekt' : 'Accept Project'}
              </button>
            </>
          ) : (
            <>
              <button
                onClick={() => {
                  setShowDeclineForm(false);
                  setDeclineReason('');
                  setDeclineReasonText('');
                }}
                disabled={isSubmitting}
                className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-100 transition-colors"
              >
                {language === 'pl' ? 'Anuluj' : 'Cancel'}
              </button>

              <button
                onClick={handleDecline}
                disabled={isSubmitting}
                className="flex-1 px-6 py-3 bg-red-600 text-white rounded-lg font-medium hover:bg-red-700 transition-colors flex items-center justify-center gap-2"
              >
                <XCircle className="w-5 h-5" />
                {language === 'pl' ? 'Potwierdź odrzucenie' : 'Confirm Decline'}
              </button>
            </>
          )}
        </div>

        {/* Capacity Exceeded Warning */}
        {!canAcceptWithoutOverride && !showDeclineForm && (
          <div className="px-6 py-3 bg-red-600 text-white text-sm text-center">
            {language === 'pl'
              ? 'Przekroczenie limitu capacity. Skontaktuj się z adminem, jeśli chcesz zaakceptować projekt.'
              : 'Capacity limit exceeded. Contact admin if you want to accept this project.'}
          </div>
        )}
      </div>
    </div>
  );
}