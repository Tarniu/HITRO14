import { useState } from 'react';
import { Order } from '../../App';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { 
  AlertTriangle, 
  Calendar, 
  DollarSign, 
  Clock, 
  CheckCircle,
  ChevronDown,
  ChevronUp,
  ArrowRight,
  Zap,
  CalendarClock,
  TrendingUp
} from 'lucide-react';
import { 
  calculateAllScheduleProposals, 
  isScheduleFeasible,
  ScheduleProposal 
} from '../../utils/scheduleCalculations';
import { ScheduleProposalModal } from './ScheduleProposalModal';
import { useI18n } from '../../contexts/I18nContext';
import { useCurrency } from '../../contexts/CurrencyContext';

type RushSchedulePanelProps = {
  order: Order;
  viewMode: 'client' | 'admin' | 'talent';
  onProposalAccepted?: (proposal: ScheduleProposal) => void;
  onProposalRejected?: () => void;
};

export function RushSchedulePanel({ 
  order, 
  viewMode, 
  onProposalAccepted,
  onProposalRejected 
}: RushSchedulePanelProps) {
  const { language } = useI18n();
  const { formatCurrency } = useCurrency();
  const [showDetails, setShowDetails] = useState(false);
  const [selectedProposal, setSelectedProposal] = useState<ScheduleProposal | null>(null);
  const [showProposalModal, setShowProposalModal] = useState(false);
  
  // Calculate schedule feasibility
  const feasibility = isScheduleFeasible(order);
  const proposals = calculateAllScheduleProposals(order);
  
  // If schedule is feasible, don't show this panel
  if (feasibility.feasible) {
    return null;
  }
  
  const handleProposalClick = (proposal: ScheduleProposal) => {
    setSelectedProposal(proposal);
    setShowProposalModal(true);
  };
  
  const handleProposalConfirm = (proposal: ScheduleProposal) => {
    setShowProposalModal(false);
    onProposalAccepted?.(proposal);
  };
  
  // Get icon for proposal type
  const getProposalIcon = (type: ScheduleProposal['type']) => {
    switch (type) {
      case 'EXTEND_DEADLINE':
        return Calendar;
      case 'REINTERPRET_AS_SHOOTING_DAY':
        return CalendarClock;
      case 'RUSH_MODE':
        return Zap;
      default:
        return Calendar;
    }
  };
  
  // Get color for proposal type
  const getProposalColor = (type: ScheduleProposal['type']) => {
    switch (type) {
      case 'EXTEND_DEADLINE':
        return 'border-blue-300 bg-gradient-to-br from-blue-50 to-indigo-50';
      case 'REINTERPRET_AS_SHOOTING_DAY':
        return 'border-purple-300 bg-gradient-to-br from-purple-50 to-pink-50';
      case 'RUSH_MODE':
        return 'border-orange-300 bg-gradient-to-br from-orange-50 to-red-50';
      default:
        return 'border-gray-300 bg-gray-50';
    }
  };
  
  // Get button color for proposal type
  const getButtonColor = (type: ScheduleProposal['type']) => {
    switch (type) {
      case 'EXTEND_DEADLINE':
        return 'bg-blue-600 hover:bg-blue-700';
      case 'REINTERPRET_AS_SHOOTING_DAY':
        return 'bg-purple-600 hover:bg-purple-700';
      case 'RUSH_MODE':
        return 'bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-700 hover:to-red-700';
      default:
        return 'bg-gray-600 hover:bg-gray-700';
    }
  };
  
  return (
    <>
      <Card className="p-6 bg-gradient-to-br from-orange-50 to-red-50 border-2 border-orange-300">
        {/* Header */}
        <div className="flex items-start gap-4 mb-4">
          <div className="flex-shrink-0">
            <div className="w-12 h-12 rounded-full bg-orange-100 flex items-center justify-center">
              <AlertTriangle className="w-7 h-7 text-orange-600" />
            </div>
          </div>
          
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <h3 className="text-xl text-orange-900">
                {language === 'pl' 
                  ? 'Projekt ekspresowy – harmonogram nierealny przy wybranym terminie' 
                  : 'Rush Project – Schedule Not Feasible with Selected Deadline'}
              </h3>
              <Badge className="bg-red-600 text-white">RUSH</Badge>
            </div>
            
            <p className="text-sm text-orange-800 mb-3">
              {language === 'pl'
                ? `Przy wybranym terminie projekt musiałby już być w trakcie realizacji. Brakuje ${feasibility.daysShort} dni do minimalnego harmonogramu.`
                : `With the selected deadline, the project should already be in progress. We need ${feasibility.daysShort} more days for a minimal schedule.`}
            </p>
            
            {/* Toggle details */}
            <button
              onClick={() => setShowDetails(!showDetails)}
              className="flex items-center gap-2 text-sm text-orange-700 hover:text-orange-900 transition-colors"
            >
              {showDetails ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              <span>
                {language === 'pl' ? 'Zobacz szczegóły problemu z harmonogramem' : 'View schedule problem details'}
              </span>
            </button>
          </div>
        </div>
        
        {/* Details - collapsible */}
        {showDetails && (
          <div className="bg-white rounded-lg p-4 mb-4 border border-orange-200">
            <h4 className="font-semibold text-sm text-orange-900 mb-2">
              {language === 'pl' ? 'Szczegóły problemu:' : 'Problem Details:'}
            </h4>
            <ul className="space-y-2 text-sm text-orange-800">
              {order.schedulingWarnings?.map((warning, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="text-orange-600 mt-0.5">•</span>
                  <span>{warning.message}</span>
                </li>
              ))}
              {!order.schedulingWarnings?.length && (
                <li className="flex items-start gap-2">
                  <span className="text-orange-600 mt-0.5">•</span>
                  <span>{feasibility.reason}</span>
                </li>
              )}
            </ul>
          </div>
        )}
        
        {/* Only show proposals for ADMIN */}
        {viewMode === 'admin' && (
          <>
            <div className="mb-4">
              <h4 className="font-bold text-gray-900 mb-2">
                {language === 'pl' ? 'Co możemy zrobić?' : 'What can we do?'}
              </h4>
              <p className="text-sm text-gray-700">
                {language === 'pl'
                  ? 'Wybierz jedną z poniższych opcji. System automatycznie obliczy nowy harmonogram i koszty.'
                  : 'Choose one of the options below. The system will automatically calculate the new schedule and costs.'}
              </p>
            </div>
            
            {/* DEBUG: Show proposal count */}
            {proposals.length === 0 && (
              <div className="mb-4 p-4 bg-yellow-50 border border-yellow-300 rounded-lg">
                <p className="text-sm text-yellow-900">
                  ⚠️ DEBUG: Brak automatycznych propozycji (proposals.length = 0)
                  <br />
                  Order date: {order.date}
                  <br />
                  Expected delivery: {order.expectedDeliveryDate || 'brak'}
                  <br />
                  Feasible: {feasibility.feasible ? 'TAK' : 'NIE'}
                  <br />
                  Days short: {feasibility.daysShort}
                </p>
              </div>
            )}
            
            {/* Proposal Action Cards */}
            {proposals.length > 0 ? (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                {proposals.map((proposal, idx) => {
                  const ProposalIcon = getProposalIcon(proposal.type);
                  const colorClass = getProposalColor(proposal.type);
                  const buttonColor = getButtonColor(proposal.type);
                  
                  return (
                    <Card 
                      key={idx} 
                      className={`p-5 border-2 ${colorClass} hover:shadow-lg transition-shadow`}
                    >
                      <div className="flex items-start gap-3 mb-3">
                        <div className="flex-shrink-0">
                          <ProposalIcon className="w-6 h-6 text-gray-700" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h5 className="font-bold text-gray-900 mb-1">
                            {proposal.title}
                          </h5>
                          <p className="text-xs text-gray-700 line-clamp-3">
                            {proposal.description}
                          </p>
                        </div>
                      </div>
                      
                      {/* Key info */}
                      <div className="space-y-2 mb-4">
                        {proposal.daysShift > 0 && (
                          <div className="flex items-center gap-2 text-xs">
                            <Clock className="w-3.5 h-3.5 text-gray-600" />
                            <span className="text-gray-700">
                              {language === 'pl' 
                                ? `+${proposal.daysShift} dni` 
                                : `+${proposal.daysShift} days`}
                            </span>
                          </div>
                        )}
                        
                        <div className="flex items-center gap-2 text-xs">
                          <DollarSign className="w-3.5 h-3.5 text-gray-600" />
                          <span className={`font-semibold ${proposal.additionalCost > 0 ? 'text-orange-700' : 'text-green-700'}`}>
                            {proposal.additionalCost > 0 
                              ? `+${formatCurrency(proposal.additionalCost)}`
                              : language === 'pl' ? 'Bez dopłaty' : 'No surcharge'}
                          </span>
                        </div>
                        
                        <div className="flex items-center gap-2 text-xs">
                          <TrendingUp className="w-3.5 h-3.5 text-gray-600" />
                          <span className="text-gray-700">
                            {proposal.benefits.length} {language === 'pl' ? 'korzyści' : 'benefits'}
                          </span>
                        </div>
                      </div>
                      
                      {/* Action button */}
                      <Button
                        size="sm"
                        className={`w-full ${buttonColor} text-white`}
                        onClick={() => handleProposalClick(proposal)}
                      >
                        <span className="text-xs">
                          {language === 'pl' ? 'Zobacz propozycję' : 'View Proposal'}
                        </span>
                        <ArrowRight className="w-3.5 h-3.5 ml-1" />
                      </Button>
                    </Card>
                  );
                })}
              </div>
            ) : (
              <div className="text-sm text-gray-700">
                {language === 'pl'
                  ? 'Brak dostępnych propozycji.'
                  : 'No available proposals.'}
              </div>
            )}
          </>
        )}
        
        {/* Client view - simple message */}
        {viewMode === 'client' && (
          <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
            <p className="text-sm text-blue-900">
              {language === 'pl'
                ? '⏱️ Twoje zamówienie zostało oznaczone jako ekspresowe z powodu napiętego harmonogramu. Producent przeanalizuje dostępne opcje i wkrótce zaproponuje rozwiązanie – możliwe przesunięcie terminu, reinterpretację daty lub tryb ekspresowy z dopłatą.'
                : '⏱️ Your order has been flagged as a rush project due to a tight schedule. The producer will analyze available options and soon propose a solution – possible deadline extension, date reinterpretation, or rush mode with surcharge.'}
            </p>
          </div>
        )}
      </Card>
      
      {/* Proposal Modal */}
      {selectedProposal && (
        <ScheduleProposalModal
          isOpen={showProposalModal}
          onClose={() => setShowProposalModal(false)}
          proposal={selectedProposal}
          order={order}
          onConfirm={handleProposalConfirm}
          onReject={() => setShowProposalModal(false)}
        />
      )}
    </>
  );
}