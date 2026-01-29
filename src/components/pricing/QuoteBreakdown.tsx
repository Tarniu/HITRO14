import { HelpCircle, Check, Clock, Shield, Users } from 'lucide-react';
import { ClientPriceCalculation } from '../../types/pricing';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';

interface QuoteBreakdownProps {
  calculation: ClientPriceCalculation;
  showTalentNames?: boolean;
  showIndividualRates?: boolean;
  onApprove?: () => void;
  onDiscuss?: () => void;
}

export function QuoteBreakdown({
  calculation,
  showTalentNames = true,
  showIndividualRates = false,
  onApprove,
  onDiscuss
}: QuoteBreakdownProps) {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('pl-PL', {
      style: 'currency',
      currency: calculation.currency
    }).format(amount);
  };

  // Group talents by role
  const talentsByRole = calculation.talentCosts.reduce((acc, talent) => {
    if (!acc[talent.role]) {
      acc[talent.role] = [];
    }
    acc[talent.role].push(talent);
    return acc;
  }, {} as Record<string, typeof calculation.talentCosts>);

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card className="p-6 bg-gradient-to-br from-blue-50 to-purple-50 border-blue-200">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-2xl text-gray-900 mb-1">Project Quote</h2>
            <p className="text-sm text-gray-600">{calculation.orderName}</p>
          </div>
          <div className="text-right">
            <p className="text-3xl font-medium text-gray-900">
              {formatCurrency(calculation.clientPrice)}
            </p>
            <p className="text-xs text-gray-600 mt-1">
              Total Investment
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Badge className="bg-blue-100 text-blue-800">
            {calculation.marginTier === 'PREMIUM' ? 'Premium Service' : 'Standard Service'}
          </Badge>
          {calculation.lockedAt && (
            <Badge className="bg-green-100 text-green-800">
              <Check className="w-3 h-3 mr-1" />
              Quote Locked
            </Badge>
          )}
        </div>
      </Card>

      {/* What's Included */}
      <Card className="p-6">
        <h3 className="text-sm font-medium text-gray-900 mb-4">What's Included</h3>
        
        <div className="space-y-4">
          {/* Production team */}
          {Object.entries(talentsByRole).map(([role, talents]) => (
            <div key={role} className="p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-gray-600" />
                  <h4 className="text-sm font-medium text-gray-900">{role}</h4>
                  <Badge className="bg-gray-200 text-gray-700 text-xs">
                    {talents.length} {talents.length === 1 ? 'talent' : 'talents'}
                  </Badge>
                </div>
                {!showIndividualRates && (
                  <p className="text-sm font-medium text-gray-900">
                    {formatCurrency(talents.reduce((sum, t) => sum + t.totalPay, 0))}
                  </p>
                )}
              </div>

              {showTalentNames && (
                <div className="mt-2 space-y-1">
                  {talents.map((talent) => (
                    <div key={talent.talentId} className="flex items-center justify-between text-xs">
                      <span className="text-gray-700">{talent.talentName}</span>
                      {showIndividualRates && (
                        <span className="text-gray-600">
                          {talent.estimatedHours || talent.timeboxHours}h × {formatCurrency(talent.talentPayRate)}/h
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}

          {/* Project Management */}
          <div className="p-4 bg-purple-50 border border-purple-200 rounded-lg">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Shield className="w-4 h-4 text-purple-600" />
                <div>
                  <h4 className="text-sm font-medium text-purple-900">
                    Project Management & Coordination
                  </h4>
                  <p className="text-xs text-purple-800 mt-1">
                    Full oversight, quality control, and timeline management
                  </p>
                </div>
              </div>
              <p className="text-sm font-medium text-purple-900">
                {formatCurrency(calculation.pmOverhead)}
              </p>
            </div>
          </div>

          {/* Risk buffer (if applicable) */}
          {calculation.riskBufferAmount > 0 && (
            <div className="p-4 bg-orange-50 border border-orange-200 rounded-lg">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-orange-600" />
                  <div>
                    <h4 className="text-sm font-medium text-orange-900">
                      Contingency Buffer
                    </h4>
                    <p className="text-xs text-orange-800 mt-1">
                      {calculation.riskBufferReasons.map(r => r.reason.replace(/_/g, ' ')).join(', ')}
                    </p>
                  </div>
                </div>
                <p className="text-sm font-medium text-orange-900">
                  {formatCurrency(calculation.riskBufferAmount)}
                </p>
              </div>
            </div>
          )}
        </div>
      </Card>

      {/* Cost Breakdown */}
      <Card className="p-6">
        <h3 className="text-sm font-medium text-gray-900 mb-4">Investment Breakdown</h3>
        
        <div className="space-y-3">
          {calculation.breakdown.map((item, index) => (
            <div
              key={index}
              className={`flex items-center justify-between py-2 ${
                index === calculation.breakdown.length - 1
                  ? 'border-t-2 border-gray-300 pt-3'
                  : 'border-b border-gray-200'
              }`}
            >
              <div className="flex items-center gap-2">
                <span className={`text-sm ${
                  index === calculation.breakdown.length - 1
                    ? 'font-medium text-gray-900'
                    : 'text-gray-700'
                }`}>
                  {item.label}
                </span>
                {item.percentage && item.percentage > 0 && (
                  <Badge className="bg-gray-100 text-gray-600 text-xs">
                    +{(item.percentage * 100).toFixed(0)}%
                  </Badge>
                )}
              </div>
              <p className={`text-sm ${
                index === calculation.breakdown.length - 1
                  ? 'text-lg font-medium text-gray-900'
                  : 'text-gray-700'
              }`}>
                {formatCurrency(item.amount)}
              </p>
            </div>
          ))}
        </div>
      </Card>

      {/* Why This Price? */}
      <Card className="p-6 bg-blue-50 border-blue-200">
        <h3 className="text-sm font-medium text-blue-900 mb-3 flex items-center gap-2">
          <HelpCircle className="w-4 h-4" />
          Why This Investment?
        </h3>
        <ul className="space-y-2 text-xs text-blue-800">
          <li className="flex items-start gap-2">
            <Check className="w-4 h-4 mt-0.5 flex-shrink-0 text-blue-600" />
            <span>Carefully selected specialists matched to your project's specific needs</span>
          </li>
          <li className="flex items-start gap-2">
            <Check className="w-4 h-4 mt-0.5 flex-shrink-0 text-blue-600" />
            <span>Full project management ensuring on-time, on-budget delivery</span>
          </li>
          <li className="flex items-start gap-2">
            <Check className="w-4 h-4 mt-0.5 flex-shrink-0 text-blue-600" />
            <span>Quality assurance at every stage with professional oversight</span>
          </li>
          {calculation.marginTier === 'PREMIUM' && (
            <>
              <li className="flex items-start gap-2">
                <Check className="w-4 h-4 mt-0.5 flex-shrink-0 text-blue-600" />
                <span>Premium concierge service with &lt;2h response time</span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="w-4 h-4 mt-0.5 flex-shrink-0 text-blue-600" />
                <span>Dedicated support and priority scheduling</span>
              </li>
            </>
          )}
          {calculation.riskBufferAmount > 0 && (
            <li className="flex items-start gap-2">
              <Check className="w-4 h-4 mt-0.5 flex-shrink-0 text-blue-600" />
              <span>Contingency buffer protects against scope changes and ensures flexibility</span>
            </li>
          )}
        </ul>
      </Card>

      {/* Actions */}
      {(onApprove || onDiscuss) && (
        <div className="flex gap-3">
          {onDiscuss && (
            <Button
              onClick={onDiscuss}
              variant="outline"
              className="flex-1"
            >
              Discuss with PM
            </Button>
          )}
          {onApprove && (
            <Button
              onClick={onApprove}
              className="flex-1 bg-green-600 hover:bg-green-700 text-white"
            >
              <Check className="w-4 h-4 mr-2" />
              Approve Quote
            </Button>
          )}
        </div>
      )}

      {/* Footer note */}
      <p className="text-xs text-gray-500 text-center">
        Quote valid for 14 days. Pricing reflects current availability and scope.
        {calculation.lockedAt && ` Locked on ${new Date(calculation.lockedAt).toLocaleDateString()}.`}
      </p>
    </div>
  );
}
