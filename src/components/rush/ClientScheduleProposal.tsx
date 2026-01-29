import { useState } from 'react';
import { Order } from '../../App';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { 
  Calendar, 
  Clock, 
  DollarSign, 
  CheckCircle, 
  XCircle,
  Edit,
  AlertCircle,
  ChevronRight,
  TrendingUp
} from 'lucide-react';
import { ScheduleProposal } from '../../utils/scheduleCalculations';
import { useI18n } from '../../contexts/I18nContext';
import { useCurrency } from '../../contexts/CurrencyContext';

type ClientScheduleProposalProps = {
  order: Order;
  proposal: ScheduleProposal;
  onAccept: () => void;
  onReject: () => void;
  onNegotiate: () => void;
};

export function ClientScheduleProposal({
  order,
  proposal,
  onAccept,
  onReject,
  onNegotiate
}: ClientScheduleProposalProps) {
  const { language } = useI18n();
  const { formatCurrency } = useCurrency();
  const [showDetails, setShowDetails] = useState(false);
  
  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString(language === 'pl' ? 'pl-PL' : 'en-US', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  };
  
  const formatShortDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString(language === 'pl' ? 'pl-PL' : 'en-US', {
      day: '2-digit',
      month: 'short'
    });
  };
  
  const calculateDuration = (start: string, end: string) => {
    const startDate = new Date(start);
    const endDate = new Date(end);
    const days = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));
    return days;
  };
  
  return (
    <Card className="p-6 bg-gradient-to-br from-blue-50 to-indigo-50 border-2 border-blue-300">
      {/* Header */}
      <div className="flex items-start gap-4 mb-4">
        <div className="flex-shrink-0">
          <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center">
            <Calendar className="w-7 h-7 text-blue-600" />
          </div>
        </div>
        
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <h3 className="text-xl text-blue-900 font-bold">
              {language === 'pl' 
                ? 'Proponujemy zmianę harmonogramu Twojego projektu' 
                : 'We Propose a Schedule Change for Your Project'}
            </h3>
            <Badge className="bg-blue-600 text-white">
              {language === 'pl' ? 'Nowa propozycja' : 'New Proposal'}
            </Badge>
          </div>
          
          <p className="text-sm text-blue-800">
            {language === 'pl'
              ? 'Nasz zespół przeanalizował harmonogram i przygotował dla Ciebie optymalną propozycję realizacji projektu.'
              : 'Our team has analyzed the schedule and prepared an optimal proposal for your project.'}
          </p>
        </div>
      </div>
      
      {/* Proposal Title & Description */}
      <Card className="p-4 bg-white border border-blue-200 mb-4">
        <h4 className="font-bold text-gray-900 mb-2">{proposal.title}</h4>
        <p className="text-sm text-gray-700">{proposal.description}</p>
      </Card>
      
      {/* Comparison: Your Date vs Proposed Date */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        {/* Your original deadline */}
        <Card className="p-4 bg-orange-50 border border-orange-200">
          <div className="flex items-center gap-2 mb-2">
            <AlertCircle className="w-5 h-5 text-orange-600" />
            <h5 className="font-semibold text-orange-900 text-sm">
              {language === 'pl' ? 'Twój pierwotny termin' : 'Your Original Deadline'}
            </h5>
          </div>
          <p className="text-lg font-bold text-orange-900">
            {formatDate(proposal.originalDeadline)}
          </p>
          <p className="text-xs text-orange-700 mt-1">
            {language === 'pl' 
              ? 'Zbyt krótki czas na realizację' 
              : 'Too tight for quality execution'}
          </p>
        </Card>
        
        {/* Proposed deadline */}
        <Card className="p-4 bg-green-50 border border-green-300">
          <div className="flex items-center gap-2 mb-2">
            <CheckCircle className="w-5 h-5 text-green-600" />
            <h5 className="font-semibold text-green-900 text-sm">
              {language === 'pl' ? 'Proponowany nowy termin' : 'Proposed New Deadline'}
            </h5>
          </div>
          <p className="text-lg font-bold text-green-900">
            {formatDate(proposal.proposedDeadline)}
          </p>
          {proposal.daysShift > 0 && (
            <div className="flex items-center gap-1 mt-1">
              <Clock className="w-3.5 h-3.5 text-green-700" />
              <p className="text-xs text-green-700">
                {language === 'pl' 
                  ? `+${proposal.daysShift} dni do realizacji` 
                  : `+${proposal.daysShift} days for execution`}
              </p>
            </div>
          )}
        </Card>
      </div>
      
      {/* Cost Impact */}
      <Card className={`p-4 mb-4 ${proposal.additionalCost > 0 ? 'bg-yellow-50 border-yellow-300' : 'bg-green-50 border-green-300'} border-2`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <DollarSign className={`w-5 h-5 ${proposal.additionalCost > 0 ? 'text-yellow-600' : 'text-green-600'}`} />
            <span className="font-semibold text-gray-900">
              {language === 'pl' ? 'Koszt:' : 'Cost:'}
            </span>
          </div>
          
          <div className="text-right">
            {proposal.additionalCost > 0 ? (
              <>
                <p className="font-bold text-yellow-900">
                  {formatCurrency((order.finalPrice || order.totalPrice || 0) + proposal.additionalCost)}
                </p>
                <p className="text-xs text-yellow-700">
                  {language === 'pl' ? 'Dopłata:' : 'Surcharge:'} +{formatCurrency(proposal.additionalCost)}
                </p>
              </>
            ) : (
              <>
                <p className="font-bold text-green-900">
                  {formatCurrency(order.finalPrice || order.totalPrice || 0)}
                </p>
                <p className="text-xs text-green-700">
                  {language === 'pl' ? '✓ Bez dodatkowych kosztów' : '✓ No additional cost'}
                </p>
              </>
            )}
          </div>
        </div>
        
        {proposal.additionalCostReason && (
          <p className="text-xs text-yellow-700 mt-2 pt-2 border-t border-yellow-200">
            {proposal.additionalCostReason}
          </p>
        )}
      </Card>
      
      {/* Toggle Timeline Details */}
      <button
        onClick={() => setShowDetails(!showDetails)}
        className="w-full p-3 mb-4 bg-white border border-blue-200 rounded-lg hover:bg-blue-50 transition-colors flex items-center justify-between"
      >
        <span className="text-sm font-semibold text-blue-900">
          {language === 'pl' ? 'Zobacz szczegółowy harmonogram' : 'View Detailed Timeline'}
        </span>
        <ChevronRight className={`w-4 h-4 text-blue-600 transition-transform ${showDetails ? 'rotate-90' : ''}`} />
      </button>
      
      {/* Timeline Details (Collapsible) */}
      {showDetails && (
        <Card className="p-4 bg-white border border-blue-200 mb-4">
          <h5 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
            <TrendingUp className="w-4 h-4" />
            {language === 'pl' ? 'Harmonogram produkcji' : 'Production Timeline'}
          </h5>
          
          <div className="space-y-3">
            {/* Preproduction */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="text-sm font-semibold text-purple-700">
                  {language === 'pl' ? 'Preprodukcja' : 'Preproduction'}
                </span>
                <span className="text-xs text-gray-600">
                  {calculateDuration(proposal.timeline.preproduction.start, proposal.timeline.preproduction.end)} {language === 'pl' ? 'dni' : 'days'}
                </span>
              </div>
              <div className="flex items-center gap-2 text-xs text-gray-600 mb-1">
                <span>{formatShortDate(proposal.timeline.preproduction.start)}</span>
                <span>→</span>
                <span>{formatShortDate(proposal.timeline.preproduction.end)}</span>
              </div>
              <div className="w-full bg-purple-200 rounded-full h-1.5">
                <div className="bg-purple-600 h-1.5 rounded-full" style={{ width: '100%' }} />
              </div>
            </div>
            
            {/* Shooting */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="text-sm font-semibold text-red-700">
                  {language === 'pl' ? 'Zdjęcia' : 'Shooting'}
                </span>
                <span className="text-xs text-gray-600">
                  {calculateDuration(proposal.timeline.shooting.start, proposal.timeline.shooting.end)} {language === 'pl' ? 'dni' : 'days'}
                </span>
              </div>
              <div className="flex items-center gap-2 text-xs text-gray-600 mb-1">
                <span>{formatShortDate(proposal.timeline.shooting.start)}</span>
                <span>→</span>
                <span>{formatShortDate(proposal.timeline.shooting.end)}</span>
              </div>
              <div className="w-full bg-red-200 rounded-full h-1.5">
                <div className="bg-red-600 h-1.5 rounded-full" style={{ width: '100%' }} />
              </div>
            </div>
            
            {/* Postproduction */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="text-sm font-semibold text-blue-700">
                  {language === 'pl' ? 'Postprodukcja' : 'Postproduction'}
                </span>
                <span className="text-xs text-gray-600">
                  {calculateDuration(proposal.timeline.postproduction.start, proposal.timeline.postproduction.end)} {language === 'pl' ? 'dni' : 'days'}
                </span>
              </div>
              <div className="flex items-center gap-2 text-xs text-gray-600 mb-1">
                <span>{formatShortDate(proposal.timeline.postproduction.start)}</span>
                <span>→</span>
                <span>{formatShortDate(proposal.timeline.postproduction.end)}</span>
              </div>
              <div className="w-full bg-blue-200 rounded-full h-1.5">
                <div className="bg-blue-600 h-1.5 rounded-full" style={{ width: '100%' }} />
              </div>
            </div>
          </div>
        </Card>
      )}
      
      {/* Benefits */}
      {proposal.benefits.length > 0 && (
        <Card className="p-4 bg-green-50 border border-green-200 mb-4">
          <h5 className="font-semibold text-green-900 mb-2">
            {language === 'pl' ? '✅ Korzyści:' : '✅ Benefits:'}
          </h5>
          <ul className="space-y-1">
            {proposal.benefits.slice(0, 3).map((benefit, idx) => (
              <li key={idx} className="flex items-start gap-2 text-sm text-green-800">
                <span className="text-green-600">•</span>
                <span>{benefit}</span>
              </li>
            ))}
          </ul>
        </Card>
      )}
      
      {/* Action Buttons */}
      <div className="space-y-3">
        <Button
          className="w-full bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white h-12"
          onClick={onAccept}
        >
          <CheckCircle className="w-5 h-5 mr-2" />
          {language === 'pl' ? 'Akceptuję propozycję' : 'I Accept the Proposal'}
        </Button>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <Button
            variant="outline"
            className="border-blue-300 text-blue-700 hover:bg-blue-50"
            onClick={onNegotiate}
          >
            <Edit className="w-4 h-4 mr-2" />
            {language === 'pl' ? 'Chcę zaproponować inne daty' : 'I Want to Propose Other Dates'}
          </Button>
          
          <Button
            variant="outline"
            className="border-red-300 text-red-700 hover:bg-red-50"
            onClick={onReject}
          >
            <XCircle className="w-4 h-4 mr-2" />
            {language === 'pl' ? 'Odrzuć propozycję' : 'Reject Proposal'}
          </Button>
        </div>
      </div>
      
      {/* Help Text */}
      <p className="text-xs text-gray-500 text-center mt-4">
        {language === 'pl'
          ? 'Masz pytania? Skontaktuj się z nami przed podjęciem decyzji.'
          : 'Have questions? Contact us before making a decision.'}
      </p>
    </Card>
  );
}
