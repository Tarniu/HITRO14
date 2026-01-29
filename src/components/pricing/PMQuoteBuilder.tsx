import { useState } from 'react';
import { Save, Send, AlertTriangle, CheckCircle, Users, DollarSign, TrendingDown, Lock } from 'lucide-react';
import { QuoteBuilderState, DownSellSuggestion } from '../../types/pricing';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';

interface PMQuoteBuilderProps {
  state: QuoteBuilderState;
  onAssignTalent: (taskId: string, talentId: string) => void;
  onUpdateUrgency: (taskId: string, urgency: 'NORMAL' | 'RUSH' | 'SUPER_RUSH') => void;
  onLockQuote: () => void;
  onSendToClient: () => void;
  onApplyDownSell: (suggestion: DownSellSuggestion) => void;
}

export function PMQuoteBuilder({
  state,
  onAssignTalent,
  onUpdateUrgency,
  onLockQuote,
  onSendToClient,
  onApplyDownSell
}: PMQuoteBuilderProps) {
  const [showDownSell, setShowDownSell] = useState(false);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('pl-PL', {
      style: 'currency',
      currency: state.clientPriceCalculation?.currency || 'PLN'
    }).format(amount);
  };

  const getWarningIcon = (severity: 'INFO' | 'WARNING' | 'ERROR') => {
    if (severity === 'ERROR') return <AlertTriangle className="w-4 h-4 text-red-600" />;
    if (severity === 'WARNING') return <AlertTriangle className="w-4 h-4 text-orange-600" />;
    return <CheckCircle className="w-4 h-4 text-blue-600" />;
  };

  const getWarningColor = (severity: 'INFO' | 'WARNING' | 'ERROR') => {
    if (severity === 'ERROR') return 'bg-red-50 border-red-200';
    if (severity === 'WARNING') return 'bg-orange-50 border-orange-200';
    return 'bg-blue-50 border-blue-200';
  };

  const mockDownSellSuggestions: DownSellSuggestion[] = [
    {
      type: 'REDUCE_VARIANTS',
      description: 'Reduce from 5 video variants to 3',
      estimatedSavings: state.budgetDelta ? Math.abs(state.budgetDelta) * 0.4 : 2000,
      impact: 'Client receives 3 optimized variants instead of 5',
      recommendation: 'HIGH'
    },
    {
      type: 'REDUCE_SCOPE',
      description: 'Remove motion graphics package',
      estimatedSavings: state.budgetDelta ? Math.abs(state.budgetDelta) * 0.6 : 3000,
      impact: 'Static graphics instead of animated',
      recommendation: 'MEDIUM'
    },
    {
      type: 'REDUCE_ROLES',
      description: 'Combine editing + color grading (single talent)',
      estimatedSavings: state.budgetDelta ? Math.abs(state.budgetDelta) * 0.3 : 1500,
      impact: 'Longer timeline, but cost-effective',
      recommendation: 'LOW'
    }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl text-gray-900 mb-1">Quote Builder</h2>
          <p className="text-sm text-gray-600">{state.orderName}</p>
        </div>
        <Badge className={`${
          state.status === 'LOCKED' ? 'bg-green-100 text-green-800' :
          state.status === 'SENT_TO_CLIENT' ? 'bg-blue-100 text-blue-800' :
          state.status === 'READY' ? 'bg-purple-100 text-purple-800' :
          'bg-gray-100 text-gray-800'
        }`}>
          {state.status.replace(/_/g, ' ')}
        </Badge>
      </div>

      {/* Budget Status */}
      {state.clientBudget && state.clientPriceCalculation && (
        <Card className={`p-6 ${
          state.budgetStatus === 'OVER' ? 'bg-red-50 border-red-200' :
          state.budgetStatus === 'ON_TARGET' ? 'bg-green-50 border-green-200' :
          'bg-blue-50 border-blue-200'
        }`}>
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-sm text-gray-700 mb-1">Client Budget</p>
              <p className="text-2xl font-medium text-gray-900">
                {formatCurrency(state.clientBudget)}
              </p>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-700 mb-1">Current Quote</p>
              <p className="text-2xl font-medium text-gray-900">
                {formatCurrency(state.clientPriceCalculation.clientPrice)}
              </p>
            </div>
          </div>

          {state.budgetDelta !== undefined && (
            <div className={`p-3 rounded-lg ${
              state.budgetStatus === 'OVER' ? 'bg-red-100' :
              state.budgetStatus === 'ON_TARGET' ? 'bg-green-100' :
              'bg-blue-100'
            }`}>
              <div className="flex items-center justify-between">
                <span className={`text-sm font-medium ${
                  state.budgetStatus === 'OVER' ? 'text-red-900' :
                  state.budgetStatus === 'ON_TARGET' ? 'text-green-900' :
                  'text-blue-900'
                }`}>
                  {state.budgetStatus === 'OVER' ? 'Over Budget' :
                   state.budgetStatus === 'ON_TARGET' ? 'On Target' :
                   'Under Budget'}
                </span>
                <span className={`text-sm font-medium ${
                  state.budgetStatus === 'OVER' ? 'text-red-900' :
                  state.budgetStatus === 'ON_TARGET' ? 'text-green-900' :
                  'text-blue-900'
                }`}>
                  {state.budgetDelta > 0 ? '+' : ''}{formatCurrency(state.budgetDelta)}
                </span>
              </div>
            </div>
          )}

          {state.budgetStatus === 'OVER' && (
            <Button
              onClick={() => setShowDownSell(true)}
              className="mt-4 w-full bg-orange-600 hover:bg-orange-700 text-white"
            >
              <TrendingDown className="w-4 h-4 mr-2" />
              View Down-Sell Options
            </Button>
          )}
        </Card>
      )}

      {/* Tasks */}
      <div>
        <h3 className="text-sm font-medium text-gray-900 mb-3">Tasks & Assignments</h3>
        <div className="space-y-3">
          {state.tasks.map((task) => (
            <Card key={task.taskId} className="p-5">
              {/* Task header */}
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <h4 className="text-sm font-medium text-gray-900 mb-1">
                    {task.taskName}
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    <Badge className="bg-gray-100 text-gray-800 text-xs">
                      {task.taskType}
                    </Badge>
                    <Badge className="bg-blue-100 text-blue-800 text-xs">
                      Difficulty: {task.difficulty}/5
                    </Badge>
                    <Badge className={`text-xs ${
                      task.urgency === 'NORMAL' ? 'bg-green-100 text-green-800' :
                      task.urgency === 'RUSH' ? 'bg-orange-100 text-orange-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {task.urgency.replace('_', ' ')}
                    </Badge>
                    <Badge className="bg-purple-100 text-purple-800 text-xs">
                      {task.confidence}% confidence
                    </Badge>
                  </div>
                </div>
                {task.talentPayCalculation && (
                  <div className="text-right ml-4">
                    <p className="text-sm text-gray-600 mb-1">Cost</p>
                    <p className="text-sm font-medium text-gray-900">
                      {formatCurrency(task.talentPayCalculation.totalPay)}
                    </p>
                  </div>
                )}
              </div>

              {/* Assigned talent */}
              {task.assignedTalentId ? (
                <div className="p-3 bg-green-50 border border-green-200 rounded-lg mb-3">
                  <div className="flex items-center gap-2">
                    <Users className="w-4 h-4 text-green-600" />
                    <div className="flex-1">
                      <p className="text-sm font-medium text-green-900">
                        {task.assignedTalentName}
                      </p>
                      {task.talentPayCalculation && (
                        <p className="text-xs text-green-800 mt-1">
                          {task.talentPayCalculation.estimatedHours || task.talentPayCalculation.timeboxHours}h × {' '}
                          {formatCurrency(task.talentPayCalculation.talentPayRate)}/h
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg mb-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4 text-yellow-600" />
                      <p className="text-sm text-yellow-900">No talent assigned</p>
                    </div>
                    <Button
                      onClick={() => {/* Open talent selector */}}
                      className="bg-yellow-600 hover:bg-yellow-700 text-white text-xs"
                    >
                      Assign Talent
                    </Button>
                  </div>
                </div>
              )}

              {/* Warnings */}
              {task.warnings.length > 0 && (
                <div className="space-y-2">
                  {task.warnings.map((warning, index) => (
                    <div
                      key={index}
                      className={`p-3 border rounded-lg ${getWarningColor(warning.severity)}`}
                    >
                      <div className="flex items-start gap-2">
                        {getWarningIcon(warning.severity)}
                        <div className="flex-1">
                          <p className={`text-sm font-medium ${
                            warning.severity === 'ERROR' ? 'text-red-900' :
                            warning.severity === 'WARNING' ? 'text-orange-900' :
                            'text-blue-900'
                          }`}>
                            {warning.type.replace(/_/g, ' ')}
                          </p>
                          <p className={`text-xs mt-1 ${
                            warning.severity === 'ERROR' ? 'text-red-800' :
                            warning.severity === 'WARNING' ? 'text-orange-800' :
                            'text-blue-800'
                          }`}>
                            {warning.message}
                          </p>
                          {warning.suggestedAction && (
                            <p className={`text-xs mt-2 font-medium ${
                              warning.severity === 'ERROR' ? 'text-red-900' :
                              warning.severity === 'WARNING' ? 'text-orange-900' :
                              'text-blue-900'
                            }`}>
                              → {warning.suggestedAction}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          ))}
        </div>
      </div>

      {/* Pricing Summary */}
      {state.clientPriceCalculation && (
        <Card className="p-6 bg-gradient-to-br from-purple-50 to-blue-50 border-purple-200">
          <h3 className="text-sm font-medium text-gray-900 mb-4">Quote Summary</h3>
          
          <div className="space-y-2 mb-4">
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-700">Talent Costs</span>
              <span className="text-gray-900">
                {formatCurrency(state.clientPriceCalculation.totalTalentPay)}
              </span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-700">PM Overhead ({(state.clientPriceCalculation.pmOverheadPercentage * 100).toFixed(0)}%)</span>
              <span className="text-gray-900">
                {formatCurrency(state.clientPriceCalculation.pmOverhead)}
              </span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-700">
                HITRO Margin ({(state.clientPriceCalculation.marginPercentage * 100).toFixed(0)}%)
              </span>
              <span className="text-gray-900">
                {formatCurrency(state.clientPriceCalculation.marginAmount)}
              </span>
            </div>
            {state.clientPriceCalculation.riskBufferAmount > 0 && (
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-700">
                  Risk Buffer ({(state.clientPriceCalculation.totalRiskBufferPercentage * 100).toFixed(0)}%)
                </span>
                <span className="text-gray-900">
                  {formatCurrency(state.clientPriceCalculation.riskBufferAmount)}
                </span>
              </div>
            )}
            <div className="flex items-center justify-between pt-3 border-t-2 border-purple-300">
              <span className="text-lg font-medium text-gray-900">Total Client Price</span>
              <span className="text-2xl font-medium text-purple-900">
                {formatCurrency(state.clientPriceCalculation.clientPrice)}
              </span>
            </div>
          </div>

          <Badge className={`${
            state.marginTier === 'PREMIUM' ? 'bg-purple-100 text-purple-800' : 'bg-blue-100 text-blue-800'
          }`}>
            {state.marginTier} Tier
          </Badge>
        </Card>
      )}

      {/* Actions */}
      <div className="flex gap-3">
        <Button
          onClick={onLockQuote}
          disabled={!state.canLock || state.status === 'LOCKED'}
          className="flex-1 bg-purple-600 hover:bg-purple-700 text-white disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Lock className="w-4 h-4 mr-2" />
          Lock Quote
        </Button>
        <Button
          onClick={onSendToClient}
          disabled={!state.canSend || state.status !== 'LOCKED'}
          className="flex-1 bg-green-600 hover:bg-green-700 text-white disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Send className="w-4 h-4 mr-2" />
          Send to Client
        </Button>
      </div>

      {/* Down-Sell Modal */}
      {showDownSell && state.budgetStatus === 'OVER' && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <Card className="max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="text-xl text-gray-900">Down-Sell Options</h3>
                  <p className="text-sm text-gray-600 mt-1">
                    Reduce costs to match client budget
                  </p>
                </div>
                <button
                  onClick={() => setShowDownSell(false)}
                  className="p-2 hover:bg-gray-100 rounded-lg"
                >
                  ×
                </button>
              </div>

              <div className="mb-6 p-4 bg-orange-50 border border-orange-200 rounded-lg">
                <p className="text-sm text-orange-900">
                  <strong>Over budget by {formatCurrency(Math.abs(state.budgetDelta || 0))}</strong>
                </p>
                <p className="text-xs text-orange-800 mt-1">
                  Select one or more options below to reduce the quote
                </p>
              </div>

              <div className="space-y-3">
                {mockDownSellSuggestions.map((suggestion, index) => (
                  <Card key={index} className={`p-4 border-2 ${
                    suggestion.recommendation === 'HIGH' ? 'border-green-300' :
                    suggestion.recommendation === 'MEDIUM' ? 'border-blue-300' :
                    'border-gray-300'
                  }`}>
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className="text-sm font-medium text-gray-900">
                            {suggestion.description}
                          </h4>
                          <Badge className={`text-xs ${
                            suggestion.recommendation === 'HIGH' ? 'bg-green-100 text-green-800' :
                            suggestion.recommendation === 'MEDIUM' ? 'bg-blue-100 text-blue-800' :
                            'bg-gray-100 text-gray-800'
                          }`}>
                            {suggestion.recommendation}
                          </Badge>
                        </div>
                        <p className="text-xs text-gray-600">{suggestion.impact}</p>
                      </div>
                      <div className="text-right ml-4">
                        <p className="text-lg font-medium text-green-600">
                          -{formatCurrency(suggestion.estimatedSavings)}
                        </p>
                      </div>
                    </div>
                    <Button
                      onClick={() => {
                        onApplyDownSell(suggestion);
                        setShowDownSell(false);
                      }}
                      className="w-full bg-blue-600 hover:bg-blue-700 text-white"
                    >
                      Apply This Option
                    </Button>
                  </Card>
                ))}
              </div>

              <div className="mt-6 flex justify-end">
                <Button onClick={() => setShowDownSell(false)} variant="outline">
                  Cancel
                </Button>
              </div>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
