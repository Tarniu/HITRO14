import { useState } from 'react';
import { Order, PMDeclineReason } from '../../types/core';
import { X, CheckCircle, XCircle, Calendar, MapPin, DollarSign, AlertTriangle, Loader2, Info, Target, Zap } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '../ui/dialog';
import { Button } from '../ui/button';
import { toast } from 'sonner';
import { SLATimer } from '../pm/SLATimer';
import { CompensationCard } from '../pm/CompensationCard';
import { getDeclineReasonLabel } from '../../utils/pmSLAUtils';

type ProductionManagerAcceptanceModalProps = {
  isOpen: boolean;
  order: Order;
  onClose: () => void;
  onAccept: (orderId: string) => void;
  onReject: (orderId: string, reason: PMDeclineReason, reasonText?: string, suggestion?: string) => void;
  language?: 'pl' | 'en';
};

const DECLINE_REASONS: PMDeclineReason[] = [
  'UNAVAILABLE',
  'CONFLICT',
  'SKILL_MISMATCH',
  'DEADLINE_TOO_SHORT',
  'CLIENT_ISSUE',
  'OTHER'
];

export function ProductionManagerAcceptanceModal({
  isOpen,
  order,
  onClose,
  onAccept,
  onReject,
  language = 'pl'
}: ProductionManagerAcceptanceModalProps) {
  const [isProcessing, setIsProcessing] = useState(false);
  const [showRejectForm, setShowRejectForm] = useState(false);
  const [selectedDeclineReason, setSelectedDeclineReason] = useState<PMDeclineReason | null>(null);
  const [declineReasonText, setDeclineReasonText] = useState('');
  const [declineSuggestion, setDeclineSuggestion] = useState('');

  const handleAccept = async () => {
    setIsProcessing(true);
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    onAccept(order.id);
    
    toast.success(
      language === 'pl' ? 'Projekt zaakceptowany!' : 'Project accepted!',
      {
        description: language === 'pl'
          ? `Zostałeś przypisany jako opiekun produkcji projektu "${order.packageName}".`
          : `You've been assigned as production manager for "${order.packageName}".`
      }
    );
    
    setIsProcessing(false);
    onClose();
  };

  const handleReject = async () => {
    if (!selectedDeclineReason) {
      toast.error(
        language === 'pl' 
          ? 'Wybierz powód odrzucenia' 
          : 'Select a decline reason'
      );
      return;
    }
    
    // Require text for OTHER reason
    if (selectedDeclineReason === 'OTHER' && !declineReasonText.trim()) {
      toast.error(
        language === 'pl'
          ? 'Opisz powód odrzucenia'
          : 'Describe the decline reason'
      );
      return;
    }

    setIsProcessing(true);
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    onReject(order.id, selectedDeclineReason, declineReasonText, declineSuggestion);
    
    toast.success(
      language === 'pl' ? 'Projekt odrzucony' : 'Project declined',
      {
        description: language === 'pl'
          ? 'System automatycznie przypisze innego opiekuna produkcji.'
          : 'System will automatically assign another production manager.'
      }
    );
    
    setIsProcessing(false);
    setShowRejectForm(false);
    setSelectedDeclineReason(null);
    setDeclineReasonText('');
    setDeclineSuggestion('');
    onClose();
  };

  // Calculate workload estimate (simple heuristic)
  const calculateWorkload = (): 'LOW' | 'MEDIUM' | 'HIGH' => {
    let score = 0;
    
    // Rush project +2
    if (order.isRushProject) score += 2;
    
    // Team size
    const teamSize = (order.assignments?.length || 0);
    if (teamSize > 5) score += 2;
    else if (teamSize > 2) score += 1;
    
    // Project value (high value = more responsibility)
    if (order.totalPrice && order.totalPrice > 50000) score += 2;
    else if (order.totalPrice && order.totalPrice > 20000) score += 1;
    
    // Brief complexity
    const briefComplexity = order.brief?.keyMessages?.length || 0;
    if (briefComplexity > 5) score += 1;
    
    if (score >= 5) return 'HIGH';
    if (score >= 2) return 'MEDIUM';
    return 'LOW';
  };

  const workload = calculateWorkload();
  const workloadColors = {
    LOW: 'bg-green-100 text-green-800',
    MEDIUM: 'bg-yellow-100 text-yellow-800',
    HIGH: 'bg-red-100 text-red-800'
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => {
      if (!open && !isProcessing) {
        setShowRejectForm(false);
        setSelectedDeclineReason(null);
        setDeclineReasonText('');
        setDeclineSuggestion('');
        onClose();
      }
    }}>
      <DialogContent className="sm:max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl">
            <Target className="w-6 h-6 text-amber-600" />
            {language === 'pl' 
              ? 'Nowy projekt do objęcia' 
              : 'New Project Offer'}
          </DialogTitle>
          <DialogDescription>
            {language === 'pl'
              ? 'Zostałeś zaproponowany jako opiekun produkcji. Przejrzyj szczegóły i zdecyduj czy możesz przyjąć projekt.'
              : 'You\'ve been proposed as production manager. Review the details and decide if you can accept this project.'}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-5">
          {/* SLA Timer */}
          {order.pmOfferDeadline && (
            <SLATimer
              deadline={order.pmOfferDeadline}
              timezone={order.pmOfferTimezone}
              language={language}
              onExpire={() => {
                toast.info(
                  language === 'pl'
                    ? 'Oferta wygasła'
                    : 'Offer expired',
                  {
                    description: language === 'pl'
                      ? 'Projekt został przekazany innemu opiekunowi.'
                      : 'Project has been reassigned to another manager.'
                  }
                );
                onClose();
              }}
            />
          )}

          {/* Project Header */}
          <div className="bg-gradient-to-r from-gray-50 to-gray-100 rounded-lg p-5 border border-gray-200">
            <div className="flex items-start justify-between gap-4 mb-3">
              <div className="flex-1">
                <h3 className="text-xl font-bold text-gray-900 mb-1">{order.packageName}</h3>
                <p className="text-sm text-gray-600">
                  {language === 'pl' ? 'Zamówienie' : 'Order'} #{order.orderNumber || order.id}
                </p>
              </div>
              
              {/* Workload Badge */}
              <div className={`px-3 py-1.5 rounded-full text-xs font-bold uppercase ${workloadColors[workload]}`}>
                {language === 'pl' ? 'Obciążenie: ' : 'Workload: '}
                {workload}
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded text-xs font-medium">
                {order.clientName}
              </span>
              {order.isRushProject && (
                <span className="px-2 py-1 bg-red-100 text-red-800 rounded text-xs font-bold flex items-center gap-1">
                  <Zap className="w-3 h-3" />
                  RUSH
                </span>
              )}
            </div>
          </div>

          {/* Compensation Card */}
          {order.productionManagerCompensation && (
            <CompensationCard
              compensation={order.productionManagerCompensation}
              projectValue={order.totalPrice}
              language={language}
            />
          )}

          {/* Key Details Grid */}
          <div className="grid grid-cols-2 gap-4">
            <div className="flex items-start gap-3 bg-gray-50 rounded-lg p-4">
              <Calendar className="w-5 h-5 text-gray-400 mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-xs font-medium text-gray-600 mb-1">
                  {language === 'pl' ? 'Data realizacji' : 'Production Date'}
                </p>
                <p className="text-sm font-medium text-gray-900">
                  {new Date(order.startDate || order.createdAt).toLocaleDateString(language === 'pl' ? 'pl-PL' : 'en-US', {
                    weekday: 'long',
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  })}
                </p>
              </div>
            </div>

            {order.locationName && (
              <div className="flex items-start gap-3 bg-gray-50 rounded-lg p-4">
                <MapPin className="w-5 h-5 text-gray-400 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-xs font-medium text-gray-600 mb-1">
                    {language === 'pl' ? 'Lokalizacja' : 'Location'}
                  </p>
                  <p className="text-sm font-medium text-gray-900">{order.locationName}</p>
                </div>
              </div>
            )}

            {order.totalPrice && (
              <div className="flex items-start gap-3 bg-gray-50 rounded-lg p-4">
                <DollarSign className="w-5 h-5 text-gray-400 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-xs font-medium text-gray-600 mb-1">
                    {language === 'pl' ? 'Wartość projektu' : 'Project Value'}
                  </p>
                  <p className="text-sm font-medium text-gray-900">
                    {new Intl.NumberFormat(language === 'pl' ? 'pl-PL' : 'en-US', {
                      style: 'currency',
                      currency: order.currency || 'PLN'
                    }).format(order.totalPrice)}
                  </p>
                </div>
              </div>
            )}

            {order.currentStage && (
              <div className="flex items-start gap-3 bg-gray-50 rounded-lg p-4">
                <Info className="w-5 h-5 text-gray-400 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-xs font-medium text-gray-600 mb-1">
                    {language === 'pl' ? 'Etap produkcji' : 'Production Stage'}
                  </p>
                  <p className="text-sm font-medium text-gray-900 capitalize">{order.currentStage}</p>
                </div>
              </div>
            )}
          </div>

          {/* Project Brief */}
          {order.brief && (
            <div className="border border-gray-200 rounded-lg p-4">
              <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                <Info className="w-4 h-4" />
                {language === 'pl' ? 'Brief projektu' : 'Project Brief'}
              </h4>
              <div className="space-y-2 text-sm text-gray-700">
                {order.brief.projectGoal && (
                  <div>
                    <span className="font-medium">{language === 'pl' ? 'Cel:' : 'Goal:'}</span> {order.brief.projectGoal}
                  </div>
                )}
                {order.brief.targetAudience && (
                  <div>
                    <span className="font-medium">{language === 'pl' ? 'Grupa docelowa:' : 'Target Audience:'}</span> {order.brief.targetAudience}
                  </div>
                )}
                {order.brief.keyMessages && order.brief.keyMessages.length > 0 && (
                  <div>
                    <span className="font-medium">{language === 'pl' ? 'Kluczowe przekazy:' : 'Key Messages:'}</span>
                    <ul className="list-disc list-inside ml-4 mt-1">
                      {order.brief.keyMessages.map((msg, idx) => (
                        <li key={idx}>{msg}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Rush Warning */}
          {order.isRushProject && (
            <div className="bg-orange-50 border-2 border-orange-200 rounded-lg p-4 flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-orange-600 mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-sm font-bold text-orange-900 mb-1">
                  {language === 'pl' ? 'Rush Project — Pilna realizacja' : 'Rush Project — Urgent Delivery'}
                </p>
                <p className="text-sm text-orange-700">{order.rushReason || (language === 'pl' ? 'Projekt wymaga pilnej realizacji' : 'Project requires urgent delivery')}</p>
              </div>
            </div>
          )}

          {/* What You Need to Do */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h4 className="font-semibold text-blue-900 mb-3">
              {language === 'pl' ? '✓ Co będziesz robić jako opiekun:' : '✓ What you\'ll do as production manager:'}
            </h4>
            <ul className="space-y-2 text-sm text-blue-800">
              <li className="flex items-start gap-2">
                <span className="text-blue-600 mt-0.5">•</span>
                <span>{language === 'pl' ? 'First contact z klientem (do 24h)' : 'First contact with client (within 24h)'}</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-600 mt-0.5">•</span>
                <span>{language === 'pl' ? 'Weryfikacja briefu i wymagań' : 'Brief and requirements verification'}</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-600 mt-0.5">•</span>
                <span>{language === 'pl' ? 'Dobór i koordynacja zespołu' : 'Team selection and coordination'}</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-600 mt-0.5">•</span>
                <span>{language === 'pl' ? 'Zarządzanie harmonogramem i budżetem' : 'Schedule and budget management'}</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-600 mt-0.5">•</span>
                <span>{language === 'pl' ? 'Quality control i odbiór materiałów' : 'Quality control and asset delivery'}</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Reject Form */}
        {showRejectForm && (
          <div className="border-t pt-5 space-y-4">
            <h4 className="font-semibold text-gray-900">
              {language === 'pl' ? 'Powód odrzucenia *' : 'Decline Reason *'}
            </h4>
            
            {/* Radio list */}
            <div className="space-y-2">
              {DECLINE_REASONS.map((reason) => (
                <label
                  key={reason}
                  className={`flex items-start gap-3 p-3 rounded-lg border-2 cursor-pointer transition-colors ${
                    selectedDeclineReason === reason
                      ? 'border-indigo-500 bg-indigo-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <input
                    type="radio"
                    name="declineReason"
                    value={reason}
                    checked={selectedDeclineReason === reason}
                    onChange={(e) => setSelectedDeclineReason(e.target.value as PMDeclineReason)}
                    className="mt-1"
                    disabled={isProcessing}
                  />
                  <span className="text-sm font-medium text-gray-900">
                    {getDeclineReasonLabel(reason, language)}
                  </span>
                </label>
              ))}
            </div>

            {/* Additional text for OTHER or any reason */}
            {selectedDeclineReason && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {selectedDeclineReason === 'OTHER' 
                    ? (language === 'pl' ? 'Opisz powód (wymagane) *' : 'Describe reason (required) *')
                    : (language === 'pl' ? 'Dodatkowe informacje (opcjonalne)' : 'Additional details (optional)')
                  }
                </label>
                <textarea
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                  rows={3}
                  placeholder={language === 'pl' 
                    ? 'np. Mam już zaplanowane inne projekty w tym terminie...'
                    : 'e.g., I already have other projects scheduled for this date...'
                  }
                  value={declineReasonText}
                  onChange={(e) => setDeclineReasonText(e.target.value)}
                  disabled={isProcessing}
                />
              </div>
            )}

            {/* Suggestion field */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {language === 'pl' ? 'Sugestia co zrobić (opcjonalne)' : 'Suggestion for next steps (optional)'}
              </label>
              <textarea
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                rows={2}
                placeholder={language === 'pl'
                  ? 'np. Polecam Karola — specjalizuje się w tego typu produkcjach'
                  : 'e.g., I recommend Karol — he specializes in this type of production'
                }
                value={declineSuggestion}
                onChange={(e) => setDeclineSuggestion(e.target.value)}
                disabled={isProcessing}
              />
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-3 pt-5 border-t">
          {!showRejectForm ? (
            <>
              <Button
                onClick={handleAccept}
                disabled={isProcessing}
                className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white h-12 text-base font-semibold"
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    {language === 'pl' ? 'Przetwarzanie...' : 'Processing...'}
                  </>
                ) : (
                  <>
                    <CheckCircle className="w-5 h-5 mr-2" />
                    {language === 'pl' ? 'Akceptuję projekt' : 'Accept Project'}
                  </>
                )}
              </Button>
              <Button
                onClick={() => setShowRejectForm(true)}
                disabled={isProcessing}
                variant="outline"
                className="flex-1 h-12 text-base font-semibold border-2"
              >
                <XCircle className="w-5 h-5 mr-2" />
                {language === 'pl' ? 'Odrzuć projekt' : 'Decline Project'}
              </Button>
            </>
          ) : (
            <>
              <Button
                onClick={handleReject}
                disabled={isProcessing || !selectedDeclineReason || (selectedDeclineReason === 'OTHER' && !declineReasonText.trim())}
                variant="destructive"
                className="flex-1 h-12 text-base font-semibold"
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    {language === 'pl' ? 'Przetwarzanie...' : 'Processing...'}
                  </>
                ) : (
                  <>
                    <XCircle className="w-5 h-5 mr-2" />
                    {language === 'pl' ? 'Potwierdź odrzucenie' : 'Confirm Decline'}
                  </>
                )}
              </Button>
              <Button
                onClick={() => {
                  setShowRejectForm(false);
                  setSelectedDeclineReason(null);
                  setDeclineReasonText('');
                  setDeclineSuggestion('');
                }}
                disabled={isProcessing}
                variant="outline"
                className="flex-1 h-12 text-base font-semibold"
              >
                {language === 'pl' ? 'Anuluj' : 'Cancel'}
              </Button>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
