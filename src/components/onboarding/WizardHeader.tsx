import { useI18n } from '../../contexts/I18nContext';
import { HelpCircle, X, User } from 'lucide-react';

interface WizardHeaderProps {
  onExitClick: () => void;
  userName?: string;
  userEmail?: string;
}

export function WizardHeader({ onExitClick, userName, userEmail }: WizardHeaderProps) {
  const { language } = useI18n();

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-gray-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              HITRO
            </div>
          </div>

          {/* Title & User Info */}
          <div className="absolute left-1/2 transform -translate-x-1/2 hidden md:block">
            <h1 className="text-lg font-medium text-gray-900">
              {language === 'pl' ? 'Talent Setup' : 'Talent Setup'}
            </h1>
            {userName && (
              <div className="flex items-center gap-2 text-sm text-gray-600 mt-1">
                <User className="w-4 h-4" />
                <span>{userName}</span>
                {userEmail && <span className="text-gray-400">• {userEmail}</span>}
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="flex items-center gap-4">
            {/* Help */}
            <button
              type="button"
              className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
              title={language === 'pl' ? 'Masz pytanie? Napisz do opiekuna' : 'Have a question? Contact your manager'}
            >
              <HelpCircle className="w-5 h-5" />
              <span className="hidden sm:inline text-sm">
                {language === 'pl' ? 'Pomoc' : 'Help'}
              </span>
            </button>

            {/* Exit */}
            <button
              type="button"
              onClick={onExitClick}
              className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
              title={language === 'pl' ? 'Wyjdź' : 'Exit'}
            >
              <X className="w-5 h-5" />
              <span className="hidden sm:inline text-sm">
                {language === 'pl' ? 'Wyjdź' : 'Exit'}
              </span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}