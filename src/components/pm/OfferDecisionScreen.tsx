/**
 * OFFER DECISION SCREEN
 * 
 * Main screen for PM to review and decide on project offer
 * Two modes: Decision Snapshot (default) and Deep Dive (optional)
 */

import { useState } from 'react';
import { X, ArrowLeft, ExternalLink } from 'lucide-react';
import { Order } from '../../types/core';
import { useI18n } from '../../contexts/I18nContext';

// Sidebar components
import { SLADecisionTimer } from './SLADecisionTimer';
import { CompensationBreakdown } from './CompensationBreakdown';
import { CapacityMeter } from './CapacityMeter';

// Snapshot components
import { ProjectIdentityHeader } from './ProjectIdentityHeader';
import { RiskChipsRow } from './RiskChipsRow';
import { ScopeQuickView } from './ScopeQuickView';
import { GatesMissingInputs } from './GatesMissingInputs';
import { TeamCoordinationPreview } from './TeamCoordinationPreview';
import { BriefPreview } from './BriefPreview';

// Services
import { calculatePMCompensation } from '../../services/compensationCalculatorService';
import { calculateLoadScore } from '../../services/pmLoadScoreService';
import { toast } from 'sonner';

type OfferDecisionScreenProps = {
  order: Order;
  pmId: string;
  pmName: string;
  currentUnits: number;
  maxUnits: number;
  onAccept: () => void;
  onDecline: (reason: string, reasonText?: string) => void;
  onClose: () => void;
};

type ViewMode = 'SNAPSHOT' | 'DEEP_DIVE';

export function OfferDecisionScreen({
  order,
  pmId,
  pmName,
  currentUnits,
  maxUnits,
  onAccept,
  onDecline,
  onClose
}: OfferDecisionScreenProps) {
  const { t, language } = useI18n();
  const [viewMode, setViewMode] = useState<ViewMode>('SNAPSHOT');
  const [showDeclineForm, setShowDeclineForm] = useState(false);
  const [showAcceptConfirm, setShowAcceptConfirm] = useState(false);
  const [declineReason, setDeclineReason] = useState('');
  const [declineReasonText, setDeclineReasonText] = useState('');
  const [acceptCheckbox, setAcceptCheckbox] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Calculate compensation & capacity
  const compensation = calculatePMCompensation(order, undefined, undefined, language);
  const loadScore = calculateLoadScore(order);
  const afterAcceptance = currentUnits + loadScore.capacityUnits;
  const canAccept = afterAcceptance <= maxUnits;

  // SLA deadline
  const offerDeadline = order.pmOfferDeadline 
    ? new Date(order.pmOfferDeadline)
    : new Date(Date.now() + 2 * 60 * 60 * 1000); // fallback: 2h from now

  // Decline reasons
  const DECLINE_REASONS = [
    { value: 'AVAILABILITY', labelPl: 'Brak dostępności', labelEn: 'Not available' },
    { value: 'CAPACITY_OVERLOAD', labelPl: 'Przekroczenie capacity', labelEn: 'Capacity overload' },
    { value: 'SKILL_MISMATCH', labelPl: 'Niedopasowanie kompetencji', labelEn: 'Skill mismatch' },
    { value: 'RUSH_TOO_TIGHT', labelPl: 'Rush za ciasny', labelEn: 'Rush too tight' },
    { value: 'CLIENT_ISSUE', labelPl: 'Problem z klientem', labelEn: 'Client issue' },
    { value: 'OTHER', labelPl: 'Inny powód', labelEn: 'Other reason' }
  ];

  // Handlers
  const handleAccept = async () => {
    if (!acceptCheckbox) {
      toast.error(language === 'pl' ? 'Potwierdź zrozumienie scope i timeline' : 'Confirm understanding of scope & timeline');
      return;
    }

    setIsSubmitting(true);
    try {
      await onAccept();
      toast.success(language === 'pl' ? 'Projekt zaakceptowany!' : 'Project accepted!');
      onClose();
    } catch (error) {
      toast.error(language === 'pl' ? 'Błąd akceptacji' : 'Error accepting');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDecline = async () => {
    if (!declineReason) {
      toast.error(language === 'pl' ? 'Wybierz powód' : 'Select reason');
      return;
    }

    if (declineReason === 'OTHER' && !declineReasonText.trim()) {
      toast.error(language === 'pl' ? 'Opisz powód' : 'Describe reason');
      return;
    }

    setIsSubmitting(true);
    try {
      await onDecline(declineReason, declineReasonText);
      toast.success(language === 'pl' ? 'Projekt odrzucony' : 'Project declined');
      onClose();
    } catch (error) {
      toast.error(language === 'pl' ? 'Błąd odrzucenia' : 'Error declining');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEscalate = () => {
    toast.info(language === 'pl' ? 'Eskalacja do admina...' : 'Escalating to admin...');
    // TODO: Implement admin escalation
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-gray-50 rounded-xl shadow-2xl w-full max-w-7xl max-h-[95vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 bg-white border-b border-gray-200 flex items-center justify-between">
          <div className="flex items-center gap-4">
            {viewMode === 'DEEP_DIVE' && (
              <button
                onClick={() => setViewMode('SNAPSHOT')}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <ArrowLeft className="w-5 h-5 text-gray-600" />
              </button>
            )}
            
            <div>
              <h1 className="text-xl font-bold text-gray-900">
                {language === 'pl' ? 'Nowa oferta projektu' : 'New Project Offer'}
              </h1>
              <p className="text-sm text-gray-600">
                {order.orderNumber} • {order.clientName}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* View Mode Toggle */}
            {viewMode === 'SNAPSHOT' && (
              <button
                onClick={() => setViewMode('DEEP_DIVE')}
                className="px-4 py-2 text-sm text-purple-600 hover:bg-purple-50 rounded-lg font-medium transition-colors flex items-center gap-2"
              >
                <ExternalLink className="w-4 h-4" />
                {language === 'pl' ? 'Deep Dive' : 'Deep Dive'}
              </button>
            )}

            <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
              <X className="w-5 h-5 text-gray-500" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-hidden flex">
          {/* Desktop: 2-column layout */}
          <div className="hidden lg:flex flex-1 overflow-hidden">
            {/* LEFT SIDEBAR */}
            <div className="w-80 xl:w-96 bg-white border-r border-gray-200 overflow-y-auto p-6 space-y-6">
              {/* SLA Timer */}
              <SLADecisionTimer offerDeadline={offerDeadline} language={language} />

              {/* Compensation */}
              <div>
                <div className="text-sm font-medium text-gray-700 mb-3">
                  {language === 'pl' ? 'Twoje wynagrodzenie' : 'Your Compensation'}
                </div>
                <CompensationBreakdown
                  compensation={compensation}
                  language={language}
                  showPotential={true}
                  compact={true}
                />
              </div>

              {/* Capacity */}
              <div>
                <div className="text-sm font-medium text-gray-700 mb-3">
                  {language === 'pl' ? 'Obciążenie' : 'Capacity'}
                </div>
                <CapacityMeter
                  currentUnits={currentUnits}
                  maxUnits={maxUnits}
                  projectUnits={loadScore.capacityUnits}
                  language={language}
                  showProjectImpact={true}
                />
              </div>

              {/* Decision Actions */}
              <div className="space-y-3 pt-4 border-t border-gray-200">
                {!showDeclineForm ? (
                  <>
                    <button
                      onClick={() => setShowAcceptConfirm(true)}
                      disabled={!canAccept || isSubmitting}
                      className="w-full px-6 py-3 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {language === 'pl' ? 'Akceptuj projekt' : 'Accept Project'}
                    </button>

                    <button
                      onClick={() => setShowDeclineForm(true)}
                      disabled={isSubmitting}
                      className="w-full px-6 py-3 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-100 transition-colors"
                    >
                      {language === 'pl' ? 'Odrzuć' : 'Decline'}
                    </button>

                    <button
                      onClick={handleEscalate}
                      className="w-full px-6 py-2 text-sm text-purple-600 hover:text-purple-700 font-medium"
                    >
                      {language === 'pl' ? 'Zapytaj admina' : 'Ask admin'}
                    </button>
                  </>
                ) : (
                  <>
                    <select
                      value={declineReason}
                      onChange={(e) => setDeclineReason(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                    >
                      <option value="">{language === 'pl' ? 'Wybierz powód...' : 'Select reason...'}</option>
                      {DECLINE_REASONS.map(r => (
                        <option key={r.value} value={r.value}>
                          {language === 'pl' ? r.labelPl : r.labelEn}
                        </option>
                      ))}
                    </select>

                    {declineReason === 'OTHER' && (
                      <textarea
                        value={declineReasonText}
                        onChange={(e) => setDeclineReasonText(e.target.value)}
                        placeholder={language === 'pl' ? 'Opisz powód...' : 'Describe reason...'}
                        rows={3}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                      />
                    )}

                    <div className="text-xs text-orange-700 bg-orange-50 border border-orange-200 rounded p-2">
                      {language === 'pl' ? 'Powód widoczny tylko dla admina' : 'Reason visible only to admin'}
                    </div>

                    <button
                      onClick={handleDecline}
                      disabled={isSubmitting}
                      className="w-full px-6 py-3 bg-red-600 text-white rounded-lg font-medium hover:bg-red-700 transition-colors"
                    >
                      {language === 'pl' ? 'Potwierdź odrzucenie' : 'Confirm Decline'}
                    </button>

                    <button
                      onClick={() => {
                        setShowDeclineForm(false);
                        setDeclineReason('');
                        setDeclineReasonText('');
                      }}
                      className="w-full px-6 py-2 text-sm text-gray-600 hover:text-gray-700"
                    >
                      {language === 'pl' ? 'Anuluj' : 'Cancel'}
                    </button>
                  </>
                )}
              </div>

              {!canAccept && !showDeclineForm && (
                <div className="text-xs text-red-700 bg-red-50 border border-red-200 rounded p-3">
                  {language === 'pl' 
                    ? 'Przekroczenie limitu capacity. Poproś admina o override.'
                    : 'Capacity limit exceeded. Request admin override.'}
                </div>
              )}
            </div>

            {/* RIGHT MAIN PANEL */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {viewMode === 'SNAPSHOT' ? (
                <>
                  <ProjectIdentityHeader order={order} language={language} />
                  <RiskChipsRow order={order} language={language} />
                  <ScopeQuickView order={order} language={language} onExpandClick={() => setViewMode('DEEP_DIVE')} />
                  <GatesMissingInputs order={order} language={language} />
                  <TeamCoordinationPreview order={order} language={language} />
                  <BriefPreview order={order} language={language} onExpandClick={() => setViewMode('DEEP_DIVE')} />
                </>
              ) : (
                <DeepDiveTabs order={order} language={language} />
              )}
            </div>
          </div>

          {/* Mobile: Single column */}
          <div className="lg:hidden flex-1 overflow-y-auto p-4 space-y-4">
            <SLADecisionTimer offerDeadline={offerDeadline} language={language} compact={false} />
            <ProjectIdentityHeader order={order} language={language} />
            <RiskChipsRow order={order} language={language} />
            <CompensationBreakdown compensation={compensation} language={language} showPotential={true} compact={true} />
            <CapacityMeter currentUnits={currentUnits} maxUnits={maxUnits} projectUnits={loadScore.capacityUnits} language={language} showProjectImpact={true} />
            <ScopeQuickView order={order} language={language} />
            <GatesMissingInputs order={order} language={language} />
            <TeamCoordinationPreview order={order} language={language} />
            <BriefPreview order={order} language={language} />

            {/* Mobile Actions */}
            <div className="sticky bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-4 space-y-3">
              <button
                onClick={() => setShowAcceptConfirm(true)}
                disabled={!canAccept}
                className="w-full px-6 py-3 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 disabled:opacity-50"
              >
                {language === 'pl' ? 'Akceptuj' : 'Accept'}
              </button>
              <button
                onClick={() => setShowDeclineForm(true)}
                className="w-full px-6 py-3 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-100"
              >
                {language === 'pl' ? 'Odrzuć' : 'Decline'}
              </button>
            </div>
          </div>
        </div>

        {/* Accept Confirmation Modal */}
        {showAcceptConfirm && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center p-4">
            <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6 space-y-4">
              <h3 className="text-lg font-bold text-gray-900">
                {language === 'pl' ? 'Potwierdź akceptację' : 'Confirm Acceptance'}
              </h3>

              <div className="space-y-2 text-sm text-gray-700">
                <div><strong>{language === 'pl' ? 'Projekt:' : 'Project:'}</strong> {order.packageName}</div>
                <div><strong>{language === 'pl' ? 'Deadline:' : 'Deadline:'}</strong> {order.expectedEndDate ? new Date(order.expectedEndDate).toLocaleDateString() : 'TBD'}</div>
                <div><strong>{language === 'pl' ? 'Wynagrodzenie:' : 'Compensation:'}</strong> {compensation.projectedMin.toLocaleString()} - {compensation.projectedMax.toLocaleString()} {compensation.baseFee.currency}</div>
                <div><strong>{language === 'pl' ? 'Capacity:' : 'Capacity:'}</strong> +{loadScore.capacityUnits} units ({afterAcceptance}/{maxUnits} total)</div>
              </div>

              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={acceptCheckbox}
                  onChange={(e) => setAcceptCheckbox(e.target.checked)}
                  className="mt-1"
                />
                <span className="text-sm text-gray-700">
                  {language === 'pl' 
                    ? 'Rozumiem scope, timeline i brakujące inputy'
                    : 'I understand the scope, timeline, and missing inputs'}
                </span>
              </label>

              <div className="text-xs text-gray-500 bg-gray-50 border border-gray-200 rounded p-2">
                {language === 'pl'
                  ? 'Zostaniesz powiadomiony gdy klient dostarczy brakujące materiały'
                  : 'You\'ll be notified when client provides missing materials'}
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => setShowAcceptConfirm(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-100"
                >
                  {language === 'pl' ? 'Anuluj' : 'Cancel'}
                </button>
                <button
                  onClick={handleAccept}
                  disabled={!acceptCheckbox || isSubmitting}
                  className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50"
                >
                  {language === 'pl' ? 'Potwierdź' : 'Confirm'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// Deep Dive Tabs Component
function DeepDiveTabs({ order, language }: { order: Order; language: 'pl' | 'en' }) {
  const [activeTab, setActiveTab] = useState<'BRIEF' | 'LOGISTICS' | 'SCOPE' | 'RISKS' | 'CLIENT' | 'LEGAL'>('BRIEF');

  const tabs = [
    { id: 'BRIEF' as const, labelPl: 'Brief', labelEn: 'Brief' },
    { id: 'LOGISTICS' as const, labelPl: 'Logistyka', labelEn: 'Logistics' },
    { id: 'SCOPE' as const, labelPl: 'Scope & Zadania', labelEn: 'Scope & Tasks' },
    { id: 'RISKS' as const, labelPl: 'Ryzyka', labelEn: 'Risks' },
    { id: 'CLIENT' as const, labelPl: 'Kontekst klienta', labelEn: 'Client Context' },
    { id: 'LEGAL' as const, labelPl: 'Legal/Licensing', labelEn: 'Legal/Licensing' }
  ];

  return (
    <div className="space-y-6">
      {/* Tabs */}
      <div className="flex gap-2 border-b border-gray-200 overflow-x-auto">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`
              px-4 py-2 font-medium text-sm whitespace-nowrap border-b-2 transition-colors
              ${activeTab === tab.id 
                ? 'border-purple-600 text-purple-600'
                : 'border-transparent text-gray-600 hover:text-gray-900'}
            `}
          >
            {language === 'pl' ? tab.labelPl : tab.labelEn}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        {activeTab === 'BRIEF' && <BriefTabContent order={order} language={language} />}
        {activeTab === 'LOGISTICS' && <LogisticsTabContent order={order} language={language} />}
        {activeTab === 'SCOPE' && <ScopeTabContent order={order} language={language} />}
        {activeTab === 'RISKS' && <RisksTabContent order={order} language={language} />}
        {activeTab === 'CLIENT' && <ClientContextTabContent order={order} language={language} />}
        {activeTab === 'LEGAL' && <LegalTabContent order={order} language={language} />}
      </div>
    </div>
  );
}

// Tab content components (simplified placeholders)
function BriefTabContent({ order, language }: { order: Order; language: 'pl' | 'en' }) {
  return (
    <div className="space-y-4">
      <h3 className="font-bold text-lg">{language === 'pl' ? 'Pełny brief' : 'Full Brief'}</h3>
      {order.brief ? (
        <div className="space-y-3 text-sm text-gray-700">
          <div><strong>{language === 'pl' ? 'Cel:' : 'Goal:'}</strong> {order.brief.projectGoal || 'N/A'}</div>
          <div><strong>{language === 'pl' ? 'Grupa docelowa:' : 'Target Audience:'}</strong> {order.brief.targetAudience || 'N/A'}</div>
          <div><strong>{language === 'pl' ? 'Przekaz:' : 'Message:'}</strong> {order.brief.keyMessage || 'N/A'}</div>
          <div><strong>{language === 'pl' ? 'Opis:' : 'Description:'}</strong> {order.brief.description || 'N/A'}</div>
        </div>
      ) : (
        <div className="text-gray-500">{language === 'pl' ? 'Brak briefu' : 'No brief provided'}</div>
      )}
    </div>
  );
}

function LogisticsTabContent({ order, language }: { order: Order; language: 'pl' | 'en' }) {
  return (
    <div className="space-y-4">
      <h3 className="font-bold text-lg">{language === 'pl' ? 'Logistyka' : 'Logistics'}</h3>
      <div className="space-y-3 text-sm text-gray-700">
        <div><strong>{language === 'pl' ? 'Lokalizacja:' : 'Location:'}</strong> {order.location || 'TBD'}</div>
        <div><strong>{language === 'pl' ? 'Data zdjęć:' : 'Shoot Date:'}</strong> {order.shootDate ? new Date(order.shootDate).toLocaleDateString() : 'TBD'}</div>
        <div><strong>{language === 'pl' ? 'Deadline:' : 'Deadline:'}</strong> {order.expectedEndDate ? new Date(order.expectedEndDate).toLocaleDateString() : 'TBD'}</div>
      </div>
    </div>
  );
}

function ScopeTabContent({ order, language }: { order: Order; language: 'pl' | 'en' }) {
  return (
    <div className="space-y-4">
      <h3 className="font-bold text-lg">{language === 'pl' ? 'Scope & Zadania' : 'Scope & Tasks'}</h3>
      <div className="space-y-2">
        {order.tasks?.map((task, idx) => (
          <div key={idx} className="p-3 bg-gray-50 rounded border border-gray-200 text-sm">
            <div className="font-medium">{task.name}</div>
            <div className="text-gray-600 text-xs mt-1">{task.status}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function RisksTabContent({ order, language }: { order: Order; language: 'pl' | 'en' }) {
  return (
    <div className="space-y-4">
      <h3 className="font-bold text-lg">{language === 'pl' ? 'Ryzyka' : 'Risks'}</h3>
      <div className="text-sm text-gray-700">
        <div><strong>{language === 'pl' ? 'Scope Risk:' : 'Scope Risk:'}</strong> {order.scopeRisk || 'LOW'}</div>
        <div><strong>{language === 'pl' ? 'Rush:' : 'Rush:'}</strong> {order.rushDelivery ? 'Yes' : 'No'}</div>
        <div><strong>{language === 'pl' ? 'Brief Quality:' : 'Brief Quality:'}</strong> {order.briefQuality || 'COMPLETE'}</div>
      </div>
    </div>
  );
}

function ClientContextTabContent({ order, language }: { order: Order; language: 'pl' | 'en' }) {
  return (
    <div className="space-y-4">
      <h3 className="font-bold text-lg">{language === 'pl' ? 'Kontekst klienta' : 'Client Context'}</h3>
      <div className="space-y-3 text-sm text-gray-700">
        <div><strong>{language === 'pl' ? 'Klient:' : 'Client:'}</strong> {order.clientName}</div>
        <div><strong>{language === 'pl' ? 'Branża:' : 'Industry:'}</strong> {order.brief?.industry || 'N/A'}</div>
        <div><strong>{language === 'pl' ? 'Poprzednie projekty:' : 'Previous projects:'}</strong> TBD</div>
      </div>
    </div>
  );
}

function LegalTabContent({ order, language }: { order: Order; language: 'pl' | 'en' }) {
  return (
    <div className="space-y-4">
      <h3 className="font-bold text-lg">{language === 'pl' ? 'Legal/Licensing' : 'Legal/Licensing'}</h3>
      <div className="space-y-3 text-sm text-gray-700">
        <div><strong>{language === 'pl' ? 'Wymagania prawne:' : 'Legal Requirements:'}</strong> {order.legalRequirements || 'PENDING'}</div>
        <div><strong>{language === 'pl' ? 'Licensing muzyki:' : 'Music Licensing:'}</strong> {order.musicLicensingStatus || 'PENDING'}</div>
        <div><strong>{language === 'pl' ? 'Kanały dystrybucji:' : 'Distribution Channels:'}</strong> {order.distributionChannels?.join(', ') || 'N/A'}</div>
      </div>
    </div>
  );
}
