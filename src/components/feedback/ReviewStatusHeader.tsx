import { CheckCircle, Clock, AlertTriangle, Play, XCircle } from 'lucide-react';
import { ReviewStatus } from '../../types/feedback';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';

interface ReviewStatusHeaderProps {
  status: ReviewStatus;
  versionNumber: number;
  dueAt: string;
  hoursRemaining: number;
  percentElapsed: number;
  nextAction: {
    title: string;
    description: string;
    estimatedTime: string;
    ctaLabel: string;
    urgent: boolean;
  };
  onNextAction?: () => void;
}

export function ReviewStatusHeader({
  status,
  versionNumber,
  dueAt,
  hoursRemaining,
  percentElapsed,
  nextAction,
  onNextAction
}: ReviewStatusHeaderProps) {
  const getStatusConfig = () => {
    switch (status) {
      case 'APPROVED':
        return {
          icon: CheckCircle,
          iconBg: 'bg-green-100',
          iconColor: 'text-green-600',
          cardBg: 'bg-gradient-to-r from-green-50 to-emerald-50',
          borderColor: 'border-green-200',
          badge: { bg: 'bg-green-600', text: 'text-white', label: 'Approved' }
        };
      case 'AT_RISK':
        return {
          icon: AlertTriangle,
          iconBg: 'bg-orange-100',
          iconColor: 'text-orange-600',
          cardBg: 'bg-gradient-to-r from-orange-50 to-yellow-50',
          borderColor: 'border-orange-200',
          badge: { bg: 'bg-orange-600', text: 'text-white', label: 'At Risk' }
        };
      case 'CHANGES_REQUESTED':
        return {
          icon: XCircle,
          iconBg: 'bg-red-100',
          iconColor: 'text-red-600',
          cardBg: 'bg-gradient-to-r from-red-50 to-pink-50',
          borderColor: 'border-red-200',
          badge: { bg: 'bg-red-600', text: 'text-white', label: 'Changes Requested' }
        };
      case 'IN_REVIEW':
      default:
        return {
          icon: Play,
          iconBg: 'bg-blue-100',
          iconColor: 'text-blue-600',
          cardBg: 'bg-gradient-to-r from-blue-50 to-indigo-50',
          borderColor: 'border-blue-200',
          badge: { bg: 'bg-blue-600', text: 'text-white', label: 'In Review' }
        };
    }
  };

  const config = getStatusConfig();
  const Icon = config.icon;
  
  const isUrgent = hoursRemaining <= 12 || percentElapsed >= 70;
  const dueDate = new Date(dueAt);

  return (
    <Card className={`p-6 ${config.cardBg} border-2 ${config.borderColor}`}>
      <div className="flex items-start justify-between gap-6">
        {/* Left: Status */}
        <div className="flex items-start gap-4 flex-1">
          <div className={`w-14 h-14 rounded-full ${config.iconBg} flex items-center justify-center flex-shrink-0`}>
            <Icon className={`w-7 h-7 ${config.iconColor}`} />
          </div>
          
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              <h2 className="text-xl font-medium text-gray-900">
                Version {versionNumber} Review
              </h2>
              <Badge className={`${config.badge.bg} ${config.badge.text}`}>
                {config.badge.label}
              </Badge>
            </div>
            
            {status === 'IN_REVIEW' && (
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm text-gray-700">
                  <Clock className="w-4 h-4" />
                  <span className={isUrgent ? 'font-medium text-orange-700' : ''}>
                    {hoursRemaining > 24 
                      ? `${Math.round(hoursRemaining / 24)} days remaining`
                      : `${hoursRemaining}h remaining`
                    }
                  </span>
                  <span className="text-gray-500">•</span>
                  <span className="text-gray-600">
                    Due: {dueDate.toLocaleDateString('en-US', { 
                      month: 'short', 
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </span>
                </div>
                
                {/* Progress bar */}
                <div className="w-full max-w-md">
                  <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${
                        percentElapsed >= 90 ? 'bg-red-500' :
                        percentElapsed >= 70 ? 'bg-orange-500' :
                        'bg-blue-500'
                      }`}
                      style={{ width: `${Math.min(percentElapsed, 100)}%` }}
                    />
                  </div>
                </div>
                
                {percentElapsed >= 70 && status !== 'APPROVED' && (
                  <p className="text-xs text-orange-700 mt-2">
                    ⚠️ If we don't receive your decision by the deadline, we'll proceed with the current feedback to keep your project on track.
                  </p>
                )}
              </div>
            )}
            
            {status === 'APPROVED' && (
              <p className="text-sm text-green-800">
                ✓ Version approved — production continues
              </p>
            )}
            
            {status === 'CHANGES_REQUESTED' && (
              <p className="text-sm text-red-800">
                Changes requested — new version will be prepared
              </p>
            )}
          </div>
        </div>

        {/* Right: Next Action */}
        {status !== 'APPROVED' && status !== 'LOCKED' && (
          <div className="w-80 flex-shrink-0">
            <div className={`p-4 rounded-lg border-2 ${
              nextAction.urgent 
                ? 'bg-orange-50 border-orange-300' 
                : 'bg-blue-50 border-blue-300'
            }`}>
              <div className="mb-3">
                <p className={`text-xs font-medium mb-1 ${
                  nextAction.urgent ? 'text-orange-900' : 'text-blue-900'
                }`}>
                  {nextAction.urgent ? '🔥 Action Required' : '👉 Next Step'}
                </p>
                <h3 className={`text-sm font-medium mb-1 ${
                  nextAction.urgent ? 'text-orange-900' : 'text-gray-900'
                }`}>
                  {nextAction.title}
                </h3>
                <p className="text-xs text-gray-700">
                  {nextAction.description}
                </p>
              </div>
              
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs text-gray-600">
                  ⏱️ {nextAction.estimatedTime}
                </span>
              </div>
              
              {onNextAction && (
                <Button
                  onClick={onNextAction}
                  className={`w-full ${
                    nextAction.urgent 
                      ? 'bg-orange-600 hover:bg-orange-700' 
                      : 'bg-blue-600 hover:bg-blue-700'
                  } text-white`}
                >
                  {nextAction.ctaLabel}
                </Button>
              )}
            </div>
          </div>
        )}
      </div>
    </Card>
  );
}
