/**
 * PROJECT SNAPSHOT CARD - Metric card dla Project Snapshot
 * 
 * Pokazuje: title + value + small hint
 */

import { Calendar, CreditCard, Package, CheckSquare, Target } from 'lucide-react';

type SnapshotMetric = {
  id: string;
  type: 'delivery' | 'payment' | 'stage' | 'tasks' | 'milestone';
  title: string;
  value: string;
  hint?: string;
  status?: 'success' | 'warning' | 'danger' | 'neutral';
};

type ProjectSnapshotCardProps = {
  metric: SnapshotMetric;
};

export function ProjectSnapshotCard({ metric }: ProjectSnapshotCardProps) {
  const getIcon = () => {
    switch (metric.type) {
      case 'delivery':
        return <Calendar className="w-5 h-5" />;
      case 'payment':
        return <CreditCard className="w-5 h-5" />;
      case 'stage':
        return <Package className="w-5 h-5" />;
      case 'tasks':
        return <CheckSquare className="w-5 h-5" />;
      case 'milestone':
        return <Target className="w-5 h-5" />;
      default:
        return <CheckSquare className="w-5 h-5" />;
    }
  };

  const getStatusColors = () => {
    switch (metric.status) {
      case 'success':
        return {
          bg: 'bg-green-50',
          border: 'border-green-200',
          iconBg: 'bg-green-100',
          iconColor: 'text-green-600',
          valueColor: 'text-green-900',
        };
      case 'warning':
        return {
          bg: 'bg-yellow-50',
          border: 'border-yellow-200',
          iconBg: 'bg-yellow-100',
          iconColor: 'text-yellow-600',
          valueColor: 'text-yellow-900',
        };
      case 'danger':
        return {
          bg: 'bg-red-50',
          border: 'border-red-200',
          iconBg: 'bg-red-100',
          iconColor: 'text-red-600',
          valueColor: 'text-red-900',
        };
      default:
        return {
          bg: 'bg-gray-50',
          border: 'border-gray-200',
          iconBg: 'bg-gray-100',
          iconColor: 'text-gray-600',
          valueColor: 'text-gray-900',
        };
    }
  };

  const colors = getStatusColors();

  return (
    <div className={`${colors.bg} border ${colors.border} rounded-lg p-4 transition-all hover:shadow-md`}>
      <div className="flex items-start gap-3">
        <div className={`flex-shrink-0 w-10 h-10 ${colors.iconBg} rounded-full flex items-center justify-center ${colors.iconColor}`}>
          {getIcon()}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-xs text-gray-600 mb-1">{metric.title}</p>
          <p className={`text-lg font-bold ${colors.valueColor} mb-1 truncate`}>
            {metric.value}
          </p>
          {metric.hint && (
            <p className="text-xs text-gray-500 line-clamp-2">{metric.hint}</p>
          )}
        </div>
      </div>
    </div>
  );
}
