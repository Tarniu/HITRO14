import { Calendar, Phone, AlertTriangle, X } from 'lucide-react';

type AvailabilityBannerProps = {
  missingAvailability: boolean;
  missingPhone: boolean;
  onGoToSettings: () => void;
  onDismiss?: () => void;
};

export function AvailabilityBanner({ 
  missingAvailability, 
  missingPhone, 
  onGoToSettings,
  onDismiss 
}: AvailabilityBannerProps) {
  if (!missingAvailability && !missingPhone) return null;

  return (
    <div className="bg-red-50 border-b border-red-200 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div className="flex items-start gap-4">
          {/* Icon */}
          <div className="flex-shrink-0 w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
            <AlertTriangle className="w-5 h-5 text-red-600" />
          </div>

          {/* Content */}
          <div className="flex-1">
            <h3 className="text-base font-semibold text-red-900 mb-1">
              Ustaw swoją dostępność i numer telefonu, aby korzystać z HITRO
            </h3>
            <p className="text-sm text-red-800 mb-3">
              Bez określonej dostępności czasowej i numeru telefonu nie możemy:
            </p>
            <ul className="text-sm text-red-700 space-y-1 mb-3 ml-4 list-disc">
              <li>przypisywać Ci zadań</li>
              <li>prawidłowo planować harmonogramów</li>
              <li>kontaktować się w sprawie projektu</li>
            </ul>
            
            {/* Missing items */}
            <div className="flex flex-wrap gap-3 mb-4">
              {missingAvailability && (
                <div className="flex items-center gap-2 px-3 py-2 bg-red-100 rounded-lg border border-red-300">
                  <Calendar className="w-4 h-4 text-red-700" />
                  <div>
                    <p className="text-sm font-medium text-red-900">Brak ustawionej dostępności czasowej</p>
                    <p className="text-xs text-red-700">
                      Twoja dostępność jest wymagana, żeby system mógł przypisywać zadania i planować projekty.
                      Możesz ustawić ją ręcznie lub zsynchronizować z kalendarzem (Google, Microsoft Teams, Apple).
                    </p>
                  </div>
                </div>
              )}
              {missingPhone && (
                <div className="flex items-center gap-2 px-3 py-2 bg-red-100 rounded-lg border border-red-300">
                  <Phone className="w-4 h-4 text-red-700" />
                  <div>
                    <p className="text-sm font-medium text-red-900">Brak numeru telefonu</p>
                    <p className="text-xs text-red-700">Numer telefonu jest wymagany do kontaktu w sprawie projektów.</p>
                  </div>
                </div>
              )}
            </div>

            <p className="text-sm font-medium text-red-900 mb-2">
              To sprawa pierwszej wagi. Uzupełnij te dane, żeby móc korzystać z systemu.
            </p>

            {/* Actions */}
            <button
              onClick={onGoToSettings}
              className="inline-flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
            >
              <Calendar className="w-4 h-4" />
              Uzupełnij teraz
            </button>
          </div>

          {/* Dismiss button (optional) */}
          {onDismiss && (
            <button
              onClick={onDismiss}
              className="flex-shrink-0 p-1 text-red-600 hover:text-red-900 hover:bg-red-100 rounded transition-colors"
              title="Dismiss (not recommended)"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Warning at bottom */}
        <div className="mt-3 flex items-center gap-2 text-xs text-red-700">
          <AlertTriangle className="w-4 h-4" />
          <span>Nie możesz korzystać z aplikacji, dopóki nie uzupełnisz tych danych. To zajmie tylko 2-3 minuty.</span>
        </div>
      </div>
    </div>
  );
}
