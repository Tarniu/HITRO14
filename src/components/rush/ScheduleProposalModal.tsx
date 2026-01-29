import { Order } from '../../App';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { 
  X, 
  Calendar, 
  Clock, 
  DollarSign, 
  CheckCircle, 
  AlertTriangle,
  TrendingUp,
  Users,
  Zap,
  ChevronRight
} from 'lucide-react';
import { ScheduleProposal } from '../../utils/scheduleCalculations';
import { useI18n } from '../../contexts/I18nContext';
import { useCurrency } from '../../contexts/CurrencyContext';

type ScheduleProposalModalProps = {
  isOpen: boolean;
  onClose: () => void;
  proposal: ScheduleProposal;
  order: Order;
  onConfirm: (proposal: ScheduleProposal) => void;
  onReject: () => void;
};

export function ScheduleProposalModal({
  isOpen,
  onClose,
  proposal,
  order,
  onConfirm,
  onReject
}: ScheduleProposalModalProps) {
  const { language } = useI18n();
  const { formatCurrency } = useCurrency();
  
  if (!isOpen) return null;
  
  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString(language === 'pl' ? 'pl-PL' : 'en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };
  
  const formatShortDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString(language === 'pl' ? 'pl-PL' : 'en-US', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  };
  
  const calculateDuration = (start: string, end: string) => {
    const startDate = new Date(start);
    const endDate = new Date(end);
    const days = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));
    return days;
  };
  
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 overflow-y-auto">
      <div className="bg-white rounded-xl shadow-2xl max-w-4xl w-full my-8">
        {/* Header */}
        <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white p-6 rounded-t-xl">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <h2 className="text-2xl font-bold mb-2">{proposal.title}</h2>
              <p className="text-indigo-100 text-sm">
                {language === 'pl' 
                  ? 'Automatycznie wygenerowana propozycja harmonogramu' 
                  : 'Automatically generated schedule proposal'}
              </p>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-white/20 rounded-lg transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>
        
        {/* Content */}
        <div className="p-6 space-y-6 max-h-[70vh] overflow-y-auto">
          {/* Description */}
          <div>
            <p className="text-gray-700">{proposal.description}</p>
          </div>
          
          {/* Comparison: Original vs Proposed */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Original */}
            <Card className="p-5 bg-red-50 border-2 border-red-200">
              <h4 className="font-bold text-red-900 mb-3 flex items-center gap-2">
                <AlertTriangle className="w-5 h-5" />
                {language === 'pl' ? 'Obecny termin (nierealny)' : 'Current Deadline (Not Feasible)'}
              </h4>
              <div className="space-y-2">
                <div className="flex items-start gap-2">
                  <Calendar className="w-4 h-4 text-red-600 mt-0.5" />
                  <div className="flex-1">
                    <p className="text-xs text-red-700 font-medium">
                      {language === 'pl' ? 'Termin dostawy' : 'Delivery Date'}
                    </p>
                    <p className="text-sm text-red-900 font-bold">
                      {formatShortDate(proposal.originalDeadline)}
                    </p>
                  </div>
                </div>
              </div>
            </Card>
            
            {/* Proposed */}
            <Card className="p-5 bg-green-50 border-2 border-green-300">
              <h4 className="font-bold text-green-900 mb-3 flex items-center gap-2">
                <CheckCircle className="w-5 h-5" />
                {language === 'pl' ? 'Proponowany termin' : 'Proposed Deadline'}
              </h4>
              <div className="space-y-2">
                <div className="flex items-start gap-2">
                  <Calendar className="w-4 h-4 text-green-600 mt-0.5" />
                  <div className="flex-1">
                    <p className="text-xs text-green-700 font-medium">
                      {language === 'pl' ? 'Nowy termin dostawy' : 'New Delivery Date'}
                    </p>
                    <p className="text-sm text-green-900 font-bold">
                      {formatShortDate(proposal.proposedDeadline)}
                    </p>
                  </div>
                </div>
                
                {proposal.daysShift > 0 && (
                  <div className="flex items-center gap-2 text-xs text-green-700">
                    <Clock className="w-3.5 h-3.5" />
                    <span>
                      {language === 'pl' 
                        ? `Przesunięcie o ${proposal.daysShift} dni` 
                        : `Shifted by ${proposal.daysShift} days`}
                    </span>
                  </div>
                )}
              </div>
            </Card>
          </div>
          
          {/* Timeline Visualization */}
          <Card className="p-5 bg-gradient-to-br from-blue-50 to-indigo-50 border-2 border-blue-200">
            <h4 className="font-bold text-blue-900 mb-4 flex items-center gap-2">
              <TrendingUp className="w-5 h-5" />
              {language === 'pl' ? 'Nowy harmonogram produkcji' : 'New Production Timeline'}
            </h4>
            
            <div className="space-y-3">
              {/* Preproduction */}
              <div className="relative">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-semibold text-purple-700">
                    {language === 'pl' ? 'Preprodukcja' : 'Preproduction'}
                  </span>
                  <span className="text-xs text-gray-600">
                    {calculateDuration(proposal.timeline.preproduction.start, proposal.timeline.preproduction.end)} {language === 'pl' ? 'dni' : 'days'}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-xs text-gray-600 mb-2">
                  <span>{formatShortDate(proposal.timeline.preproduction.start)}</span>
                  <ChevronRight className="w-3 h-3" />
                  <span>{formatShortDate(proposal.timeline.preproduction.end)}</span>
                </div>
                <div className="w-full bg-purple-200 rounded-full h-2">
                  <div className="bg-purple-600 h-2 rounded-full" style={{ width: '100%' }} />
                </div>
              </div>
              
              {/* Shooting */}
              <div className="relative">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-semibold text-red-700">
                    {language === 'pl' ? 'Produkcja (Zdjęcia)' : 'Production (Shooting)'}
                  </span>
                  <span className="text-xs text-gray-600">
                    {calculateDuration(proposal.timeline.shooting.start, proposal.timeline.shooting.end)} {language === 'pl' ? 'dni' : 'days'}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-xs text-gray-600 mb-2">
                  <span>{formatShortDate(proposal.timeline.shooting.start)}</span>
                  <ChevronRight className="w-3 h-3" />
                  <span>{formatShortDate(proposal.timeline.shooting.end)}</span>
                </div>
                <div className="w-full bg-red-200 rounded-full h-2">
                  <div className="bg-red-600 h-2 rounded-full" style={{ width: '100%' }} />
                </div>
              </div>
              
              {/* Postproduction */}
              <div className="relative">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-semibold text-blue-700">
                    {language === 'pl' ? 'Postprodukcja' : 'Postproduction'}
                  </span>
                  <span className="text-xs text-gray-600">
                    {calculateDuration(proposal.timeline.postproduction.start, proposal.timeline.postproduction.end)} {language === 'pl' ? 'dni' : 'days'}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-xs text-gray-600 mb-2">
                  <span>{formatShortDate(proposal.timeline.postproduction.start)}</span>
                  <ChevronRight className="w-3 h-3" />
                  <span>{formatShortDate(proposal.timeline.postproduction.end)}</span>
                </div>
                <div className="w-full bg-blue-200 rounded-full h-2">
                  <div className="bg-blue-600 h-2 rounded-full" style={{ width: '100%' }} />
                </div>
              </div>
              
              {/* Delivery */}
              <div className="flex items-center gap-2 p-3 bg-green-100 rounded-lg border-2 border-green-300">
                <CheckCircle className="w-5 h-5 text-green-600" />
                <div className="flex-1">
                  <p className="text-xs text-green-700 font-medium">
                    {language === 'pl' ? 'Data dostawy' : 'Delivery Date'}
                  </p>
                  <p className="text-sm text-green-900 font-bold">
                    {formatDate(proposal.timeline.delivery)}
                  </p>
                </div>
              </div>
            </div>
          </Card>
          
          {/* Cost Impact */}
          <Card className={`p-5 border-2 ${proposal.additionalCost > 0 ? 'bg-orange-50 border-orange-300' : 'bg-green-50 border-green-300'}`}>
            <h4 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
              <DollarSign className="w-5 h-5" />
              {language === 'pl' ? 'Wpływ na koszty' : 'Cost Impact'}
            </h4>
            
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-700">
                  {language === 'pl' ? 'Koszt bazowy:' : 'Base cost:'}
                </span>
                <span className="text-sm font-semibold text-gray-900">
                  {formatCurrency(order.finalPrice || order.totalPrice || 0)}
                </span>
              </div>
              
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-700">
                  {language === 'pl' ? 'Dopłata:' : 'Surcharge:'}
                </span>
                <span className={`text-sm font-bold ${proposal.additionalCost > 0 ? 'text-orange-700' : 'text-green-700'}`}>
                  {proposal.additionalCost > 0 
                    ? `+${formatCurrency(proposal.additionalCost)}`
                    : formatCurrency(0)}
                </span>
              </div>
              
              <div className="border-t-2 border-gray-300 pt-2 mt-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-gray-900">
                    {language === 'pl' ? 'Nowa kwota całkowita:' : 'New total amount:'}
                  </span>
                  <span className="text-lg font-bold text-gray-900">
                    {formatCurrency((order.finalPrice || order.totalPrice || 0) + proposal.additionalCost)}
                  </span>
                </div>
              </div>
              
              {proposal.additionalCostReason && (
                <p className="text-xs text-orange-700 mt-2">
                  {proposal.additionalCostReason}
                </p>
              )}
            </div>
          </Card>
          
          {/* Rush Details (if applicable) */}
          {proposal.rushDetails && (
            <Card className="p-5 bg-yellow-50 border-2 border-yellow-300">
              <h4 className="font-bold text-yellow-900 mb-3 flex items-center gap-2">
                <Zap className="w-5 h-5" />
                {language === 'pl' ? 'Szczegóły trybu ekspresowego' : 'Rush Mode Details'}
              </h4>
              
              <div className="grid grid-cols-2 gap-3 text-sm">
                {proposal.rushDetails.overtimeHours > 0 && (
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-yellow-600" />
                    <span className="text-yellow-900">
                      {language === 'pl' 
                        ? `~${proposal.rushDetails.overtimeHours}h nadgodzin` 
                        : `~${proposal.rushDetails.overtimeHours}h overtime`}
                    </span>
                  </div>
                )}
                
                {proposal.rushDetails.weekendWork && (
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-yellow-600" />
                    <span className="text-yellow-900">
                      {language === 'pl' ? 'Praca weekendowa' : 'Weekend work'}
                    </span>
                  </div>
                )}
                
                {proposal.rushDetails.additionalTalents > 0 && (
                  <div className="flex items-center gap-2">
                    <Users className="w-4 h-4 text-yellow-600" />
                    <span className="text-yellow-900">
                      {language === 'pl' 
                        ? `+${proposal.rushDetails.additionalTalents} osoby` 
                        : `+${proposal.rushDetails.additionalTalents} people`}
                    </span>
                  </div>
                )}
                
                {proposal.rushDetails.acceleratedPostProduction && (
                  <div className="flex items-center gap-2">
                    <Zap className="w-4 h-4 text-yellow-600" />
                    <span className="text-yellow-900">
                      {language === 'pl' ? 'Przyspieszona post' : 'Accelerated post'}
                    </span>
                  </div>
                )}
              </div>
            </Card>
          )}
          
          {/* Benefits */}
          <Card className="p-5 bg-green-50 border-2 border-green-200">
            <h4 className="font-bold text-green-900 mb-3">
              {language === 'pl' ? '✅ Korzyści tego rozwiązania:' : '✅ Benefits of this solution:'}
            </h4>
            <ul className="space-y-2">
              {proposal.benefits.map((benefit, idx) => (
                <li key={idx} className="flex items-start gap-2 text-sm text-green-800">
                  <CheckCircle className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                  <span>{benefit}</span>
                </li>
              ))}
            </ul>
          </Card>
          
          {/* Conflicts / Warnings */}
          {proposal.conflicts.length > 0 && (
            <Card className="p-5 bg-orange-50 border-2 border-orange-200">
              <h4 className="font-bold text-orange-900 mb-3">
                {language === 'pl' ? '⚠️ Uwagi i ograniczenia:' : '⚠️ Notes and limitations:'}
              </h4>
              <ul className="space-y-2">
                {proposal.conflicts.map((conflict, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-sm text-orange-800">
                    <AlertTriangle className="w-4 h-4 text-orange-600 mt-0.5 flex-shrink-0" />
                    <span>{conflict}</span>
                  </li>
                ))}
              </ul>
            </Card>
          )}
        </div>
        
        {/* Footer Actions */}
        <div className="bg-gray-50 p-6 rounded-b-xl border-t border-gray-200">
          <div className="flex items-center justify-between gap-4">
            <Button
              variant="outline"
              onClick={onReject}
              className="border-gray-300 text-gray-700 hover:bg-gray-100"
            >
              {language === 'pl' ? 'Anuluj' : 'Cancel'}
            </Button>
            
            <Button
              onClick={() => onConfirm(proposal)}
              className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white px-8"
            >
              <CheckCircle className="w-4 h-4 mr-2" />
              {language === 'pl' ? 'Zaakceptuj i wyślij propozycję do klienta' : 'Accept and Send Proposal to Client'}
            </Button>
          </div>
          
          <p className="text-xs text-gray-500 mt-3 text-center">
            {language === 'pl'
              ? 'Po zaakceptowaniu, klient otrzyma tę propozycję do zatwierdzenia lub negocjacji.'
              : 'After acceptance, the client will receive this proposal for approval or negotiation.'}
          </p>
        </div>
      </div>
    </div>
  );
}
