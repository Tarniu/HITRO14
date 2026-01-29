import { CheckCircle, AlertTriangle, XCircle, Shield, Info } from 'lucide-react';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';

interface ComplianceStatusCardProps {
  status: 'READY' | 'READY_WITH_RESTRICTIONS' | 'BLOCKED';
  message: string;
  pendingCount: number;
  onViewDetails?: () => void;
  onQuickFix?: () => void;
}

export function ComplianceStatusCard({
  status,
  message,
  pendingCount,
  onViewDetails,
  onQuickFix
}: ComplianceStatusCardProps) {
  const getStatusConfig = () => {
    switch (status) {
      case 'READY':
        return {
          icon: CheckCircle,
          iconBg: 'bg-green-100',
          iconColor: 'text-green-600',
          cardBg: 'bg-gradient-to-br from-green-50 to-emerald-50',
          borderColor: 'border-green-200',
          badge: { bg: 'bg-green-600', text: 'text-white', label: 'Ready to Publish' }
        };
      case 'READY_WITH_RESTRICTIONS':
        return {
          icon: AlertTriangle,
          iconBg: 'bg-orange-100',
          iconColor: 'text-orange-600',
          cardBg: 'bg-gradient-to-br from-orange-50 to-yellow-50',
          borderColor: 'border-orange-200',
          badge: { bg: 'bg-orange-600', text: 'text-white', label: 'Limited Publishing' }
        };
      default: // BLOCKED
        return {
          icon: XCircle,
          iconBg: 'bg-red-100',
          iconColor: 'text-red-600',
          cardBg: 'bg-gradient-to-br from-red-50 to-pink-50',
          borderColor: 'border-red-200',
          badge: { bg: 'bg-red-600', text: 'text-white', label: 'Publishing Blocked' }
        };
    }
  };

  const config = getStatusConfig();
  const Icon = config.icon;

  return (
    <Card className={`p-6 ${config.cardBg} border-2 ${config.borderColor}`}>
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-start gap-4 flex-1">
          <div className={`w-16 h-16 rounded-full ${config.iconBg} flex items-center justify-center flex-shrink-0`}>
            <Icon className={`w-8 h-8 ${config.iconColor}`} />
          </div>
          
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              <h3 className="text-xl font-medium text-gray-900">
                Publishing Compliance
              </h3>
              <Badge className={`${config.badge.bg} ${config.badge.text}`}>
                {config.badge.label}
              </Badge>
            </div>
            
            <p className="text-sm text-gray-700">
              {message}
            </p>
          </div>
        </div>
      </div>

      {/* Info box */}
      <div className={`mb-4 p-4 rounded-lg border ${
        status === 'READY' ? 'bg-green-50 border-green-200' :
        status === 'READY_WITH_RESTRICTIONS' ? 'bg-blue-50 border-blue-200' :
        'bg-red-50 border-red-200'
      }`}>
        <div className="flex items-start gap-2">
          <Info className={`w-4 h-4 mt-0.5 flex-shrink-0 ${
            status === 'READY' ? 'text-green-700' :
            status === 'READY_WITH_RESTRICTIONS' ? 'text-blue-700' :
            'text-red-700'
          }`} />
          <div className="flex-1">
            <p className={`text-sm font-medium ${
              status === 'READY' ? 'text-green-900' :
              status === 'READY_WITH_RESTRICTIONS' ? 'text-blue-900' :
              'text-red-900'
            }`}>
              {status === 'READY' && 'You're all set!'}
              {status === 'READY_WITH_RESTRICTIONS' && 'What this means:'}
              {status === 'BLOCKED' && 'What we need:'}
            </p>
            <p className={`text-xs mt-1 ${
              status === 'READY' ? 'text-green-800' :
              status === 'READY_WITH_RESTRICTIONS' ? 'text-blue-800' :
              'text-red-800'
            }`}>
              {status === 'READY' && 'All legal requirements met. Your content is protected and ready for publishing across all agreed channels.'}
              {status === 'READY_WITH_RESTRICTIONS' && 'You can publish on organic channels. For paid advertising, we need a few more items (see below).'}
              {status === 'BLOCKED' && `${pendingCount} item${pendingCount > 1 ? 's' : ''} ${pendingCount > 1 ? 'need' : 'needs'} attention before we can proceed. This protects your brand and ensures legal compliance.`}
            </p>
          </div>
        </div>
      </div>

      {/* Pending items count */}
      {pendingCount > 0 && (
        <div className="mb-4 flex items-center gap-3">
          <div className={`flex items-center gap-2 px-4 py-2 rounded-lg ${
            status === 'BLOCKED' ? 'bg-red-100' : 'bg-orange-100'
          }`}>
            <Shield className={`w-5 h-5 ${
              status === 'BLOCKED' ? 'text-red-700' : 'text-orange-700'
            }`} />
            <div>
              <p className={`text-sm font-medium ${
                status === 'BLOCKED' ? 'text-red-900' : 'text-orange-900'
              }`}>
                {pendingCount} Pending {pendingCount > 1 ? 'Items' : 'Item'}
              </p>
              <p className={`text-xs ${
                status === 'BLOCKED' ? 'text-red-800' : 'text-orange-800'
              }`}>
                Requires your attention
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="flex gap-3">
        {onViewDetails && (
          <Button
            onClick={onViewDetails}
            variant="outline"
            className="flex-1"
          >
            {status === 'READY' ? 'View Details' : 'See What\'s Needed'}
          </Button>
        )}
        
        {pendingCount > 0 && onQuickFix && status !== 'READY' && (
          <Button
            onClick={onQuickFix}
            className={`flex-1 ${
              status === 'BLOCKED' 
                ? 'bg-red-600 hover:bg-red-700' 
                : 'bg-orange-600 hover:bg-orange-700'
            } text-white`}
          >
            {status === 'BLOCKED' ? 'Fix Issues' : 'Complete Setup'}
          </Button>
        )}
      </div>

      {/* Why this matters tooltip */}
      <div className="mt-4 pt-4 border-t border-gray-200">
        <p className="text-xs text-gray-600">
          <strong>Why this matters:</strong> This compliance check protects your brand legally
          and ensures you can publish confidently across all channels.
        </p>
      </div>
    </Card>
  );
}
