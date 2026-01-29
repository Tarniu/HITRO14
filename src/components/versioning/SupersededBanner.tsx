import { AlertTriangle, ArrowRight } from 'lucide-react';
import { SupersededVersionAlert } from '../../types/versioning';
import { Button } from '../ui/button';

interface SupersededBannerProps {
  alert: SupersededVersionAlert;
  onOpenLatest: () => void;
}

export function SupersededBanner({
  alert,
  onOpenLatest
}: SupersededBannerProps) {
  return (
    <div className="mb-4 p-4 bg-yellow-50 border-2 border-yellow-300 rounded-lg">
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-full bg-yellow-100 flex items-center justify-center flex-shrink-0">
          <AlertTriangle className="w-5 h-5 text-yellow-700" />
        </div>
        
        <div className="flex-1">
          <h4 className="text-sm font-medium text-yellow-900 mb-1">
            You're Viewing an Older Version
          </h4>
          <p className="text-sm text-yellow-800 mb-3">
            {alert.message}
          </p>
          <p className="text-sm text-yellow-800 mb-4">
            <strong>Latest version:</strong> {alert.supersededBy.versionLabel} ({alert.supersededBy.state})
          </p>
          <p className="text-xs text-yellow-700 mb-4">
            💡 {alert.recommendation}
          </p>
          
          <Button
            onClick={onOpenLatest}
            className="bg-yellow-600 hover:bg-yellow-700 text-white"
          >
            <ArrowRight className="w-4 h-4 mr-2" />
            {alert.ctaLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}
