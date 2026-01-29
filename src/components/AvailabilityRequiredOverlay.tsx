import { Calendar, Phone, AlertTriangle, LogOut } from 'lucide-react';
import { User } from '../App';

type AvailabilityRequiredOverlayProps = {
  user: User;
  missingAvailability: boolean;
  missingPhone: boolean;
  onGoToSettings: () => void;
  onLogout: () => void;
};

export function AvailabilityRequiredOverlay({ 
  user, 
  missingAvailability, 
  missingPhone, 
  onGoToSettings, 
  onLogout 
}: AvailabilityRequiredOverlayProps) {
  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full p-8 relative">
        {/* Warning Icon */}
        <div className="flex justify-center mb-6">
          <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center">
            <AlertTriangle className="w-12 h-12 text-red-600" />
          </div>
        </div>

        {/* Title */}
        <h2 className="text-3xl text-gray-900 text-center mb-4">
          Uzupełnij wymagane dane
        </h2>

        {/* Subtitle */}
        <p className="text-center text-gray-600 mb-6">
          Witaj, <span className="font-semibold">{user.name}</span>! Zanim rozpoczniesz pracę w systemie HITRO,
          musisz uzupełnić kluczowe informacje.
        </p>

        {/* Missing items */}
        <div className="bg-red-50 border border-red-200 rounded-xl p-6 mb-6">
          <h3 className="text-lg font-semibold text-red-900 mb-4 flex items-center gap-2">
            <AlertTriangle className="w-5 h-5" />
            Brakujące dane:
          </h3>
          
          <div className="space-y-4">
            {missingAvailability && (
              <div className="flex items-start gap-3 p-4 bg-white rounded-lg border border-red-200">
                <Calendar className="w-6 h-6 text-red-600 flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <h4 className="font-semibold text-red-900 mb-1">Dostępność czasowa</h4>
                  <p className="text-sm text-red-700 mb-2">
                    Twoja dostępność jest wymagana, żeby system mógł przypisywać zadania i planować projekty.
                  </p>
                  <p className="text-xs text-red-600">
                    💡 Możesz ustawić ją ręcznie lub zsynchronizować z kalendarzem (Google, Microsoft Teams, Apple).
                  </p>
                </div>
              </div>
            )}
            
            {missingPhone && (
              <div className="flex items-start gap-3 p-4 bg-white rounded-lg border border-red-200">
                <Phone className="w-6 h-6 text-red-600 flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <h4 className="font-semibold text-red-900 mb-1">Numer telefonu</h4>
                  <p className="text-sm text-red-700">
                    Numer telefonu jest wymagany do kontaktu w sprawie projektów i pilnych spraw produkcyjnych.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Why it matters */}
        <div className="bg-gray-50 rounded-xl p-6 mb-6">
          <h3 className="font-semibold text-gray-900 mb-3">Dlaczego to jest ważne?</h3>
          <ul className="space-y-2 text-sm text-gray-700">
            <li className="flex items-start gap-2">
              <span className="text-indigo-600 mt-0.5">✓</span>
              <span>Bez określonej dostępności nie możemy przypisywać Ci zadań</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-indigo-600 mt-0.5">✓</span>
              <span>System potrzebuje tych danych do prawidłowego planowania harmonogramów</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-indigo-600 mt-0.5">✓</span>
              <span>Numer telefonu jest kluczowy do szybkiego kontaktu w sprawie projektów</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-indigo-600 mt-0.5">✓</span>
              <span>To zabierze tylko 2-3 minuty, a umożliwi Ci pełny dostęp do platformy</span>
            </li>
          </ul>
        </div>

        {/* Actions */}
        <div className="flex gap-4">
          <button
            onClick={onGoToSettings}
            className="flex-1 flex items-center justify-center gap-2 px-6 py-4 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-colors font-medium"
          >
            <Calendar className="w-5 h-5" />
            Uzupełnij teraz (2-3 minuty)
          </button>
          <button
            onClick={onLogout}
            className="px-6 py-4 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 transition-colors font-medium flex items-center gap-2"
          >
            <LogOut className="w-5 h-5" />
            Wyloguj
          </button>
        </div>

        {/* Footer note */}
        <p className="text-center text-xs text-gray-500 mt-6">
          🔒 Twoje dane są bezpieczne i używane wyłącznie do celów operacyjnych w ramach platformy HITRO.
        </p>
      </div>
    </div>
  );
}
