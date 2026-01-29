import { useState } from 'react';
import { Order } from '../../../types/core';
import { Calendar, Clock, User, ChevronLeft, ChevronRight, AlertCircle, ChevronDown } from 'lucide-react';

// Helper function to generate available time slots dynamically
function generateSlots(daysFromToday: number, times: string[]): string[] {
  const slots: string[] = [];
  const today = new Date();
  
  for (let dayOffset = 0; dayOffset < daysFromToday; dayOffset++) {
    const date = new Date(today);
    date.setDate(date.getDate() + dayOffset + 1); // Start from tomorrow
    
    times.forEach((time) => {
      const [hours, minutes] = time.split(':').map(Number);
      const slotDate = new Date(date);
      slotDate.setHours(hours, minutes, 0, 0);
      slots.push(slotDate.toISOString());
    });
  }
  
  return slots;
}

// Mock producers/admins who can lead consultations
const AVAILABLE_PRODUCERS = [
  {
    id: 'producer-1',
    name: 'Anna Kowalska',
    role: 'Senior Producer',
    avatar: 'https://i.pravatar.cc/150?img=1',
    city: 'Warszawa',
    timezone: 'Europe/Warsaw',
    specialization: 'SaaS & B2B Videos',
    // Generate slots dynamically: next 30 days, times 09:00, 11:00, 14:00
    availableSlots: generateSlots(30, ['09:00', '11:00', '14:00']),
  },
  {
    id: 'producer-2',
    name: 'Michał Nowak',
    role: 'Creative Producer',
    avatar: 'https://i.pravatar.cc/150?img=12',
    city: 'Kraków',
    timezone: 'Europe/Warsaw',
    specialization: 'Commercial & Advertising',
    // Generate slots dynamically: next 30 days, times 10:00, 13:00
    availableSlots: generateSlots(30, ['10:00', '13:00']),
  },
];

type SchedulerProps = {
  order: Order;
  duration: number; // Minutes
  onNext: (leaderId: string, leaderName: string, startTime: string, endTime: string) => void;
  onBack: () => void;
};

export function ConsultationScheduler({ order, duration, onNext, onBack }: SchedulerProps) {
  // Check if project has assigned producer
  const assignedProducerId = order.talents?.find(
    (t) => t.role === 'Producer' || t.role === 'Project Manager'
  )?.userId;

  const defaultProducer = assignedProducerId
    ? AVAILABLE_PRODUCERS.find((p) => p.id === assignedProducerId)
    : AVAILABLE_PRODUCERS[0];

  const [selectedProducerId, setSelectedProducerId] = useState(defaultProducer?.id || '');
  const [selectedSlot, setSelectedSlot] = useState<string>('');
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [showAllDates, setShowAllDates] = useState(false); // NEW: Show all 30 days or just first 3

  const selectedProducer = AVAILABLE_PRODUCERS.find((p) => p.id === selectedProducerId);

  const handleNext = () => {
    if (!selectedProducer || !selectedSlot) return;

    const startTime = selectedSlot;
    const endTime = new Date(new Date(selectedSlot).getTime() + duration * 60000).toISOString();

    onNext(selectedProducer.id, selectedProducer.name, startTime, endTime);
  };

  // Group slots by date
  const slotsByDate: Record<string, string[]> = {};
  if (selectedProducer) {
    selectedProducer.availableSlots.forEach((slot) => {
      const date = new Date(slot).toISOString().split('T')[0];
      if (!slotsByDate[date]) slotsByDate[date] = [];
      slotsByDate[date].push(slot);
    });
  }

  const sortedDates = Object.keys(slotsByDate).sort();
  
  // Show first 3 dates or all dates based on state
  const visibleDates = showAllDates ? sortedDates : sortedDates.slice(0, 3);
  const hasMoreDates = sortedDates.length > 3;

  return (
    <div className="p-6 space-y-6">
      {/* Info */}
      {assignedProducerId && defaultProducer && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <p className="text-sm text-green-900">
            <strong>Twój projekt ma przypisanego producenta!</strong>
          </p>
          <p className="text-xs text-green-800 mt-1">
            Automatycznie wybrano {defaultProducer.name}, który prowadzi ten projekt.
            Możesz wybrać inną osobę, jeśli wolisz.
          </p>
        </div>
      )}

      {/* Producer selection */}
      <div>
        <h3 className="text-lg font-bold text-gray-900 mb-4">
          Kto poprowadzi konsultację?
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {AVAILABLE_PRODUCERS.map((producer) => (
            <button
              key={producer.id}
              onClick={() => {
                setSelectedProducerId(producer.id);
                setSelectedSlot(''); // Reset slot when changing producer
              }}
              className={`p-4 rounded-xl border-2 transition-all text-left ${
                selectedProducerId === producer.id
                  ? 'border-purple-600 bg-purple-50 shadow-lg'
                  : 'border-gray-200 bg-white hover:border-purple-300'
              }`}
            >
              <div className="flex items-start gap-3">
                <img
                  src={producer.avatar}
                  alt={producer.name}
                  className="w-12 h-12 rounded-full object-cover"
                />
                <div className="flex-1">
                  <p className="font-bold text-gray-900">{producer.name}</p>
                  <p className="text-xs text-gray-600">{producer.role}</p>
                  <p className="text-xs text-gray-500 mt-1">
                    📍 {producer.city} • {producer.specialization}
                  </p>
                </div>
                {assignedProducerId === producer.id && (
                  <span className="px-2 py-1 bg-green-100 text-green-700 text-xs font-bold rounded">
                    Twój producent
                  </span>
                )}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Calendar */}
      {selectedProducer && (
        <div>
          <h3 className="text-lg font-bold text-gray-900 mb-4">
            Wybierz termin konsultacji
          </h3>

          {sortedDates.length === 0 ? (
            <div className="bg-orange-50 border border-orange-200 rounded-lg p-6 text-center">
              <AlertCircle className="w-12 h-12 text-orange-600 mx-auto mb-3" />
              <p className="font-bold text-orange-900 mb-2">Brak wolnych terminów</p>
              <p className="text-sm text-orange-800 mb-4">
                {selectedProducer.name} nie ma obecnie wolnych terminów w najbliższych dniach.
                Skontaktujemy się z Tobą, aby ustalić indywidualny termin.
              </p>
              <button
                onClick={() => {
                  // In real app, create TO_SCHEDULE request
                  alert('Funkcja "Poproś o indywidualny termin" - w budowie');
                }}
                className="px-6 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-all"
              >
                Poproś o indywidualny termin
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {visibleDates.map((date) => {
                const dateObj = new Date(date);
                const isSelected = slotsByDate[date].includes(selectedSlot);

                return (
                  <div
                    key={date}
                    className={`border-2 rounded-lg p-4 transition-all ${
                      isSelected ? 'border-purple-600 bg-purple-50' : 'border-gray-200 bg-white'
                    }`}
                  >
                    {/* Date header */}
                    <div className="flex items-center gap-2 mb-3">
                      <Calendar className="w-5 h-5 text-purple-600" />
                      <span className="font-bold text-gray-900">
                        {dateObj.toLocaleDateString('pl-PL', {
                          weekday: 'long',
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                        })}
                      </span>
                    </div>

                    {/* Time slots */}
                    <div className="grid grid-cols-3 md:grid-cols-5 gap-2">
                      {slotsByDate[date].map((slot) => {
                        const slotTime = new Date(slot);
                        const isThisSelected = selectedSlot === slot;

                        return (
                          <button
                            key={slot}
                            onClick={() => setSelectedSlot(slot)}
                            className={`px-4 py-2 rounded-lg border-2 transition-all text-sm font-medium ${
                              isThisSelected
                                ? 'bg-purple-600 text-white border-purple-600'
                                : 'bg-white text-gray-700 border-gray-300 hover:border-purple-400'
                            }`}
                          >
                            {slotTime.toLocaleTimeString('pl-PL', {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
              {/* "Show more dates" button */}
              {hasMoreDates && !showAllDates && (
                <div className="text-center pt-2">
                  <button
                    onClick={() => setShowAllDates(true)}
                    className="inline-flex items-center gap-2 px-6 py-3 text-purple-700 hover:text-purple-900 hover:bg-purple-50 rounded-lg transition-all group"
                  >
                    <Calendar className="w-4 h-4" />
                    <span className="text-sm font-medium">Więcej dat (następne 30 dni)</span>
                    <ChevronDown className="w-4 h-4 group-hover:translate-y-0.5 transition-transform" />
                  </button>
                </div>
              )}
              
              {/* "Show less" button */}
              {showAllDates && (
                <div className="text-center pt-2">
                  <button
                    onClick={() => setShowAllDates(false)}
                    className="inline-flex items-center gap-2 px-6 py-3 text-gray-600 hover:text-gray-800 hover:bg-gray-50 rounded-lg transition-all text-sm"
                  >
                    Pokaż mniej
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Selected summary */}
      {selectedSlot && selectedProducer && (
        <div className="bg-gradient-to-r from-purple-50 to-indigo-50 border-2 border-purple-200 rounded-lg p-4">
          <h4 className="font-bold text-gray-900 mb-3">Wybrana konsultacja</h4>
          <div className="space-y-2 text-sm">
            <div className="flex items-center gap-2">
              <User className="w-4 h-4 text-gray-600" />
              <span className="text-gray-700">Prowadzący:</span>
              <span className="font-bold text-gray-900">{selectedProducer.name}</span>
            </div>
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-gray-600" />
              <span className="text-gray-700">Data:</span>
              <span className="font-bold text-gray-900">
                {new Date(selectedSlot).toLocaleDateString('pl-PL', {
                  weekday: 'long',
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-gray-600" />
              <span className="text-gray-700">Godzina:</span>
              <span className="font-bold text-gray-900">
                {new Date(selectedSlot).toLocaleTimeString('pl-PL', {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-gray-600" />
              <span className="text-gray-700">Długość:</span>
              <span className="font-bold text-gray-900">{duration} minut</span>
            </div>
          </div>
        </div>
      )}

      {/* Footer buttons */}
      <div className="flex items-center justify-between pt-4 border-t border-gray-200">
        <button
          onClick={onBack}
          className="px-6 py-2 text-gray-700 hover:text-gray-900 transition-colors flex items-center gap-2"
        >
          <ChevronLeft className="w-4 h-4" />
          Wróć
        </button>
        <button
          onClick={handleNext}
          disabled={!selectedSlot}
          className="px-8 py-3 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-lg hover:from-purple-700 hover:to-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all font-bold shadow-lg flex items-center gap-2"
        >
          Przejdź do płatności
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}