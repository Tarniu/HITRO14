/**
 * CHANGE ORDER APPROVAL CARD
 * 
 * Enhanced approval UI with alternatives for clients
 * Shows cost increase + smart alternatives to reduce costs
 */

import React, { useState, useEffect } from 'react';
import {
  Check,
  X,
  MessageCircle,
  TrendingDown,
  AlertCircle,
  Info,
  ChevronRight,
  Sparkles,
  DollarSign,
} from 'lucide-react';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { useI18n } from '../../contexts/I18nContext';
import { ChangeOrder } from '../../types/changeOrder';
import {
  AlternativeScenario,
  ApprovalContext,
  ClientApprovalAction,
} from '../../types/clientApproval';
import {
  generateAlternatives,
  generateCostComparison,
} from '../../services/alternativeProposalService';
import { AlternativeOptionsList } from './AlternativeOptionsList';
import { CostImpactComparison } from './CostImpactComparison';
import { NegotiationThread } from './NegotiationThread';

interface ChangeOrderApprovalCardProps {
  changeOrder: ChangeOrder;
  context: ApprovalContext;
  onApprove: (notes?: string) => void;
  onReject: (reason: string) => void;
  onSelectAlternative: (scenario: AlternativeScenario) => void;
  onStartNegotiation: (message: string) => void;
  clientId: string;
  clientName: string;
}

export function ChangeOrderApprovalCard({
  changeOrder,
  context,
  onApprove,
  onReject,
  onSelectAlternative,
  onStartNegotiation,
  clientId,
  clientName,
}: ChangeOrderApprovalCardProps) {
  const { locale } = useI18n();
  
  const [alternatives, setAlternatives] = useState<AlternativeScenario[]>([]);
  const [selectedAlternative, setSelectedAlternative] = useState<AlternativeScenario | null>(null);
  const [loading, setLoading] = useState(true);
  const [showNegotiation, setShowNegotiation] = useState(false);
  const [activeTab, setActiveTab] = useState<string>('overview');

  useEffect(() => {
    loadAlternatives();
  }, [changeOrder.id]);

  async function loadAlternatives() {
    setLoading(true);
    try {
      const scenarios = await generateAlternatives(context);
      setAlternatives(scenarios);
      
      // Auto-select recommended scenario
      const recommended = scenarios.find(s => s.recommended);
      if (recommended) {
        setSelectedAlternative(recommended);
      }
    } catch (error) {
      console.error('Failed to load alternatives:', error);
    } finally {
      setLoading(false);
    }
  }

  function handleAccept() {
    if (selectedAlternative && selectedAlternative.savings > 0) {
      // Client selected an alternative
      onSelectAlternative(selectedAlternative);
    } else {
      // Client accepts as-is
      onApprove();
    }
  }

  const comparison = generateCostComparison(alternatives);
  const hasSavingsOptions = alternatives.some(a => a.savings > 0);
  const bestSavings = Math.max(...alternatives.map(a => a.savings), 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card className="p-6 bg-gradient-to-r from-amber-50 to-orange-50 border-2 border-amber-300">
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <AlertCircle className="h-6 w-6 text-amber-600" />
              <h2 className="text-xl font-bold text-gray-900">
                {locale === 'pl' ? 'Zmiana w zamówieniu wymaga zatwierdzenia' : 'Order Change Requires Approval'}
              </h2>
            </div>
            <p className="text-gray-700">
              {changeOrder.description}
            </p>
          </div>
          
          <Badge variant="secondary" className="bg-amber-200 text-amber-900 ml-4">
            {changeOrder.id}
          </Badge>
        </div>

        {/* Cost Impact */}
        <div className="flex items-center justify-between p-4 bg-white rounded-lg border-2 border-amber-200">
          <div>
            <p className="text-sm text-gray-600 mb-1">
              {locale === 'pl' ? 'Zmiana kosztu:' : 'Cost Change:'}
            </p>
            <p className="text-3xl font-bold text-gray-900">
              +${changeOrder.adjustmentAmount.toLocaleString()}
            </p>
          </div>
          
          {hasSavingsOptions && (
            <div className="text-right">
              <div className="flex items-center gap-2 mb-1">
                <Sparkles className="h-5 w-5 text-green-600" />
                <p className="text-sm font-medium text-green-800">
                  {locale === 'pl' ? 'Możliwe oszczędności:' : 'Potential Savings:'}
                </p>
              </div>
              <p className="text-2xl font-bold text-green-600">
                ${bestSavings.toLocaleString()}
              </p>
            </div>
          )}
        </div>
      </Card>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="overview">
            <Info className="h-4 w-4 mr-2" />
            {locale === 'pl' ? 'Przegląd' : 'Overview'}
          </TabsTrigger>
          <TabsTrigger value="alternatives">
            <TrendingDown className="h-4 w-4 mr-2" />
            {locale === 'pl' ? 'Alternatywy' : 'Alternatives'}
            {hasSavingsOptions && (
              <Badge variant="secondary" className="ml-2 bg-green-100 text-green-800">
                {alternatives.filter(a => a.savings > 0).length}
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="comparison">
            <DollarSign className="h-4 w-4 mr-2" />
            {locale === 'pl' ? 'Porównanie' : 'Comparison'}
          </TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-4">
          <Card className="p-6">
            <h3 className="font-semibold text-gray-900 mb-4">
              {locale === 'pl' ? 'Szczegóły zmiany' : 'Change Details'}
            </h3>
            
            <div className="space-y-3">
              <div className="flex justify-between py-2 border-b">
                <span className="text-gray-600">
                  {locale === 'pl' ? 'Typ:' : 'Type:'}
                </span>
                <span className="font-medium text-gray-900">
                  {getChangeOrderTypeLabel(changeOrder.type, locale)}
                </span>
              </div>
              
              <div className="flex justify-between py-2 border-b">
                <span className="text-gray-600">
                  {locale === 'pl' ? 'Powód:' : 'Reason:'}
                </span>
                <span className="font-medium text-gray-900">
                  {changeOrder.reason}
                </span>
              </div>
              
              <div className="flex justify-between py-2 border-b">
                <span className="text-gray-600">
                  {locale === 'pl' ? 'Zgłoszone przez:' : 'Requested by:'}
                </span>
                <span className="font-medium text-gray-900">
                  {changeOrder.requestedByName}
                </span>
              </div>
              
              {changeOrder.notes && (
                <div className="pt-3">
                  <p className="text-sm text-gray-600 mb-2">
                    {locale === 'pl' ? 'Uwagi PM:' : 'PM Notes:'}
                  </p>
                  <Card className="p-3 bg-gray-50">
                    <p className="text-sm text-gray-800">{changeOrder.notes}</p>
                  </Card>
                </div>
              )}
            </div>
          </Card>

          {/* Related Expenses Breakdown */}
          {context.relatedExpenses && context.relatedExpenses.length > 0 && (
            <Card className="p-6">
              <h3 className="font-semibold text-gray-900 mb-4">
                {locale === 'pl' ? 'Składniki kosztu' : 'Cost Breakdown'}
              </h3>
              
              <div className="space-y-2">
                {context.relatedExpenses.map((expense, idx) => (
                  <div key={idx} className="flex items-center justify-between py-2 border-b last:border-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-gray-700">{expense.description}</span>
                      {expense.canAvoid && (
                        <Badge variant="secondary" className="bg-green-100 text-green-800 text-xs">
                          {locale === 'pl' ? 'Można uniknąć' : 'Avoidable'}
                        </Badge>
                      )}
                    </div>
                    <span className="font-medium text-gray-900">
                      ${expense.amount.toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
            </Card>
          )}

          {/* Quick Actions */}
          <div className="flex gap-3">
            <Button
              variant="outline"
              onClick={() => setActiveTab('alternatives')}
              className="flex-1"
            >
              <TrendingDown className="h-4 w-4 mr-2" />
              {locale === 'pl' ? 'Zobacz alternatywy' : 'View Alternatives'}
            </Button>
            <Button
              onClick={handleAccept}
              className="flex-1"
            >
              <Check className="h-4 w-4 mr-2" />
              {locale === 'pl' ? 'Zatwierdź' : 'Approve'}
            </Button>
          </div>
        </TabsContent>

        {/* Alternatives Tab */}
        <TabsContent value="alternatives" className="space-y-4">
          {loading ? (
            <Card className="p-8 text-center">
              <div className="animate-spin h-8 w-8 border-4 border-indigo-600 border-t-transparent rounded-full mx-auto mb-4" />
              <p className="text-gray-600">
                {locale === 'pl' ? 'Generowanie alternatyw...' : 'Generating alternatives...'}
              </p>
            </Card>
          ) : (
            <>
              {/* Best Savings Highlight */}
              {bestSavings > 0 && (
                <Card className="p-4 bg-gradient-to-r from-green-50 to-emerald-50 border-2 border-green-300">
                  <div className="flex items-center gap-3">
                    <Sparkles className="h-6 w-6 text-green-600 flex-shrink-0" />
                    <div className="flex-1">
                      <p className="font-semibold text-green-900">
                        {locale === 'pl'
                          ? `Możesz zaoszczędzić do $${bestSavings.toLocaleString()}!`
                          : `You can save up to $${bestSavings.toLocaleString()}!`}
                      </p>
                      <p className="text-sm text-green-700">
                        {locale === 'pl'
                          ? 'Wybierz jedną z poniższych alternatyw'
                          : 'Select one of the alternatives below'}
                      </p>
                    </div>
                  </div>
                </Card>
              )}

              {/* Alternatives List */}
              <AlternativeOptionsList
                alternatives={alternatives}
                selectedId={selectedAlternative?.id}
                onSelect={setSelectedAlternative}
                locale={locale}
              />

              {/* Action Buttons */}
              <div className="flex gap-3">
                <Button
                  variant="outline"
                  onClick={() => setShowNegotiation(true)}
                  className="flex-1"
                >
                  <MessageCircle className="h-4 w-4 mr-2" />
                  {locale === 'pl' ? 'Negocjuj z PM' : 'Negotiate with PM'}
                </Button>
                
                <Button
                  onClick={handleAccept}
                  disabled={!selectedAlternative}
                  className="flex-1"
                >
                  {selectedAlternative && selectedAlternative.savings > 0 ? (
                    <>
                      <Check className="h-4 w-4 mr-2" />
                      {locale === 'pl' 
                        ? `Wybierz (oszczędź $${selectedAlternative.savings.toLocaleString()})`
                        : `Select (save $${selectedAlternative.savings.toLocaleString()})`}
                    </>
                  ) : (
                    <>
                      <Check className="h-4 w-4 mr-2" />
                      {locale === 'pl' ? 'Zatwierdź' : 'Approve'}
                    </>
                  )}
                </Button>
              </div>
            </>
          )}
        </TabsContent>

        {/* Comparison Tab */}
        <TabsContent value="comparison">
          <CostImpactComparison
            comparison={comparison}
            alternatives={alternatives}
            selectedId={selectedAlternative?.id}
            onSelect={setSelectedAlternative}
            locale={locale}
          />
          
          <div className="flex gap-3 mt-4">
            <Button
              variant="outline"
              onClick={() => setActiveTab('alternatives')}
            >
              {locale === 'pl' ? 'Powrót do alternatyw' : 'Back to Alternatives'}
            </Button>
            <Button
              onClick={handleAccept}
              disabled={!selectedAlternative}
              className="flex-1"
            >
              <Check className="h-4 w-4 mr-2" />
              {locale === 'pl' ? 'Zatwierdź wybór' : 'Confirm Selection'}
            </Button>
          </div>
        </TabsContent>
      </Tabs>

      {/* Reject Button (always visible) */}
      <Card className="p-4 border-red-200 bg-red-50">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <X className="h-5 w-5 text-red-600" />
            <div>
              <p className="font-medium text-red-900">
                {locale === 'pl' ? 'Nie zgadzam się z tymi kosztami' : 'I disagree with these costs'}
              </p>
              <p className="text-sm text-red-700">
                {locale === 'pl' 
                  ? 'Rozpocznie to proces rozwiązywania sporu'
                  : 'This will initiate a dispute resolution process'}
              </p>
            </div>
          </div>
          <Button
            variant="destructive"
            onClick={() => {
              const reason = prompt(locale === 'pl' 
                ? 'Podaj powód odrzucenia:'
                : 'Provide rejection reason:');
              if (reason) {
                onReject(reason);
              }
            }}
          >
            {locale === 'pl' ? 'Odrzuć' : 'Reject'}
          </Button>
        </div>
      </Card>

      {/* Negotiation Modal */}
      {showNegotiation && (
        <NegotiationThread
          changeOrderId={changeOrder.id}
          clientId={clientId}
          clientName={clientName}
          onClose={() => setShowNegotiation(false)}
          onSendMessage={onStartNegotiation}
        />
      )}
    </div>
  );
}

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

function getChangeOrderTypeLabel(type: string, locale: string): string {
  const labels: Record<string, { pl: string; en: string }> = {
    EXPENSE_REIMBURSEMENT: { pl: 'Zwrot kosztów', en: 'Expense Reimbursement' },
    SCOPE_INCREASE: { pl: 'Zwiększenie zakresu', en: 'Scope Increase' },
    RUSH_FEE: { pl: 'Opłata RUSH', en: 'Rush Fee' },
    TALENT_UPGRADE: { pl: 'Upgrade talentów', en: 'Talent Upgrade' },
    OVERTIME: { pl: 'Nadgodziny', en: 'Overtime' },
    LOCATION_CHANGE: { pl: 'Zmiana lokalizacji', en: 'Location Change' },
    DATE_CHANGE: { pl: 'Zmiana daty', en: 'Date Change' },
    CUSTOM: { pl: 'Inne', en: 'Custom' },
  };
  
  return labels[type]?.[locale] || type;
}
