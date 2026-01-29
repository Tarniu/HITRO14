/**
 * CONSTRAINT PORTAL
 * 
 * Public page for participants to submit their availability constraints.
 * Accessed via sharable link sent by client/PM.
 * 
 * URL pattern: /constraints/:token
 */

import { useState, useEffect } from 'react';
import {
  Clock,
  CheckCircle2,
  AlertTriangle,
  Loader2,
  User,
  Send,
  X,
  ChevronLeft,
  ChevronRight,
  Info,
  Sparkles,
} from 'lucide-react';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';

// ============================================================================
// TYPES
// ============================================================================

interface TimeSlot {
  time: string;
  available: boolean;
}

interface DayAvailability {
  date: string;
  dayName: string;
  slots: TimeSlot[];
}

interface ConstraintSession {
  id: string;
  token: string;
  participantName: string;
  participantEmail?: string;
  projectTitle: string;
  clientName: string;
  preferredDates: string[];
  estimatedDuration: string;
  deadline: Date;
  status: 'pending' | 'submitted' | 'expired';
}

interface ConstraintSubmission {
  availableDates: string[];
  unavailableDates: string[];
  preferredTimeSlots: string[];
  notes?: string;
}

// ============================================================================
// MOCK DATA
// ============================================================================

const MOCK_SESSION: ConstraintSession = {
  id: 'cs-001',
  token: 'abc123xyz',
  participantName: 'Jan Nowak',
  participantEmail: 'jan@example.com',
  projectTitle: 'Podcast 2 osoby + Q&A',
  clientName: 'TechStartup Sp. z o.o.',
  preferredDates: ['2024-02-15', '2024-02-16', '2024-02-17'],
  estimatedDuration: '4 godziny',
  deadline: new Date(Date.now() + 48 * 60 * 60 * 1000), // 48h from now
  status: 'pending',
};

const TIME_SLOTS = [
  '08:00', '09:00', '10:00', '11:00', '12:00',
  '13:00', '14:00', '15:00', '16:00', '17:00', '18:00',
];

// ============================================================================
// HELPERS
// ============================================================================

function generateWeekDays(startDate: Date): DayAvailability[] {
  const days: DayAvailability[] = [];
  const dayNames = ['Niedziela', 'Poniedziałek', 'Wtorek', 'Środa', 'Czwartek', 'Piątek', 'Sobota'];
  
  for (let i = 0; i < 7; i++) {
    const date = new Date(startDate);
    date.setDate(date.getDate() + i);
    
    days.push({
      date: date.toISOString().split('T')[0],
      dayName: dayNames[date.getDay()],
      slots: TIME_SLOTS.map(time => ({ time, available: true })),
    });
  }
  
  return days;
}

function formatDeadline(deadline: Date): string {
  const now = new Date();
  const diff = deadline.getTime() - now.getTime();
  const hours = Math.floor(diff / (1000 * 60 * 60));
  
  if (hours < 24) {
    return `${hours} godzin`;
  }
  
  const days = Math.floor(hours / 24);
  return `${days} dni`;
}

// ============================================================================
// COMPONENT
// ============================================================================

interface ConstraintPortalProps {
  token?: string;
  onSubmit?: (submission: ConstraintSubmission) => Promise<void>;
}

export function ConstraintPortal({ token, onSubmit }: ConstraintPortalProps) {
  const [session, setSession] = useState<ConstraintSession | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Calendar state
  const [currentWeekStart, setCurrentWeekStart] = useState(new Date());
  const [weekDays, setWeekDays] = useState<DayAvailability[]>([]);
  const [selectedSlots, setSelectedSlots] = useState<Set<string>>(new Set());
  const [unavailableSlots, setUnavailableSlots] = useState<Set<string>>(new Set());
  const [notes, setNotes] = useState('');
  
  // Selection mode
  const [selectionMode, setSelectionMode] = useState<'available' | 'unavailable'>('available');
  
  // ============================================================================
  // EFFECTS
  // ============================================================================
  
  useEffect(() => {
    // Simulate loading session from token
    const loadSession = async () => {
      setLoading(true);
      try {
        await new Promise(resolve => setTimeout(resolve, 800));
        
        // In real app, fetch from API: GET /api/constraints/:token
        if (token === 'expired') {
          setError('Ten link wygasł. Poproś o nowy link.');
          return;
        }
        
        setSession(MOCK_SESSION);
        setWeekDays(generateWeekDays(new Date()));
        
        // Pre-select preferred dates
        const preferredSlotKeys = new Set<string>();
        MOCK_SESSION.preferredDates.forEach(date => {
          TIME_SLOTS.slice(2, 6).forEach(time => { // 10:00-13:00
            preferredSlotKeys.add(`${date}-${time}`);
          });
        });
        setSelectedSlots(preferredSlotKeys);
        
      } catch (e) {
        setError('Nie udało się załadować sesji.');
      } finally {
        setLoading(false);
      }
    };
    
    loadSession();
  }, [token]);
  
  useEffect(() => {
    setWeekDays(generateWeekDays(currentWeekStart));
  }, [currentWeekStart]);
  
  // ============================================================================
  // HANDLERS
  // ============================================================================
  
  const handlePrevWeek = () => {
    const newStart = new Date(currentWeekStart);
    newStart.setDate(newStart.getDate() - 7);
    if (newStart >= new Date()) {
      setCurrentWeekStart(newStart);
    }
  };
  
  const handleNextWeek = () => {
    const newStart = new Date(currentWeekStart);
    newStart.setDate(newStart.getDate() + 7);
    setCurrentWeekStart(newStart);
  };
  
  const handleSlotClick = (date: string, time: string) => {
    const key = `${date}-${time}`;
    
    if (selectionMode === 'available') {
      const newSelected = new Set(selectedSlots);
      if (newSelected.has(key)) {
        newSelected.delete(key);
      } else {
        newSelected.add(key);
        // Remove from unavailable if was there
        const newUnavailable = new Set(unavailableSlots);
        newUnavailable.delete(key);
        setUnavailableSlots(newUnavailable);
      }
      setSelectedSlots(newSelected);
    } else {
      const newUnavailable = new Set(unavailableSlots);
      if (newUnavailable.has(key)) {
        newUnavailable.delete(key);
      } else {
        newUnavailable.add(key);
        // Remove from available if was there
        const newSelected = new Set(selectedSlots);
        newSelected.delete(key);
        setSelectedSlots(newSelected);
      }
      setUnavailableSlots(newUnavailable);
    }
  };
  
  const handleSubmit = async () => {
    if (selectedSlots.size === 0) {
      setError('Zaznacz przynajmniej jeden dostępny termin.');
      return;
    }
    
    setSubmitting(true);
    setError(null);
    
    try {
      const submission: ConstraintSubmission = {
        availableDates: Array.from(selectedSlots),
        unavailableDates: Array.from(unavailableSlots),
        preferredTimeSlots: Array.from(selectedSlots).slice(0, 5), // Top 5 as preferred
        notes: notes || undefined,
      };
      
      if (onSubmit) {
        await onSubmit(submission);
      } else {
        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 1200));
      }
      
      setSubmitted(true);
    } catch (e) {
      setError('Nie udało się zapisać. Spróbuj ponownie.');
    } finally {
      setSubmitting(false);
    }
  };
  
  // ============================================================================
  // RENDER
  // ============================================================================
  
  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-8 h-8 text-purple-600 animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Ładowanie...</p>
        </div>
      </div>
    );
  }
  
  // Error state
  if (error && !session) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-lg p-8 max-w-md text-center">
          <AlertTriangle className="w-12 h-12 text-amber-500 mx-auto mb-4" />
          <h1 className="text-xl font-bold text-gray-900 mb-2">Problem z dostępem</h1>
          <p className="text-gray-600">{error}</p>
        </div>
      </div>
    );
  }
  
  // Success state
  if (submitted) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-purple-50 to-white flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-lg p-8 max-w-md text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle2 className="w-8 h-8 text-green-600" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Dziękujemy!</h1>
          <p className="text-gray-600 mb-6">
            Twoja dostępność została zapisana. Skontaktujemy się, gdy termin zostanie potwierdzony.
          </p>
          <div className="bg-gray-50 rounded-xl p-4">
            <p className="text-sm text-gray-500">Projekt</p>
            <p className="font-medium text-gray-900">{session?.projectTitle}</p>
          </div>
        </div>
      </div>
    );
  }
  
  if (!session) return null;
  
  return (
    <div className="min-h-screen bg-gradient-to-b from-purple-50 to-white">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-lg border-b border-gray-100 sticky top-0 z-50">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Sparkles className="w-6 h-6 text-purple-600" />
              <span className="font-semibold text-gray-900">HITRO</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <Clock className="w-4 h-4 text-gray-400" />
              <span className="text-gray-600">
                Odpowiedz w ciągu <span className="font-medium text-purple-600">{formatDeadline(session.deadline)}</span>
              </span>
            </div>
          </div>
        </div>
      </header>
      
      <main className="max-w-4xl mx-auto px-4 py-8">
        {/* Welcome card */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-6">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center flex-shrink-0">
              <User className="w-6 h-6 text-purple-600" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900 mb-1">
                Cześć, {session.participantName}!
              </h1>
              <p className="text-gray-600">
                <span className="font-medium">{session.clientName}</span> zaprasza Cię do udziału w nagraniu.
                Zaznacz swoją dostępność, żebyśmy mogli ustalić termin.
              </p>
            </div>
          </div>
          
          <div className="mt-6 pt-6 border-t border-gray-100 grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-gray-500">Projekt</p>
              <p className="font-medium text-gray-900">{session.projectTitle}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Szacowany czas</p>
              <p className="font-medium text-gray-900">{session.estimatedDuration}</p>
            </div>
          </div>
        </div>
        
        {/* Instructions */}
        <div className="bg-purple-50 rounded-xl p-4 mb-6 border border-purple-100">
          <div className="flex items-start gap-3">
            <Info className="w-5 h-5 text-purple-600 mt-0.5" />
            <div className="text-sm text-purple-800">
              <p className="font-medium mb-1">Jak to działa?</p>
              <ol className="list-decimal list-inside space-y-1 text-purple-700">
                <li>Zaznacz <span className="font-medium">zielone</span> sloty jako dostępne</li>
                <li>Opcjonalnie zaznacz <span className="font-medium">czerwone</span> jako niedostępne</li>
                <li>Wyślij swoją dostępność</li>
              </ol>
            </div>
          </div>
        </div>
        
        {/* Selection mode toggle */}
        <div className="flex items-center justify-center gap-2 mb-6">
          <button
            onClick={() => setSelectionMode('available')}
            className={`px-4 py-2 rounded-lg font-medium transition-all ${
              selectionMode === 'available'
                ? 'bg-green-600 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            ✓ Zaznaczam dostępne
          </button>
          <button
            onClick={() => setSelectionMode('unavailable')}
            className={`px-4 py-2 rounded-lg font-medium transition-all ${
              selectionMode === 'unavailable'
                ? 'bg-red-600 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            ✗ Zaznaczam niedostępne
          </button>
        </div>
        
        {/* Calendar */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden mb-6">
          {/* Calendar header */}
          <div className="flex items-center justify-between p-4 border-b border-gray-100">
            <button
              onClick={handlePrevWeek}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <div className="text-center">
              <p className="font-semibold text-gray-900">
                {currentWeekStart.toLocaleDateString('pl-PL', { month: 'long', year: 'numeric' })}
              </p>
              <p className="text-sm text-gray-500">
                {weekDays[0]?.date} – {weekDays[6]?.date}
              </p>
            </div>
            <button
              onClick={handleNextWeek}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
          
          {/* Calendar grid */}
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50">
                  <th className="p-3 text-left text-sm font-medium text-gray-500 sticky left-0 bg-gray-50 z-10">
                    Godzina
                  </th>
                  {weekDays.map(day => {
                    const isPreferred = session.preferredDates.includes(day.date);
                    return (
                      <th key={day.date} className="p-3 text-center min-w-[100px]">
                        <p className="text-sm font-medium text-gray-900">{day.dayName}</p>
                        <p className="text-xs text-gray-500">{day.date.split('-').slice(1).join('/')}</p>
                        {isPreferred && (
                          <Badge className="bg-purple-100 text-purple-700 text-xs mt-1">
                            Preferowany
                          </Badge>
                        )}
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody>
                {TIME_SLOTS.map(time => (
                  <tr key={time} className="border-t border-gray-100">
                    <td className="p-3 text-sm font-medium text-gray-600 sticky left-0 bg-white z-10">
                      {time}
                    </td>
                    {weekDays.map(day => {
                      const key = `${day.date}-${time}`;
                      const isSelected = selectedSlots.has(key);
                      const isUnavailable = unavailableSlots.has(key);
                      const isPast = new Date(`${day.date}T${time}`) < new Date();
                      
                      return (
                        <td key={key} className="p-1">
                          <button
                            onClick={() => !isPast && handleSlotClick(day.date, time)}
                            disabled={isPast}
                            className={`w-full h-10 rounded-lg transition-all ${
                              isPast
                                ? 'bg-gray-100 text-gray-300 cursor-not-allowed'
                                : isSelected
                                ? 'bg-green-500 text-white hover:bg-green-600'
                                : isUnavailable
                                ? 'bg-red-500 text-white hover:bg-red-600'
                                : 'bg-gray-50 hover:bg-gray-100 text-gray-400'
                            }`}
                          >
                            {isSelected && <CheckCircle2 className="w-4 h-4 mx-auto" />}
                            {isUnavailable && <X className="w-4 h-4 mx-auto" />}
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        
        {/* Summary */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-900">Podsumowanie</h3>
            <div className="flex items-center gap-4 text-sm">
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 bg-green-500 rounded" />
                <span className="text-gray-600">{selectedSlots.size} dostępnych</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 bg-red-500 rounded" />
                <span className="text-gray-600">{unavailableSlots.size} niedostępnych</span>
              </div>
            </div>
          </div>
          
          {/* Notes */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Dodatkowe uwagi (opcjonalnie)
            </label>
            <textarea
              value={notes}
              onChange={e => setNotes(e.target.value)}
              placeholder="Np. preferuję poranne godziny, mam przerwę na lunch 12-13..."
              className="w-full h-24 px-4 py-3 border border-gray-200 rounded-xl resize-none text-sm focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
            />
          </div>
        </div>
        
        {/* Error */}
        {error && (
          <div className="bg-red-50 rounded-xl p-4 mb-6 border border-red-100 flex items-center gap-3">
            <AlertTriangle className="w-5 h-5 text-red-600" />
            <span className="text-sm text-red-700">{error}</span>
            <button 
              onClick={() => setError(null)}
              className="ml-auto text-red-600 hover:text-red-700"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        )}
        
        {/* Submit */}
        <Button
          onClick={handleSubmit}
          disabled={submitting || selectedSlots.size === 0}
          className="w-full bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white py-4 rounded-xl text-lg font-semibold"
        >
          {submitting ? (
            <span className="flex items-center gap-2">
              <Loader2 className="w-5 h-5 animate-spin" />
              Zapisywanie...
            </span>
          ) : (
            <span className="flex items-center gap-2">
              <Send className="w-5 h-5" />
              Wyślij moją dostępność
            </span>
          )}
        </Button>
      </main>
    </div>
  );
}

export default ConstraintPortal;
