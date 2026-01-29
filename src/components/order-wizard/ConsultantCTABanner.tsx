import { useState, useEffect } from 'react';
import { MessageCircle, X } from 'lucide-react';
import { useI18n } from '../../contexts/I18nContext';

type ConsultantCTABannerProps = {
  onScheduleCall: () => void;
  userId: string;
  draftId: string; // NEW: Link dismissed state to specific draft/session
};

export function ConsultantCTABanner({ onScheduleCall, userId, draftId }: ConsultantCTABannerProps) {
  const { language } = useI18n();
  const [isDismissed, setIsDismissed] = useState(false);

  // Load dismissed state from localStorage (per draft/session)
  useEffect(() => {
    const storageKey = `hitro_consultant_cta_dismissed_${userId}_${draftId}`;
    const dismissed = localStorage.getItem(storageKey);
    if (dismissed === 'true') {
      setIsDismissed(true);
    }
  }, [userId, draftId]);

  const handleDismiss = () => {
    const storageKey = `hitro_consultant_cta_dismissed_${userId}_${draftId}`;
    localStorage.setItem(storageKey, 'true');
    setIsDismissed(true);
  };

  if (isDismissed) {
    return null;
  }

  return (
    <div className="bg-blue-50/50 border border-blue-200/60 rounded-lg px-4 py-2.5 mb-3">
      <div className="flex items-center justify-between gap-4">
        {/* Left: Icon + Message */}
        <div className="flex items-center gap-3 flex-1">
          <div className="flex-shrink-0 w-7 h-7 rounded-full bg-blue-100 flex items-center justify-center">
            <MessageCircle className="w-3.5 h-3.5 text-blue-600" />
          </div>
          <p className="text-[11.5px] text-gray-700 leading-snug">
            {language === 'pl' ? (
              <>
                <span className="text-gray-900">Wolisz pomoc producenta?</span>
                {' '}Umów szybką rozmowę — pomożemy ustawić projekt.
              </>
            ) : (
              <>
                <span className="text-gray-900">Need producer help?</span>
                {' '}Schedule a quick call — we'll help set up your project.
              </>
            )}
          </p>
        </div>

        {/* Center: CTA Button */}
        <button
          onClick={onScheduleCall}
          className="flex-shrink-0 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-[11px] rounded-md transition-colors"
        >
          {language === 'pl' ? 'Umów rozmowę' : 'Schedule call'}
        </button>

        {/* Right: Close button */}
        <button
          onClick={handleDismiss}
          className="flex-shrink-0 w-5 h-5 rounded-full hover:bg-blue-100 flex items-center justify-center transition-colors group"
          aria-label={language === 'pl' ? 'Zamknij' : 'Close'}
        >
          <X className="w-3 h-3 text-gray-400 group-hover:text-gray-600" />
        </button>
      </div>
    </div>
  );
}