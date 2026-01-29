import React from 'react';
import { ForecastSummary } from '../../App';
import { Calendar, AlertTriangle, TrendingDown, Info } from 'lucide-react';

type ForecastSummaryCardProps = {
  forecast: ForecastSummary;
  showDetails?: boolean;
};

export function ForecastSummaryCard({ forecast, showDetails = true }: ForecastSummaryCardProps) {
  const daysDiff = Math.ceil(
    (new Date(forecast.p80Delivery).getTime() - new Date(forecast.expectedDelivery).getTime()) 
    / (1000 * 60 * 60 * 24)
  );
  
  return (
    <div className="bg-white border border-gray-200 rounded-lg p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold">Delivery Forecast</h3>
        <div className={`px-2 py-1 rounded text-xs font-semibold ${
          forecast.confidenceLevel >= 80 ? 'bg-green-100 text-green-800' :
          forecast.confidenceLevel >= 60 ? 'bg-yellow-100 text-yellow-800' :
          'bg-red-100 text-red-800'
        }`}>
          {forecast.confidenceLevel.toFixed(0)}% confidence
        </div>
      </div>
      
      {/* Expected delivery */}
      <div className="mb-4">
        <div className="flex items-center gap-2 mb-2">
          <Calendar className="w-4 h-4 text-blue-600" />
          <span className="text-sm text-gray-600">Expected Delivery</span>
        </div>
        <div className="text-2xl font-bold">
          {new Date(forecast.expectedDelivery).toLocaleDateString('en-US', {
            weekday: 'short',
            month: 'short',
            day: 'numeric',
            year: 'numeric',
          })}
        </div>
      </div>
      
      {/* Risk buffer */}
      <div className="p-3 bg-gray-50 border border-gray-200 rounded-lg mb-4">
        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-600">With risk buffer (P80)</span>
          <span className="font-semibold">
            {new Date(forecast.p80Delivery).toLocaleDateString('en-US', {
              month: 'short',
              day: 'numeric',
            })}
          </span>
        </div>
        {daysDiff > 0 && (
          <div className="flex items-center gap-1 mt-1 text-xs text-gray-500">
            <Info className="w-3 h-3" />
            <span>+{daysDiff} day{daysDiff !== 1 ? 's' : ''} safety buffer</span>
          </div>
        )}
      </div>
      
      {/* Risk indicators */}
      {showDetails && (forecast.atRiskTaskCount > 0 || forecast.blockedTaskCount > 0 || forecast.delayedTaskCount > 0) && (
        <div className="space-y-2">
          <div className="text-sm font-medium text-gray-700 mb-2">Active Risks</div>
          {forecast.blockedTaskCount > 0 && (
            <div className="flex items-center gap-2 text-sm text-red-600">
              <AlertTriangle className="w-4 h-4" />
              <span>{forecast.blockedTaskCount} task{forecast.blockedTaskCount !== 1 ? 's' : ''} blocked</span>
            </div>
          )}
          {forecast.atRiskTaskCount > 0 && (
            <div className="flex items-center gap-2 text-sm text-yellow-600">
              <AlertTriangle className="w-4 h-4" />
              <span>{forecast.atRiskTaskCount} task{forecast.atRiskTaskCount !== 1 ? 's' : ''} at risk</span>
            </div>
          )}
          {forecast.delayedTaskCount > 0 && (
            <div className="flex items-center gap-2 text-sm text-orange-600">
              <TrendingDown className="w-4 h-4" />
              <span>{forecast.delayedTaskCount} task{forecast.delayedTaskCount !== 1 ? 's' : ''} delayed</span>
            </div>
          )}
        </div>
      )}
      
      {/* Risk drivers */}
      {showDetails && forecast.riskDrivers.length > 0 && (
        <div className="mt-4 pt-4 border-t border-gray-200">
          <div className="text-sm font-medium text-gray-700 mb-2">Main Risk Drivers</div>
          <div className="space-y-2">
            {forecast.riskDrivers.slice(0, 3).map((driver) => (
              <div
                key={driver.id}
                className="flex items-start gap-2 text-sm"
              >
                <div className={`w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0 ${
                  driver.impact === 'CRITICAL' ? 'bg-red-500' :
                  driver.impact === 'HIGH' ? 'bg-orange-500' :
                  driver.impact === 'MEDIUM' ? 'bg-yellow-500' :
                  'bg-gray-400'
                }`} />
                <span className="text-gray-700">{driver.description}</span>
              </div>
            ))}
            {forecast.riskDrivers.length > 3 && (
              <div className="text-xs text-gray-500 ml-3.5">
                +{forecast.riskDrivers.length - 3} more
              </div>
            )}
          </div>
        </div>
      )}
      
      {/* Last updated */}
      <div className="mt-4 pt-4 border-t border-gray-200 text-xs text-gray-500">
        Last updated: {new Date(forecast.lastUpdatedAt).toLocaleString()}
      </div>
    </div>
  );
}
