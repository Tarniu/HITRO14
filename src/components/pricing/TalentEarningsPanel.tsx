import { DollarSign, TrendingUp, Lock, Unlock, Award, Lightbulb, Clock } from 'lucide-react';
import { TalentEarnings } from '../../types/pricing';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';

interface TalentEarningsPanelProps {
  earnings: TalentEarnings;
  onViewDetails?: () => void;
}

export function TalentEarningsPanel({ earnings, onViewDetails }: TalentEarningsPanelProps) {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('pl-PL', {
      style: 'currency',
      currency: earnings.currency
    }).format(amount);
  };

  const holdbackPercentage = earnings.holdback 
    ? (earnings.holdback.holdbackAmount / earnings.totalEarnings) * 100 
    : 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl text-gray-900 mb-1">Your Earnings</h2>
        <p className="text-sm text-gray-600">
          {earnings.orderName}
        </p>
      </div>

      {/* Total Earnings Card */}
      <Card className="p-6 bg-gradient-to-br from-green-50 to-emerald-50 border-green-200">
        <div className="flex items-start justify-between mb-4">
          <div>
            <p className="text-sm text-green-700 mb-1">Total Earnings</p>
            <p className="text-3xl font-medium text-gray-900">
              {formatCurrency(earnings.totalEarnings)}
            </p>
          </div>
          <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center">
            <DollarSign className="w-6 h-6 text-green-600" />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4 pt-4 border-t border-green-200">
          <div>
            <p className="text-xs text-green-700 mb-1">Base Pay</p>
            <p className="text-sm font-medium text-gray-900">
              {formatCurrency(earnings.totalBasePay)}
            </p>
          </div>
          <div>
            <p className="text-xs text-green-700 mb-1">Bonuses</p>
            <p className="text-sm font-medium text-gray-900">
              {formatCurrency(earnings.totalBonuses)}
            </p>
          </div>
          <div>
            <p className="text-xs text-green-700 mb-1">Available</p>
            <p className="text-sm font-medium text-gray-900">
              {formatCurrency(earnings.amountAvailable)}
            </p>
          </div>
        </div>
      </Card>

      {/* Tasks Breakdown */}
      <Card className="p-6">
        <h3 className="text-sm font-medium text-gray-900 mb-4">Tasks Completed</h3>
        <div className="space-y-3">
          {earnings.tasks.map((task) => (
            <div key={task.taskId} className="p-4 bg-gray-50 rounded-lg">
              <div className="flex items-start justify-between mb-2">
                <div className="flex-1">
                  <h4 className="text-sm font-medium text-gray-900">{task.taskName}</h4>
                  <p className="text-xs text-gray-600 mt-1">
                    {task.hours}h × {formatCurrency(task.rate)}/h
                  </p>
                </div>
                <p className="text-sm font-medium text-gray-900">
                  {formatCurrency(task.basePay)}
                </p>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Bonuses */}
      {earnings.bonuses.length > 0 && (
        <Card className="p-6 bg-purple-50 border-purple-200">
          <h3 className="text-sm font-medium text-purple-900 mb-4 flex items-center gap-2">
            <Award className="w-4 h-4" />
            Bonuses Earned
          </h3>
          <div className="space-y-3">
            {earnings.bonuses.map((bonus) => (
              <div key={bonus.id} className="flex items-center justify-between p-3 bg-white rounded-lg">
                <div className="flex-1">
                  <p className="text-sm font-medium text-purple-900">
                    {bonus.type.replace(/_/g, ' ')}
                  </p>
                  <p className="text-xs text-purple-800 mt-1">{bonus.reason}</p>
                  {bonus.percentage && (
                    <Badge className="mt-2 bg-purple-100 text-purple-800 text-xs">
                      +{(bonus.percentage * 100).toFixed(0)}%
                    </Badge>
                  )}
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium text-purple-900">
                    +{formatCurrency(bonus.amount)}
                  </p>
                  {bonus.paidAt ? (
                    <Badge className="mt-1 bg-green-100 text-green-800 text-xs">
                      Paid
                    </Badge>
                  ) : bonus.approvedAt ? (
                    <Badge className="mt-1 bg-blue-100 text-blue-800 text-xs">
                      Approved
                    </Badge>
                  ) : (
                    <Badge className="mt-1 bg-yellow-100 text-yellow-800 text-xs">
                      Pending
                    </Badge>
                  )}
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Holdback */}
      {earnings.holdback && (
        <Card className="p-6 bg-orange-50 border-orange-200">
          <h3 className="text-sm font-medium text-orange-900 mb-4 flex items-center gap-2">
            <Lock className="w-4 h-4" />
            Quality Assurance Holdback
          </h3>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 bg-white rounded-lg">
              <div>
                <p className="text-sm text-orange-900">Held Amount</p>
                <p className="text-xs text-orange-800 mt-1">
                  {holdbackPercentage.toFixed(0)}% of total earnings
                </p>
              </div>
              <p className="text-lg font-medium text-orange-900">
                {formatCurrency(earnings.holdback.holdbackAmount)}
              </p>
            </div>

            <div className="p-3 bg-white rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <Clock className="w-4 h-4 text-orange-600" />
                <p className="text-sm font-medium text-orange-900">Release Condition</p>
              </div>
              <p className="text-xs text-orange-800">
                {earnings.holdback.releaseCondition === 'CLIENT_APPROVED' 
                  ? 'Released when client approves final delivery'
                  : earnings.holdback.releaseCondition === 'AUTO_APPROVE_7_DAYS'
                  ? 'Automatically released 7 days after delivery (if no issues)'
                  : 'Manual release by PM'
                }
              </p>
              {earnings.holdback.status === 'HELD' && earnings.holdback.releaseDate && (
                <p className="text-xs text-orange-700 mt-2">
                  Expected release: {new Date(earnings.holdback.releaseDate).toLocaleDateString()}
                </p>
              )}
            </div>

            {earnings.holdback.status === 'RELEASED' && (
              <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
                <div className="flex items-center gap-2">
                  <Unlock className="w-4 h-4 text-green-600" />
                  <p className="text-sm font-medium text-green-900">
                    Holdback Released!
                  </p>
                </div>
                <p className="text-xs text-green-800 mt-1">
                  {formatCurrency(earnings.holdback.releasedAmount || earnings.holdback.holdbackAmount)} released on{' '}
                  {earnings.holdback.releasedAt && new Date(earnings.holdback.releasedAt).toLocaleDateString()}
                </p>
              </div>
            )}
          </div>

          <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-xs text-blue-900">
              <strong>Why holdback?</strong> This protects both you and HITRO by ensuring quality standards are met. 
              It's released automatically or when the client confirms satisfaction.
            </p>
          </div>
        </Card>
      )}

      {/* How to Increase Your Rate */}
      {earnings.suggestions && earnings.suggestions.length > 0 && (
        <Card className="p-6 bg-blue-50 border-blue-200">
          <h3 className="text-sm font-medium text-blue-900 mb-4 flex items-center gap-2">
            <Lightbulb className="w-4 h-4" />
            How to Increase Your Rate
          </h3>
          
          <div className="space-y-3">
            {earnings.suggestions.map((suggestion, index) => (
              <div key={index} className="p-4 bg-white rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-blue-600" />
                    <p className="text-sm font-medium text-blue-900">
                      {suggestion.type.replace(/_/g, ' ')}
                    </p>
                  </div>
                  <Badge className="bg-green-100 text-green-800">
                    +{formatCurrency(suggestion.potentialIncrease)}
                  </Badge>
                </div>
                
                <div className="space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Current:</span>
                    <span className="text-gray-900 font-medium">
                      {suggestion.currentValue}
                      {suggestion.type === 'IMPROVE_RELIABILITY' && '%'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Target:</span>
                    <span className="text-blue-900 font-medium">
                      {suggestion.targetValue}
                      {suggestion.type === 'IMPROVE_RELIABILITY' && '%'}
                    </span>
                  </div>
                  
                  {/* Progress bar */}
                  <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden mt-2">
                    <div
                      className="h-full bg-blue-500 rounded-full transition-all"
                      style={{
                        width: `${(suggestion.currentValue / suggestion.targetValue) * 100}%`
                      }}
                    />
                  </div>
                  
                  <p className="text-gray-700 mt-2">{suggestion.description}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 p-3 bg-white rounded-lg border border-blue-200">
            <p className="text-xs text-blue-900">
              💡 <strong>Your rate grows with your performance.</strong> Focus on reliability, quality, and consistent delivery to earn more per project.
            </p>
          </div>
        </Card>
      )}

      {/* Payment Status */}
      <Card className="p-6">
        <h3 className="text-sm font-medium text-gray-900 mb-4">Payment Status</h3>
        
        <div className="space-y-3">
          <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
            <span className="text-sm text-gray-700">Total Earnings</span>
            <span className="text-sm font-medium text-gray-900">
              {formatCurrency(earnings.totalEarnings)}
            </span>
          </div>
          
          {earnings.holdback && (
            <div className="flex items-center justify-between p-3 bg-orange-50 rounded-lg">
              <span className="text-sm text-orange-700">Holdback</span>
              <span className="text-sm font-medium text-orange-900">
                -{formatCurrency(earnings.holdback.holdbackAmount)}
              </span>
            </div>
          )}
          
          <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
            <span className="text-sm text-green-700">Available Now</span>
            <span className="text-lg font-medium text-green-900">
              {formatCurrency(earnings.amountAvailable)}
            </span>
          </div>
          
          {earnings.amountPaid > 0 && (
            <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
              <span className="text-sm text-blue-700">Already Paid</span>
              <span className="text-sm font-medium text-blue-900">
                {formatCurrency(earnings.amountPaid)}
              </span>
            </div>
          )}
          
          {earnings.amountPending > 0 && (
            <div className="flex items-center justify-between p-3 bg-yellow-50 rounded-lg">
              <span className="text-sm text-yellow-700">Pending Payment</span>
              <span className="text-sm font-medium text-yellow-900">
                {formatCurrency(earnings.amountPending)}
              </span>
            </div>
          )}
        </div>
      </Card>

      {/* View Details */}
      {onViewDetails && (
        <Button
          onClick={onViewDetails}
          variant="outline"
          className="w-full"
        >
          View Full Payment History
        </Button>
      )}

      {/* Footer */}
      <p className="text-xs text-gray-500 text-center">
        Payment processed within 14 days of project completion (or holdback release).
        {earnings.periodStart && earnings.periodEnd && (
          <> Period: {new Date(earnings.periodStart).toLocaleDateString()} - {new Date(earnings.periodEnd).toLocaleDateString()}</>
        )}
      </p>
    </div>
  );
}
