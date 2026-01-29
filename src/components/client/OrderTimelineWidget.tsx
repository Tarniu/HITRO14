import React from 'react';
import { Order, OrderTask } from '../../App';
import { Calendar, AlertCircle, CheckCircle2, TrendingUp } from 'lucide-react';
import { useOrderForecast } from '../../hooks/useOrderForecast';

type OrderTimelineWidgetProps = {
  order: Order;
  tasks: OrderTask[];
  onViewDetails?: () => void;
};

export function OrderTimelineWidget({ order, tasks, onViewDetails }: OrderTimelineWidgetProps) {
  const {
    forecastSummary,
    overallProgress,
    healthStatus,
    needsClientAction,
    daysUntilDelivery,
    riskBufferDays,
  } = useOrderForecast(order, tasks);

  if (!forecastSummary) {
    return (
      <div className="bg-white border border-gray-200 rounded-lg p-4">
        <div className="text-sm text-gray-600">Loading timeline...</div>
      </div>
    );
  }

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold">Delivery Timeline</h3>
        <div className={`px-2 py-1 rounded text-xs font-semibold ${
          healthStatus === 'ON_TRACK' ? 'bg-green-100 text-green-800' :
          healthStatus === 'AT_RISK' ? 'bg-yellow-100 text-yellow-800' :
          healthStatus === 'BLOCKED' ? 'bg-red-100 text-red-800' :
          healthStatus === 'DELAYED' ? 'bg-orange-100 text-orange-800' :
          'bg-gray-100 text-gray-800'
        }`}>
          {healthStatus === 'ON_TRACK' ? '✓ On Track' :
           healthStatus === 'AT_RISK' ? '⚠️ At Risk' :
           healthStatus === 'BLOCKED' ? '🔴 Blocked' :
           healthStatus === 'DELAYED' ? '⏰ Delayed' :
           'In Progress'}
        </div>
      </div>

      {/* Client Action Alert */}
      {needsClientAction && (
        <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
          <div className="flex items-start gap-2">
            <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <div className="font-medium text-blue-900 text-sm">Your Input Needed</div>
              <div className="text-xs text-blue-700 mt-1">
                Some tasks are waiting for your review or feedback.
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Progress Bar */}
      <div className="mb-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-gray-600">Overall Progress</span>
          <span className="font-semibold">{overallProgress}%</span>
        </div>
        <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
          <div
            className={`h-full transition-all duration-300 ${
              healthStatus === 'ON_TRACK' ? 'bg-green-500' :
              healthStatus === 'AT_RISK' ? 'bg-yellow-500' :
              healthStatus === 'BLOCKED' ? 'bg-red-500' :
              healthStatus === 'DELAYED' ? 'bg-orange-500' :
              'bg-blue-500'
            }`}
            style={{ width: `${overallProgress}%` }}
          />
        </div>
      </div>

      {/* Expected Delivery */}
      <div className="mb-4">
        <div className="flex items-center gap-2 mb-2">
          <Calendar className="w-4 h-4 text-blue-600" />
          <span className="text-sm text-gray-600">Expected Delivery</span>
        </div>
        <div className="text-xl font-bold">
          {new Date(forecastSummary.expectedDelivery).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
          })}
        </div>
        {daysUntilDelivery !== null && (
          <div className="text-sm text-gray-600 mt-1">
            {daysUntilDelivery > 0 ? (
              <>In {daysUntilDelivery} day{daysUntilDelivery !== 1 ? 's' : ''}</>
            ) : daysUntilDelivery === 0 ? (
              <>Today</>
            ) : (
              <>{Math.abs(daysUntilDelivery)} day{Math.abs(daysUntilDelivery) !== 1 ? 's' : ''} overdue</>
            )}
          </div>
        )}
      </div>

      {/* Risk Buffer */}
      {riskBufferDays > 0 && (
        <div className="mb-4 p-3 bg-gray-50 border border-gray-200 rounded">
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-600">With risk buffer (P80)</span>
            <span className="font-medium">
              {new Date(forecastSummary.p80Delivery).toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
              })}
            </span>
          </div>
          <div className="text-xs text-gray-500 mt-1">
            +{riskBufferDays} day{riskBufferDays !== 1 ? 's' : ''} safety buffer
          </div>
        </div>
      )}

      {/* Confidence Level */}
      <div className="mb-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-gray-600">Confidence</span>
          <span className="font-semibold">{forecastSummary.confidenceLevel.toFixed(0)}%</span>
        </div>
        <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
          <div
            className={`h-full transition-all ${
              forecastSummary.confidenceLevel >= 80 ? 'bg-green-500' :
              forecastSummary.confidenceLevel >= 60 ? 'bg-yellow-500' :
              'bg-red-500'
            }`}
            style={{ width: `${forecastSummary.confidenceLevel}%` }}
          />
        </div>
      </div>

      {/* Risk Indicators */}
      {(forecastSummary.blockedTaskCount > 0 || 
        forecastSummary.atRiskTaskCount > 0 || 
        forecastSummary.delayedTaskCount > 0) && (
        <div className="mb-4 space-y-2">
          {forecastSummary.blockedTaskCount > 0 && (
            <div className="flex items-center gap-2 text-sm text-red-600">
              <div className="w-2 h-2 bg-red-500 rounded-full" />
              <span>{forecastSummary.blockedTaskCount} task{forecastSummary.blockedTaskCount !== 1 ? 's' : ''} blocked</span>
            </div>
          )}
          {forecastSummary.atRiskTaskCount > 0 && (
            <div className="flex items-center gap-2 text-sm text-yellow-600">
              <div className="w-2 h-2 bg-yellow-500 rounded-full" />
              <span>{forecastSummary.atRiskTaskCount} task{forecastSummary.atRiskTaskCount !== 1 ? 's' : ''} at risk</span>
            </div>
          )}
          {forecastSummary.delayedTaskCount > 0 && (
            <div className="flex items-center gap-2 text-sm text-orange-600">
              <div className="w-2 h-2 bg-orange-500 rounded-full" />
              <span>{forecastSummary.delayedTaskCount} task{forecastSummary.delayedTaskCount !== 1 ? 's' : ''} delayed</span>
            </div>
          )}
        </div>
      )}

      {/* View Details Button */}
      {onViewDetails && (
        <button
          onClick={onViewDetails}
          className="w-full px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 text-sm font-medium"
        >
          View Full Timeline
        </button>
      )}
    </div>
  );
}
