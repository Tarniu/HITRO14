import { useState } from 'react';
import { Calendar, Clock, Plus, X, AlertTriangle, Smartphone, CheckCircle, Link as LinkIcon } from 'lucide-react';
import { useUser } from '../../contexts/UserContext';
import { useI18n } from '../../contexts/I18nContext';
import { WeeklyAvailabilitySlot, AvailabilityException } from '../../types/userProfile';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { toast } from 'sonner';
import { normalizeToProfileFormat } from '../../utils/availabilityConverter'; // NEW: Import normalizer

export function AvailabilitySection() {
  const { currentUser, updateAvailability, updateUser } = useUser();
  const { language } = useI18n();

  // FIXED: Normalize availability data to handle both onboarding and profile formats
  const normalizedAvailability = currentUser?.availability 
    ? normalizeToProfileFormat(currentUser.availability)
    : { weeklySlots: [], exceptions: [] };

  console.log('[AvailabilitySection] Loaded availability:', {
    userId: currentUser?.id,
    hasAvailability: !!currentUser?.availability,
    weeklySlots: normalizedAvailability.weeklySlots.length,
    rawAvailability: currentUser?.availability
  });

  const [weeklySlots, setWeeklySlots] = useState<WeeklyAvailabilitySlot[]>(normalizedAvailability.weeklySlots);
  const [exceptions, setExceptions] = useState<AvailabilityException[]>(normalizedAvailability.exceptions);

  const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const dayNamesPL = ['Niedziela', 'Poniedziałek', 'Wtorek', 'Środa', 'Czwartek', 'Piątek', 'Sobota'];

  const handleSave = () => {
    updateAvailability({ weeklySlots, exceptions });
    toast.success(language === 'pl' ? 'Dostępność zaktualizowana' : 'Availability updated');
  };

  const addWeeklySlot = (dayOfWeek: number) => {
    setWeeklySlots([
      ...weeklySlots,
      { dayOfWeek: dayOfWeek as 0 | 1 | 2 | 3 | 4 | 5 | 6, from: '09:00', to: '17:00' },
    ]);
  };

  const removeWeeklySlot = (index: number) => {
    setWeeklySlots(weeklySlots.filter((_, i) => i !== index));
  };

  const updateWeeklySlot = (index: number, field: 'from' | 'to', value: string) => {
    const updated = [...weeklySlots];
    updated[index][field] = value;
    setWeeklySlots(updated);
  };

  const addException = () => {
    setExceptions([
      ...exceptions,
      {
        id: `exc-${Date.now()}`,
        date: new Date().toISOString().split('T')[0],
        isAvailable: false,
        note: '',
      },
    ]);
  };

  const removeException = (id: string) => {
    setExceptions(exceptions.filter(exc => exc.id !== id));
  };

  const updateException = (id: string, field: 'date' | 'isAvailable' | 'note', value: string | boolean) => {
    const updated = exceptions.map(exc =>
      exc.id === id ? { ...exc, [field]: value } : exc
    );
    setExceptions(updated);
  };

  const getSlotsForDay = (dayOfWeek: number) => {
    return weeklySlots
      .map((slot, index) => ({ slot, index }))
      .filter(({ slot }) => slot.dayOfWeek === dayOfWeek);
  };

  return (
    <div id="availability-section" className="space-y-6 max-w-4xl">
      <div>
        <h3 className="text-lg text-gray-900">
          {language === 'pl' ? 'Twoja dostępność' : 'Your availability'}
        </h3>
        <p className="text-sm text-gray-600 mt-1">
          {language === 'pl'
            ? 'Ustaw, kiedy jesteś dostępny na spotkania i odbiory materiałów'
            : 'Set when you are available for meetings and content reviews'}
        </p>
      </div>

      {/* CRITICAL: Missing availability or phone warning */}
      {(weeklySlots.length === 0 || !currentUser?.phoneNumber) && (
        <Card className="p-4 bg-gradient-to-r from-red-50 to-orange-50 border-2 border-red-300">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-6 h-6 text-red-600 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <h4 className="text-red-900 mb-2">
                <strong>
                  {language === 'pl' 
                    ? 'Uzupełnij dostępność i numer telefonu (wymagane)' 
                    : 'Complete availability and phone number (required)'}
                </strong>
              </h4>
              <ul className="space-y-1 text-sm text-red-800">
                {weeklySlots.length === 0 && (
                  <li className="flex items-start gap-2">
                    <span className="text-red-600 mt-0.5">•</span>
                    <span>
                      {language === 'pl' 
                        ? 'Brak zdefiniowanej dostępności czasowej – system nie może przypisywać Ci zadań.' 
                        : 'No availability defined – system cannot assign you tasks.'}
                    </span>
                  </li>
                )}
                {!currentUser?.phoneNumber && (
                  <li className="flex items-start gap-2">
                    <span className="text-red-600 mt-0.5">•</span>
                    <span>
                      {language === 'pl' 
                        ? 'Brak numeru telefonu – nie możemy skontaktować się w sprawie projektów.' 
                        : 'No phone number – we cannot contact you about projects.'}
                    </span>
                  </li>
                )}
              </ul>
              <p className="text-sm text-red-800 mt-2">
                {language === 'pl' 
                  ? '⚠️ Bez tych danych nie możesz w pełni korzystać z HITRO.' 
                  : '⚠️ Without this data you cannot fully use HITRO.'}
              </p>
            </div>
          </div>
        </Card>
      )}

      {/* Phone Number Section */}
      <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-lg p-6 border-2 border-blue-200">
        <h4 className="text-gray-900 mb-4 flex items-center gap-2">
          <Smartphone className="w-5 h-5 text-blue-600" />
          {language === 'pl' ? 'Numer telefonu (wymagany)' : 'Phone number (required)'}
        </h4>

        <div className="space-y-3">
          <div>
            <label className="block text-sm text-gray-700 mb-2">
              {language === 'pl' ? 'Twój numer kontaktowy' : 'Your contact number'}
            </label>
            <input
              type="tel"
              value={currentUser?.phoneNumber || ''}
              onChange={(e) => {
                // Update phone number immediately
                if (currentUser) {
                  updateUser({ phoneNumber: e.target.value });
                }
              }}
              placeholder="+48 XXX XXX XXX"
              className="w-full px-4 py-3 border border-blue-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div className="bg-white rounded-lg p-3 border border-blue-200">
            <p className="text-sm text-blue-900">
              <strong>
                {language === 'pl' ? '🔒 Twoja prywatność' : '🔒 Your privacy'}
              </strong>
            </p>
            <p className="text-sm text-blue-800 mt-1">
              {language === 'pl' 
                ? 'Twój numer jest używany tylko do kontaktu w sprawie projektów – nie spamujemy, nie udostępniamy go bez Twojej zgody.' 
                : 'Your number is used only for project communication – we don\'t spam, we don\'t share it without your consent.'}
            </p>
          </div>

          {!currentUser?.phoneNumber && (
            <div className="flex items-center gap-2 text-sm text-red-700">
              <AlertTriangle className="w-4 h-4" />
              <span>
                {language === 'pl' 
                  ? 'Uzupełnij numer telefonu, aby móc korzystać z HITRO' 
                  : 'Add phone number to use HITRO'}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Calendar Synchronization Section */}
      <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-lg p-6 border-2 border-purple-200">
        <h4 className="text-gray-900 mb-4 flex items-center gap-2">
          <LinkIcon className="w-5 h-5 text-purple-600" />
          {language === 'pl' ? 'Synchronizuj dostępność z kalendarzem' : 'Synchronize availability with calendar'}
        </h4>

        <p className="text-sm text-gray-700 mb-4">
          {language === 'pl' 
            ? 'Połącz HITRO z Twoim kalendarzem, żeby automatycznie aktualizować dostępność. Sloty zajęte w kalendarzu = brak przypisania nowych zadań.' 
            : 'Connect HITRO with your calendar to automatically update availability. Busy slots in calendar = no new task assignments.'}
        </p>

        {/* Calendar provider buttons */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4">
          {/* Google Calendar */}
          <button
            onClick={() => {
              toast.info(language === 'pl' 
                ? 'Synchronizacja z Google Calendar – wkrótce!' 
                : 'Google Calendar sync – coming soon!');
            }}
            className={`p-4 rounded-lg border-2 transition-all ${
              currentUser?.calendarSync?.provider === 'google'
                ? 'border-green-300 bg-green-50'
                : 'border-gray-300 bg-white hover:border-gray-400'
            }`}
          >
            <div className="flex flex-col items-center gap-2">
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                <Calendar className="w-6 h-6 text-blue-600" />
              </div>
              <p className="text-sm text-gray-900">Google Calendar</p>
              {currentUser?.calendarSync?.provider === 'google' ? (
                <Badge className="bg-green-600 text-white">
                  <CheckCircle className="w-3 h-3 mr-1" />
                  {language === 'pl' ? 'Połączono' : 'Connected'}
                </Badge>
              ) : (
                <Badge className="bg-gray-200 text-gray-700">
                  {language === 'pl' ? 'Połącz' : 'Connect'}
                </Badge>
              )}
            </div>
          </button>

          {/* Microsoft Teams */}
          <button
            onClick={() => {
              toast.info(language === 'pl' 
                ? 'Synchronizacja z Microsoft Teams – wkrótce!' 
                : 'Microsoft Teams sync – coming soon!');
            }}
            className={`p-4 rounded-lg border-2 transition-all ${
              currentUser?.calendarSync?.provider === 'microsoft'
                ? 'border-green-300 bg-green-50'
                : 'border-gray-300 bg-white hover:border-gray-400'
            }`}
          >
            <div className="flex flex-col items-center gap-2">
              <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
                <Calendar className="w-6 h-6 text-purple-600" />
              </div>
              <p className="text-sm text-gray-900">Microsoft Teams</p>
              {currentUser?.calendarSync?.provider === 'microsoft' ? (
                <Badge className="bg-green-600 text-white">
                  <CheckCircle className="w-3 h-3 mr-1" />
                  {language === 'pl' ? 'Połączono' : 'Connected'}
                </Badge>
              ) : (
                <Badge className="bg-gray-200 text-gray-700">
                  {language === 'pl' ? 'Połącz' : 'Connect'}
                </Badge>
              )}
            </div>
          </button>

          {/* Apple Calendar */}
          <button
            onClick={() => {
              toast.info(language === 'pl' 
                ? 'Synchronizacja z Apple Calendar – wkrótce!' 
                : 'Apple Calendar sync – coming soon!');
            }}
            className={`p-4 rounded-lg border-2 transition-all ${
              currentUser?.calendarSync?.provider === 'apple'
                ? 'border-green-300 bg-green-50'
                : 'border-gray-300 bg-white hover:border-gray-400'
            }`}
          >
            <div className="flex flex-col items-center gap-2">
              <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center">
                <Calendar className="w-6 h-6 text-gray-700" />
              </div>
              <p className="text-sm text-gray-900">Apple Calendar</p>
              {currentUser?.calendarSync?.provider === 'apple' ? (
                <Badge className="bg-green-600 text-white">
                  <CheckCircle className="w-3 h-3 mr-1" />
                  {language === 'pl' ? 'Połączono' : 'Connected'}
                </Badge>
              ) : (
                <Badge className="bg-gray-200 text-gray-700">
                  {language === 'pl' ? 'Połącz' : 'Connect'}
                </Badge>
              )}
            </div>
          </button>
        </div>

        {currentUser?.calendarSync?.provider && (
          <div className="bg-white rounded-lg p-3 border border-purple-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-purple-900">
                  <strong>
                    {language === 'pl' ? 'Status synchronizacji' : 'Sync status'}
                  </strong>
                </p>
                <p className="text-sm text-purple-800">
                  {language === 'pl' ? 'Ostatnia synchronizacja:' : 'Last sync:'}{' '}
                  {currentUser.calendarSync.lastSyncAt 
                    ? new Date(currentUser.calendarSync.lastSyncAt).toLocaleString() 
                    : language === 'pl' ? 'Nigdy' : 'Never'}
                </p>
              </div>
              <button
                onClick={() => {
                  toast.success(language === 'pl' ? 'Synchronizacja rozpoczęta' : 'Sync started');
                }}
                className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 text-sm"
              >
                {language === 'pl' ? 'Synchronizuj teraz' : 'Sync now'}
              </button>
            </div>
          </div>
        )}

        <div className="bg-white rounded-lg p-3 border border-purple-200 mt-3">
          <p className="text-sm text-purple-900">
            <strong>💡 {language === 'pl' ? 'Jak to działa?' : 'How it works?'}</strong>
          </p>
          <p className="text-sm text-purple-800 mt-1">
            {language === 'pl' 
              ? 'Jeśli zsynchronizujesz kalendarz, możesz dalej ręcznie nadpisać dostępność lub ustawić dodatkowe zasady w sekcji "Tygodniowy harmonogram".' 
              : 'If you sync your calendar, you can still manually override availability or set additional rules in the "Weekly schedule" section.'}
          </p>
        </div>
      </div>

      {/* Weekly Schedule */}
      <div className="bg-gray-50 rounded-lg p-6">
        <h4 className="text-gray-900 mb-4 flex items-center gap-2">
          <Clock className="w-5 h-5" />
          {language === 'pl' ? 'Tygodniowy harmonogram' : 'Weekly schedule'}
        </h4>

        <div className="space-y-4">
          {dayNames.map((dayName, dayIndex) => {
            const slots = getSlotsForDay(dayIndex);
            const displayName = language === 'pl' ? dayNamesPL[dayIndex] : dayName;

            return (
              <div key={dayIndex} className="flex items-start gap-4">
                <div className="w-32 pt-2">
                  <p className="text-sm text-gray-700">{displayName}</p>
                </div>
                <div className="flex-1 space-y-2">
                  {slots.length === 0 ? (
                    <button
                      onClick={() => addWeeklySlot(dayIndex)}
                      className="text-sm text-red-600 hover:text-red-700"
                    >
                      + {language === 'pl' ? 'Dodaj slot' : 'Add slot'}
                    </button>
                  ) : (
                    <>
                      {slots.map(({ slot, index }) => (
                        <div key={index} className="flex items-center gap-2">
                          <input
                            type="time"
                            value={slot.from}
                            onChange={(e) => updateWeeklySlot(index, 'from', e.target.value)}
                            className="px-3 py-2 border border-gray-300 rounded-lg"
                          />
                          <span className="text-gray-500">–</span>
                          <input
                            type="time"
                            value={slot.to}
                            onChange={(e) => updateWeeklySlot(index, 'to', e.target.value)}
                            className="px-3 py-2 border border-gray-300 rounded-lg"
                          />
                          <button
                            onClick={() => removeWeeklySlot(index)}
                            className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                      <button
                        onClick={() => addWeeklySlot(dayIndex)}
                        className="text-sm text-red-600 hover:text-red-700"
                      >
                        + {language === 'pl' ? 'Dodaj kolejny slot' : 'Add another slot'}
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Exceptions */}
      <div className="bg-gray-50 rounded-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <h4 className="text-gray-900 flex items-center gap-2">
            <Calendar className="w-5 h-5" />
            {language === 'pl' ? 'Wyjątki (konkretne daty)' : 'Exceptions (specific dates)'}
          </h4>
          <button
            onClick={addException}
            className="flex items-center gap-2 px-3 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 text-sm"
          >
            <Plus className="w-4 h-4" />
            {language === 'pl' ? 'Dodaj wyjątek' : 'Add exception'}
          </button>
        </div>

        {exceptions.length === 0 ? (
          <p className="text-sm text-gray-500">
            {language === 'pl'
              ? 'Brak wyjątków - używany jest tygodniowy harmonogram'
              : 'No exceptions - weekly schedule applies'}
          </p>
        ) : (
          <div className="space-y-3">
            {exceptions.map((exception) => (
              <div key={exception.id} className="flex items-start gap-3 bg-white p-4 rounded-lg">
                <input
                  type="date"
                  value={exception.date}
                  onChange={(e) => updateException(exception.id, 'date', e.target.value)}
                  className="px-3 py-2 border border-gray-300 rounded-lg"
                />
                <select
                  value={exception.isAvailable ? 'available' : 'unavailable'}
                  onChange={(e) =>
                    updateException(exception.id, 'isAvailable', e.target.value === 'available')
                  }
                  className="px-3 py-2 border border-gray-300 rounded-lg"
                >
                  <option value="unavailable">
                    {language === 'pl' ? 'Niedostępny' : 'Unavailable'}
                  </option>
                  <option value="available">
                    {language === 'pl' ? 'Dostępny' : 'Available'}
                  </option>
                </select>
                <input
                  type="text"
                  value={exception.note || ''}
                  onChange={(e) => updateException(exception.id, 'note', e.target.value)}
                  placeholder={language === 'pl' ? 'Notatka...' : 'Note...'}
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg"
                />
                <button
                  onClick={() => removeException(exception.id)}
                  className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Save Button */}
      <div className="flex justify-end">
        <button
          onClick={handleSave}
          className="px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
        >
          {language === 'pl' ? 'Zapisz dostępność' : 'Save availability'}
        </button>
      </div>
    </div>
  );
}