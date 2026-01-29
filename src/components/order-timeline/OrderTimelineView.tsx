import React from 'react';
import { Order, OrderTask, TimelinePhase, ForecastSummary } from '../../App';
import { AlertCircle, CheckCircle2, Clock, AlertTriangle } from 'lucide-react';
import { useTranslation } from '../../contexts/I18nContext';
import { calculateTimelinePhases, generateForecastSummary } from '../../services/riskManagementService';

type OrderTimelineViewProps = {
  order: Order;
  tasks: OrderTask[];
  forecastSummary?: ForecastSummary;
};

export function OrderTimelineView({ order, tasks, forecastSummary }: OrderTimelineViewProps) {
  const { t } = useTranslation();
  
  // Calculate timeline phases if not provided
  const phases = calculateTimelinePhases(tasks);
  
  // Generate forecast if not provided
  const forecast = forecastSummary || generateForecastSummary(tasks);
  
  // Determine overall status
  const hasBlocked = phases.some(p => p.status === 'BLOCKED');
  const hasAtRisk = phases.some(p => p.status === 'AT_RISK');
  const needsClientAction = tasks.some(t => 
    t.ownerType === 'CLIENT' && t.status !== 'DONE'
  );
  
  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold mb-2">Project Timeline</h2>
        <p className="text-gray-600">Track progress and delivery expectations</p>
      </div>
      
      {/* Forecast Summary */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <h3 className="font-semibold mb-4">Delivery Forecast</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <div className="text-sm text-blue-700 mb-1">Expected Delivery</div>
            <div className="text-2xl font-bold text-blue-900">
              {new Date(forecast.expectedDelivery).toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
              })}
            </div>
          </div>
          
          <div className="p-4 bg-gray-50 border border-gray-200 rounded-lg">
            <div className="text-sm text-gray-600 mb-1">With Risk Buffer (P80)</div>
            <div className="text-2xl font-bold text-gray-900">
              {new Date(forecast.p80Delivery).toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
              })}
            </div>
          </div>
        </div>
        
        {/* Confidence indicator */}
        <div className="mt-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-600">Confidence Level</span>
            <span className="font-semibold">{forecast.confidenceLevel.toFixed(0)}%</span>
          </div>
          <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
            <div
              className={`h-full transition-all ${
                forecast.confidenceLevel >= 80 ? 'bg-green-500' :
                forecast.confidenceLevel >= 60 ? 'bg-yellow-500' :
                'bg-red-500'
              }`}
              style={{ width: `${forecast.confidenceLevel}%` }}
            />
          </div>
        </div>
        
        {/* Risk indicators */}
        {(forecast.atRiskTaskCount > 0 || forecast.blockedTaskCount > 0 || forecast.delayedTaskCount > 0) && (
          <div className="mt-4 pt-4 border-t border-gray-200">
            <div className="flex items-center gap-4 text-sm">
              {forecast.blockedTaskCount > 0 && (
                <div className="flex items-center gap-1 text-red-600">
                  <AlertCircle className="w-4 h-4" />
                  <span>{forecast.blockedTaskCount} blocked</span>
                </div>
              )}
              {forecast.atRiskTaskCount > 0 && (
                <div className="flex items-center gap-1 text-yellow-600">
                  <AlertTriangle className="w-4 h-4" />
                  <span>{forecast.atRiskTaskCount} at risk</span>
                </div>
              )}
              {forecast.delayedTaskCount > 0 && (
                <div className="flex items-center gap-1 text-red-600">
                  <Clock className="w-4 h-4" />
                  <span>{forecast.delayedTaskCount} delayed</span>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
      
      {/* Status Alert - Client Action Required */}
      {needsClientAction && (
        <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded">
          <div className="flex items-start">
            <AlertCircle className="w-5 h-5 text-blue-500 mt-0.5 mr-3 flex-shrink-0" />
            <div className="flex-1">
              <h4 className="font-semibold text-blue-900 mb-1">Your Input Needed</h4>
              <p className="text-sm text-blue-800 mb-3">
                Some tasks require your review or feedback to continue.
              </p>
              <button className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 text-sm font-medium">
                Review Pending Items
              </button>
            </div>
          </div>
        </div>
      )}
      
      {/* Status Alert - Blocked */}
      {hasBlocked && (
        <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded">
          <div className="flex items-start">
            <AlertCircle className="w-5 h-5 text-red-500 mt-0.5 mr-3 flex-shrink-0" />
            <div className="flex-1">
              <h4 className="font-semibold text-red-900 mb-1">Project Blocked</h4>
              <p className="text-sm text-red-800 mb-3">
                Some tasks cannot proceed due to dependencies or missing inputs.
              </p>
              {forecast.riskDrivers
                .filter(d => d.type === 'CLIENT_DELAY' || d.type === 'ASSET_MISSING')
                .slice(0, 2)
                .map((driver, idx) => (
                  <p key={idx} className="text-sm text-red-700 mb-1">
                    • {driver.description}
                  </p>
                ))}
            </div>
          </div>
        </div>
      )}
      
      {/* Status Alert - At Risk */}
      {hasAtRisk && !hasBlocked && (
        <div className="bg-yellow-50 border-l-4 border-yellow-500 p-4 rounded">
          <div className="flex items-start">
            <AlertTriangle className="w-5 h-5 text-yellow-600 mt-0.5 mr-3 flex-shrink-0" />
            <div className="flex-1">
              <h4 className="font-semibold text-yellow-900 mb-1">Timeline At Risk</h4>
              <p className="text-sm text-yellow-800">
                Some tasks are running behind schedule. We're actively working to get back on track.
              </p>
            </div>
          </div>
        </div>
      )}
      
      {/* Timeline Phases */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <h3 className="font-semibold mb-4">Production Phases</h3>
        
        <div className="space-y-4">
          {phases.map((phase, idx) => (
            <PhaseCard key={phase.name} phase={phase} isFirst={idx === 0} />
          ))}
        </div>
      </div>
      
      {/* Risk Drivers (if any) */}
      {forecast.riskDrivers.length > 0 && (
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <h3 className="font-semibold mb-4">What's Affecting the Timeline</h3>
          
          <div className="space-y-3">
            {forecast.riskDrivers.map((driver) => (
              <div
                key={driver.id}
                className={`p-3 border rounded-lg ${
                  driver.impact === 'CRITICAL' ? 'bg-red-50 border-red-200' :
                  driver.impact === 'HIGH' ? 'bg-orange-50 border-orange-200' :
                  driver.impact === 'MEDIUM' ? 'bg-yellow-50 border-yellow-200' :
                  'bg-gray-50 border-gray-200'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className={`text-xs font-semibold px-2 py-0.5 rounded ${
                        driver.type === 'CLIENT_DELAY' ? 'bg-blue-100 text-blue-800' :
                        driver.type === 'ASSET_MISSING' ? 'bg-purple-100 text-purple-800' :
                        driver.type === 'TALENT_UNCERTAINTY' ? 'bg-yellow-100 text-yellow-800' :
                        driver.type === 'TECHNICAL_CHALLENGE' ? 'bg-red-100 text-red-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {driver.type.replace(/_/g, ' ')}
                      </span>
                      <span className={`text-xs font-semibold ${
                        driver.impact === 'CRITICAL' ? 'text-red-700' :
                        driver.impact === 'HIGH' ? 'text-orange-700' :
                        driver.impact === 'MEDIUM' ? 'text-yellow-700' :
                        'text-gray-700'
                      }`}>
                        {driver.impact} IMPACT
                      </span>
                    </div>
                    <p className="text-sm mt-2">{driver.description}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// Phase Card Component
function PhaseCard({ phase, isFirst }: { phase: TimelinePhase; isFirst: boolean }) {
  const getStatusColor = (status: TimelinePhase['status']) => {
    switch (status) {
      case 'COMPLETED':
        return 'bg-green-500';
      case 'IN_PROGRESS':
        return 'bg-blue-500';
      case 'AT_RISK':
        return 'bg-yellow-500';
      case 'BLOCKED':
        return 'bg-red-500';
      default:
        return 'bg-gray-300';
    }
  };
  
  const getStatusIcon = (status: TimelinePhase['status']) => {
    switch (status) {
      case 'COMPLETED':
        return <CheckCircle2 className="w-5 h-5 text-green-600" />;
      case 'IN_PROGRESS':
        return <Clock className="w-5 h-5 text-blue-600" />;
      case 'AT_RISK':
        return <AlertTriangle className="w-5 h-5 text-yellow-600" />;
      case 'BLOCKED':
        return <AlertCircle className="w-5 h-5 text-red-600" />;
      default:
        return <div className="w-5 h-5 rounded-full border-2 border-gray-300" />;
    }
  };
  
  const getStatusLabel = (status: TimelinePhase['status']) => {
    switch (status) {
      case 'COMPLETED':
        return 'Completed';
      case 'IN_PROGRESS':
        return 'In Progress';
      case 'AT_RISK':
        return 'At Risk';
      case 'BLOCKED':
        return 'Blocked';
      default:
        return 'Not Started';
    }
  };
  
  return (
    <div className="flex items-start gap-4">
      {/* Timeline indicator */}
      <div className="flex flex-col items-center">
        <div className="flex-shrink-0">
          {getStatusIcon(phase.status)}
        </div>
        {!isFirst && (
          <div className={`w-0.5 h-12 mt-2 ${
            phase.status === 'COMPLETED' ? 'bg-green-300' : 'bg-gray-200'
          }`} />
        )}
      </div>
      
      {/* Phase content */}
      <div className="flex-1 pb-4">
        <div className="flex items-center justify-between mb-2">
          <div>
            <h4 className="font-semibold">{phase.name}</h4>
            <span className="text-sm text-gray-600">{getStatusLabel(phase.status)}</span>
          </div>
          <div className="text-right">
            <div className="font-semibold">{phase.progress}%</div>
            {phase.startDate && phase.endDate && (
              <div className="text-xs text-gray-600">
                {new Date(phase.startDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                {' - '}
                {new Date(phase.endDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
              </div>
            )}
          </div>
        </div>
        
        {/* Progress bar */}
        <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
          <div
            className={`h-full transition-all ${getStatusColor(phase.status)}`}
            style={{ width: `${phase.progress}%` }}
          />
        </div>
      </div>
    </div>
  );
}
