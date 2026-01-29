import React from 'react';
import { Order, OrderTask } from '../../App';
import { AlertCircle, AlertTriangle, Clock, TrendingDown } from 'lucide-react';
import { detectTaskRiskStatus } from '../../services/riskManagementService';

type AdminRiskOverviewProps = {
  allOrders: Order[];
  allTasks: OrderTask[];
  onViewRiskDashboard?: () => void;
};

export function AdminRiskOverview({ allOrders, allTasks, onViewRiskDashboard }: AdminRiskOverviewProps) {
  // Calculate risk metrics
  const metrics = React.useMemo(() => {
    const stats = {
      totalOrders: allOrders.length,
      totalTasks: allTasks.length,
      blockedTasks: 0,
      atRiskTasks: 0,
      delayedTasks: 0,
      ordersWithRisk: 0,
    };

    const ordersWithRiskSet = new Set<string>();

    allTasks.forEach(task => {
      if (task.status === 'DONE') return;

      const riskStatus = detectTaskRiskStatus(task);

      if (riskStatus === 'BLOCKED') {
        stats.blockedTasks++;
        ordersWithRiskSet.add(task.orderId);
      } else if (riskStatus === 'AT_RISK') {
        stats.atRiskTasks++;
        ordersWithRiskSet.add(task.orderId);
      } else if (riskStatus === 'DELAYED') {
        stats.delayedTasks++;
        ordersWithRiskSet.add(task.orderId);
      }
    });

    stats.ordersWithRisk = ordersWithRiskSet.size;

    return stats;
  }, [allOrders, allTasks]);

  const totalRiskTasks = metrics.blockedTasks + metrics.atRiskTasks + metrics.delayedTasks;

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold">Risk Overview</h3>
        {totalRiskTasks > 0 && (
          <div className="px-2 py-1 bg-red-100 text-red-800 rounded text-xs font-semibold">
            {totalRiskTasks} TASKS NEED ATTENTION
          </div>
        )}
      </div>

      {/* Summary Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {/* Blocked */}
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <AlertCircle className="w-5 h-5 text-red-600" />
            <span className="text-xs font-medium text-red-700">BLOCKED</span>
          </div>
          <div className="text-3xl font-bold text-red-900">{metrics.blockedTasks}</div>
          <div className="text-xs text-red-600 mt-1">Cannot proceed</div>
        </div>

        {/* At Risk */}
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <AlertTriangle className="w-5 h-5 text-yellow-600" />
            <span className="text-xs font-medium text-yellow-700">AT RISK</span>
          </div>
          <div className="text-3xl font-bold text-yellow-900">{metrics.atRiskTasks}</div>
          <div className="text-xs text-yellow-600 mt-1">Behind schedule</div>
        </div>

        {/* Delayed */}
        <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <Clock className="w-5 h-5 text-orange-600" />
            <span className="text-xs font-medium text-orange-700">DELAYED</span>
          </div>
          <div className="text-3xl font-bold text-orange-900">{metrics.delayedTasks}</div>
          <div className="text-xs text-orange-600 mt-1">Past deadline</div>
        </div>

        {/* Orders with Risk */}
        <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <TrendingDown className="w-5 h-5 text-purple-600" />
            <span className="text-xs font-medium text-purple-700">ORDERS</span>
          </div>
          <div className="text-3xl font-bold text-purple-900">{metrics.ordersWithRisk}</div>
          <div className="text-xs text-purple-600 mt-1">With risk tasks</div>
        </div>
      </div>

      {/* Health Indicator */}
      <div className="mb-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-gray-600">Overall Health</span>
          <span className="font-semibold">
            {totalRiskTasks === 0 ? '100%' :
             totalRiskTasks < 5 ? '90%' :
             totalRiskTasks < 10 ? '75%' :
             '60%'}
          </span>
        </div>
        <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
          <div
            className={`h-full transition-all ${
              totalRiskTasks === 0 ? 'bg-green-500' :
              totalRiskTasks < 5 ? 'bg-yellow-500' :
              'bg-red-500'
            }`}
            style={{ 
              width: `${totalRiskTasks === 0 ? 100 :
                       totalRiskTasks < 5 ? 90 :
                       totalRiskTasks < 10 ? 75 : 60}%` 
            }}
          />
        </div>
      </div>

      {/* Message */}
      {totalRiskTasks === 0 ? (
        <div className="p-4 bg-green-50 border border-green-200 rounded-lg text-center">
          <div className="text-green-700 font-medium">✓ All tasks on track</div>
          <div className="text-sm text-green-600 mt-1">No immediate action required</div>
        </div>
      ) : (
        <div className="p-4 bg-orange-50 border border-orange-200 rounded-lg">
          <div className="text-orange-900 font-medium mb-2">⚠️ Action Required</div>
          <div className="text-sm text-orange-700">
            {totalRiskTasks} task{totalRiskTasks !== 1 ? 's' : ''} need{totalRiskTasks === 1 ? 's' : ''} immediate attention across {metrics.ordersWithRisk} project{metrics.ordersWithRisk !== 1 ? 's' : ''}.
          </div>
        </div>
      )}

      {/* View Risk Dashboard Button */}
      {onViewRiskDashboard && totalRiskTasks > 0 && (
        <button
          onClick={onViewRiskDashboard}
          className="w-full mt-4 px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600 font-medium"
        >
          View Risk Dashboard →
        </button>
      )}
    </div>
  );
}
