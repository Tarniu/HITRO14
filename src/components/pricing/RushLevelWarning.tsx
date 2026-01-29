import { RushLevel } from '../../types/pricing';
import { AlertTriangle, Clock, DollarSign, Calendar } from 'lucide-react';

type RushLevelWarningProps = {
  rushLevel: RushLevel;
  rushMultiplier: number;
  requiredStartDate: string;
  requestedDeliveryDate: string;
  onChangeDeadline: () => void;
  onAcceptRush: () => void;
  onCancel?: () => void;
};

export function RushLevelWarning({
  rushLevel,
  rushMultiplier,
  requiredStartDate,
  requestedDeliveryDate,
  onChangeDeadline,
  onAcceptRush,
  onCancel,
}: RushLevelWarningProps) {
  if (rushLevel === 0) {
    return null; // No rush, no warning
  }

  const getRushLevelInfo = () => {
    switch (rushLevel) {
      case 1:
        return {
          color: 'yellow',
          title: 'Slight Rush',
          description: 'Project timeline is tight but manageable',
          icon: Clock,
        };
      case 2:
        return {
          color: 'orange',
          title: 'Moderate Rush',
          description: 'Project requires fast-track production',
          icon: AlertTriangle,
        };
      case 3:
        return {
          color: 'red',
          title: 'Critical Rush',
          description: 'Emergency production with significant rush fees',
          icon: AlertTriangle,
        };
      default:
        return {
          color: 'yellow',
          title: 'Rush Project',
          description: 'Timeline requires expedited handling',
          icon: Clock,
        };
    }
  };

  const info = getRushLevelInfo();
  const Icon = info.icon;

  // Calculate days gap
  const required = new Date(requiredStartDate);
  const requested = new Date(requestedDeliveryDate);
  const daysGap = Math.floor(
    (required.getTime() - Date.now()) / (1000 * 60 * 60 * 24)
  );

  return (
    <div
      className={`border-2 rounded-lg p-6 ${
        info.color === 'red'
          ? 'border-red-500 bg-red-50'
          : info.color === 'orange'
          ? 'border-orange-500 bg-orange-50'
          : 'border-yellow-500 bg-yellow-50'
      }`}
    >
      {/* Header */}
      <div className="flex items-start gap-4 mb-4">
        <div
          className={`w-12 h-12 rounded-lg flex items-center justify-center ${
            info.color === 'red'
              ? 'bg-red-500'
              : info.color === 'orange'
              ? 'bg-orange-500'
              : 'bg-yellow-500'
          }`}
        >
          <Icon className="w-6 h-6 text-white" />
        </div>

        <div className="flex-1">
          <h3
            className={`text-lg mb-1 ${
              info.color === 'red'
                ? 'text-red-900'
                : info.color === 'orange'
                ? 'text-orange-900'
                : 'text-yellow-900'
            }`}
          >
            {info.title} (Level {rushLevel})
          </h3>
          <p
            className={`text-sm ${
              info.color === 'red'
                ? 'text-red-800'
                : info.color === 'orange'
                ? 'text-orange-800'
                : 'text-yellow-800'
            }`}
          >
            {info.description}
          </p>
        </div>
      </div>

      {/* Timeline Info */}
      <div className="grid grid-cols-3 gap-4 mb-4">
        <div
          className={`p-3 rounded-lg ${
            info.color === 'red'
              ? 'bg-red-100'
              : info.color === 'orange'
              ? 'bg-orange-100'
              : 'bg-yellow-100'
          }`}
        >
          <div className="text-xs text-gray-700 mb-1">Required Start</div>
          <div className="text-sm text-gray-900">
            {new Date(requiredStartDate).toLocaleDateString()}
          </div>
          <div className="text-xs text-gray-600 mt-1">
            {daysGap < 0 ? `${Math.abs(daysGap)} days ago` : `In ${daysGap} days`}
          </div>
        </div>

        <div
          className={`p-3 rounded-lg ${
            info.color === 'red'
              ? 'bg-red-100'
              : info.color === 'orange'
              ? 'bg-orange-100'
              : 'bg-yellow-100'
          }`}
        >
          <div className="text-xs text-gray-700 mb-1">Your Deadline</div>
          <div className="text-sm text-gray-900">
            {new Date(requestedDeliveryDate).toLocaleDateString()}
          </div>
        </div>

        <div
          className={`p-3 rounded-lg ${
            info.color === 'red'
              ? 'bg-red-100'
              : info.color === 'orange'
              ? 'bg-orange-100'
              : 'bg-yellow-100'
          }`}
        >
          <div className="text-xs text-gray-700 mb-1">Rush Multiplier</div>
          <div className="text-lg text-gray-900">{rushMultiplier.toFixed(2)}×</div>
          <div className="text-xs text-gray-600 mt-1">
            +{((rushMultiplier - 1) * 100).toFixed(0)}% surcharge
          </div>
        </div>
      </div>

      {/* Impact Info */}
      <div
        className={`flex items-start gap-2 p-3 rounded-lg mb-4 ${
          info.color === 'red'
            ? 'bg-red-100 border border-red-200'
            : info.color === 'orange'
            ? 'bg-orange-100 border border-orange-200'
            : 'bg-yellow-100 border border-yellow-200'
        }`}
      >
        <DollarSign
          className={`w-4 h-4 mt-0.5 flex-shrink-0 ${
            info.color === 'red'
              ? 'text-red-700'
              : info.color === 'orange'
              ? 'text-orange-700'
              : 'text-yellow-700'
          }`}
        />
        <div className="flex-1">
          <p
            className={`text-sm ${
              info.color === 'red'
                ? 'text-red-900'
                : info.color === 'orange'
                ? 'text-orange-900'
                : 'text-yellow-900'
            }`}
          >
            <strong>Cost Impact:</strong> All labor costs will be multiplied by{' '}
            {rushMultiplier.toFixed(2)}×. This project will cost approximately{' '}
            {((rushMultiplier - 1) * 100).toFixed(0)}% more than standard pricing.
          </p>
        </div>
      </div>

      {/* Level 2-3 Warning */}
      {rushLevel >= 2 && (
        <div
          className={`flex items-start gap-2 p-3 rounded-lg mb-4 ${
            info.color === 'red'
              ? 'bg-red-100 border border-red-200'
              : 'bg-orange-100 border border-orange-200'
          }`}
        >
          <AlertTriangle
            className={`w-4 h-4 mt-0.5 flex-shrink-0 ${
              info.color === 'red' ? 'text-red-700' : 'text-orange-700'
            }`}
          />
          <div className="flex-1">
            <p
              className={`text-sm ${
                info.color === 'red' ? 'text-red-900' : 'text-orange-900'
              }`}
            >
              <strong>Requires Production Manager Verification:</strong> This project
              requires review and approval from our production team before proceeding.
              Additional costs or timeline adjustments may be necessary.
            </p>
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="flex gap-3 justify-end">
        {onCancel && (
          <button
            onClick={onCancel}
            className="px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
        )}
        <button
          onClick={onChangeDeadline}
          className="flex items-center gap-2 px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
        >
          <Calendar className="w-4 h-4" />
          Change Deadline
        </button>
        <button
          onClick={onAcceptRush}
          className={`px-4 py-2 text-white rounded-lg transition-colors ${
            info.color === 'red'
              ? 'bg-red-600 hover:bg-red-700'
              : info.color === 'orange'
              ? 'bg-orange-600 hover:bg-orange-700'
              : 'bg-yellow-600 hover:bg-yellow-700'
          }`}
        >
          {rushLevel >= 2 ? 'Request Rush Production' : 'Accept Rush Fees'}
        </button>
      </div>

      {/* Disclaimer */}
      <div className="mt-4 pt-4 border-t border-gray-300">
        <p className="text-xs text-gray-600">
          By accepting, you acknowledge that rush production carries additional costs
          and may require special arrangements. Final pricing will be confirmed after
          production manager review
          {rushLevel >= 2 ? ' and approval' : ''}.
        </p>
      </div>
    </div>
  );
}
