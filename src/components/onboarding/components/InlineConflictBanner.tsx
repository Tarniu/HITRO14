import { AlertTriangle } from 'lucide-react';
import { useI18n } from '../../../contexts/I18nContext';

interface InlineConflictBannerProps {
  message: string;
  actions?: {
    label: string;
    onClick: () => void;
    variant?: 'primary' | 'secondary';
  }[];
}

export function InlineConflictBanner({ message, actions }: InlineConflictBannerProps) {
  const { language } = useI18n();

  return (
    <div className="mt-3 p-4 bg-amber-50 border-2 border-amber-300 rounded-lg">
      <div className="flex items-start gap-3">
        <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
        <div className="flex-1">
          <p className="text-sm text-amber-900 mb-3">{message}</p>
          {actions && actions.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {actions.map((action, index) => (
                <button
                  key={index}
                  onClick={action.onClick}
                  className={`text-xs px-3 py-1.5 rounded-lg font-medium transition-colors ${
                    action.variant === 'primary'
                      ? 'bg-amber-600 text-white hover:bg-amber-700'
                      : 'bg-white text-amber-700 border border-amber-300 hover:bg-amber-50'
                  }`}
                >
                  {action.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
