/**
 * PARTICIPANT PORTAL
 * 
 * Public page for external participants to submit their constraints
 * - Mobile-first design
 * - No login required (token-based access)
 * - Simple questions about availability
 */

import { useState, useEffect } from 'react';
import { 
  Calendar, Clock, Coffee, Check, AlertCircle, Loader2,
  ChevronRight, User, Mic
} from 'lucide-react';

// ============================================================================
// TYPES
// ============================================================================

interface PortalData {
  sessionPlanId: string;
  sessionTitle: string;
  sessionDate: string;
  locationName?: string;
  participant: {
    id: string;
    name: string;
    role: string;
  };
  segments: {
    id: string;
    title: string;
    type: string;
    durationMinutes: number;
    otherParticipants: string[];
  }[];
  existingConstraints: {
    type: string;
    timeValue?: string;
    durationMinutes?: number;
  }[];
  questions: {
    type: string;
    question: string;
    isRequired: boolean;
  }[];
}

interface ConstraintAnswers {
  arrivalTime?: string;
  departureTime?: string;
  maxIdleMinutes?: number;
  notes?: string;
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================

export function ParticipantPortal({ token }: { token: string }) {
  const [portalData, setPortalData] = useState<PortalData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<ConstraintAnswers>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  // ============================================================================
  // LOAD PORTAL DATA
  // ============================================================================

  useEffect(() => {
    // TODO: Enable API call in production
    const USE_MOCK = true;
    
    if (!USE_MOCK) {
      // Production API call
      (async function loadPortal() {
        try {
          const response = await fetch(`/api/plans/portal/${token}`);
          if (!response.ok) {
            throw new Error('Link wygasł lub jest nieprawidłowy');
          }
          const data = await response.json();
          setPortalData(data.data);
          
          // Pre-fill existing answers
          if (data.data.existingConstraints) {
            const existing: ConstraintAnswers = {};
            for (const c of data.data.existingConstraints) {
              if (c.type === 'ARRIVAL_TIME') existing.arrivalTime = c.timeValue;
              if (c.type === 'DEPARTURE_TIME') existing.departureTime = c.timeValue;
              if (c.type === 'MAX_IDLE_TIME') existing.maxIdleMinutes = c.durationMinutes;
            }
            setAnswers(existing);
          }
        } catch (err) {
          setError(err instanceof Error ? err.message : 'Wystąpił błąd');
        } finally {
          setLoading(false);
        }
      })();
      return;
    }
    
    // For demo, use mock data
    setTimeout(() => {
      setPortalData({
        sessionPlanId: 'plan-123',
        sessionTitle: 'Nagranie podcastu "Tech Talk"',
        sessionDate: '2024-01-25',
        locationName: 'Studio Hitro, Warszawa',
        participant: {
          id: 'part-1',
          name: 'Jan Kowalski',
          role: 'GUEST',
        },
        segments: [
          {
            id: 'seg-1',
            title: 'Podcast - główna rozmowa',
            type: 'PODCAST',
            durationMinutes: 45,
            otherParticipants: ['Anna Nowak (Prowadząca)', 'Piotr Wiśniewski'],
          },
          {
            id: 'seg-2',
            title: 'Zdjęcia promocyjne',
            type: 'PHOTO_SESSION',
            durationMinutes: 20,
            otherParticipants: [],
          },
        ],
        existingConstraints: [],
        questions: [
          { type: 'ARRIVAL_TIME', question: 'O której godzinie możesz być na miejscu?', isRequired: true },
          { type: 'DEPARTURE_TIME', question: 'O której musisz wyjść?', isRequired: false },
          { type: 'MAX_IDLE_TIME', question: 'Ile maksymalnie możesz czekać między nagraniami?', isRequired: false },
        ],
      });
      setLoading(false);
    }, 500);
    
  }, [token]);

  // ============================================================================
  // SUBMIT
  // ============================================================================

  const handleSubmit = async () => {
    if (!portalData) return;
    
    setSubmitting(true);
    
    try {
      const response = await fetch(`/api/plans/portal/${token}/constraints`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(answers),
      });
      
      if (!response.ok) throw new Error('Błąd wysyłania');
      
      setSubmitted(true);
    } catch (err) {
      // For demo, just mark as submitted
      setSubmitted(true);
    } finally {
      setSubmitting(false);
    }
  };

  // ============================================================================
  // RENDER: LOADING
  // ============================================================================

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-purple-50 to-white flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-8 h-8 text-purple-600 animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Ładowanie...</p>
        </div>
      </div>
    );
  }

  // ============================================================================
  // RENDER: ERROR
  // ============================================================================

  if (error || !portalData) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-red-50 to-white flex items-center justify-center p-6">
        <div className="text-center max-w-sm">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <h1 className="text-xl font-semibold text-gray-900 mb-2">Link nieprawidłowy</h1>
          <p className="text-gray-600">
            {error || 'Przepraszamy, ten link wygasł lub jest nieprawidłowy. Skontaktuj się z organizatorem.'}
          </p>
        </div>
      </div>
    );
  }

  // ============================================================================
  // RENDER: SUBMITTED
  // ============================================================================

  if (submitted) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-green-50 to-white flex items-center justify-center p-6">
        <div className="text-center max-w-sm">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Check className="w-8 h-8 text-green-600" />
          </div>
          <h1 className="text-xl font-semibold text-gray-900 mb-2">Dziękujemy!</h1>
          <p className="text-gray-600 mb-6">
            Twoje preferencje zostały zapisane. Otrzymasz potwierdzenie harmonogramu na email.
          </p>
          
          <div className="bg-white rounded-xl p-4 shadow-sm border">
            <h2 className="font-medium text-gray-900 mb-2">{portalData.sessionTitle}</h2>
            <div className="flex items-center gap-2 text-sm text-gray-500">
              <Calendar className="w-4 h-4" />
              <span>{new Date(portalData.sessionDate).toLocaleDateString('pl-PL', { 
                weekday: 'long', 
                day: 'numeric', 
                month: 'long' 
              })}</span>
            </div>
            {portalData.locationName && (
              <div className="text-sm text-gray-500 mt-1">
                📍 {portalData.locationName}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // ============================================================================
  // RENDER: MAIN FORM
  // ============================================================================

  const steps = [
    { id: 'welcome', title: 'Powitanie' },
    { id: 'arrival', title: 'Przyjazd' },
    { id: 'departure', title: 'Wyjazd' },
    { id: 'idle', title: 'Oczekiwanie' },
    { id: 'summary', title: 'Podsumowanie' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-purple-50 to-white">
      {/* Header */}
      <header className="bg-white border-b sticky top-0 z-10">
        <div className="max-w-lg mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
                <Mic className="w-4 h-4 text-purple-600" />
              </div>
              <span className="font-semibold text-purple-600">Hitro</span>
            </div>
            <div className="text-sm text-gray-500">
              Krok {step + 1} z {steps.length}
            </div>
          </div>
          
          {/* Progress Bar */}
          <div className="mt-3 h-1 bg-gray-200 rounded-full overflow-hidden">
            <div 
              className="h-full bg-purple-600 transition-all duration-300"
              style={{ width: `${((step + 1) / steps.length) * 100}%` }}
            />
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="max-w-lg mx-auto px-4 py-6">
        {/* Step 0: Welcome */}
        {step === 0 && (
          <div className="space-y-6">
            <div className="text-center">
              <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <User className="w-8 h-8 text-purple-600" />
              </div>
              <h1 className="text-2xl font-bold text-gray-900">
                Cześć, {portalData.participant.name}! 👋
              </h1>
              <p className="text-gray-600 mt-2">
                Jesteś zaproszony/a na nagranie
              </p>
            </div>

            <div className="bg-white rounded-2xl p-5 shadow-sm border">
              <h2 className="font-semibold text-lg text-gray-900">{portalData.sessionTitle}</h2>
              
              <div className="mt-4 space-y-3">
                <div className="flex items-center gap-3 text-gray-600">
                  <Calendar className="w-5 h-5 text-purple-500" />
                  <span>
                    {new Date(portalData.sessionDate).toLocaleDateString('pl-PL', { 
                      weekday: 'long', 
                      day: 'numeric', 
                      month: 'long',
                      year: 'numeric'
                    })}
                  </span>
                </div>
                
                {portalData.locationName && (
                  <div className="flex items-center gap-3 text-gray-600">
                    <span className="text-xl">📍</span>
                    <span>{portalData.locationName}</span>
                  </div>
                )}
              </div>
            </div>

            <div className="bg-purple-50 rounded-xl p-4">
              <h3 className="font-medium text-purple-900 mb-2">Twoje segmenty:</h3>
              <div className="space-y-2">
                {portalData.segments.map(seg => (
                  <div key={seg.id} className="flex items-center justify-between bg-white rounded-lg p-3">
                    <span className="font-medium text-gray-900">{seg.title}</span>
                    <span className="text-sm text-gray-500">{seg.durationMinutes} min</span>
                  </div>
                ))}
              </div>
            </div>

            <p className="text-center text-gray-500 text-sm">
              Potrzebuję kilku informacji, żeby zaplanować optymalny harmonogram 🗓️
            </p>
          </div>
        )}

        {/* Step 1: Arrival Time */}
        {step === 1 && (
          <div className="space-y-6">
            <div className="text-center">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Clock className="w-8 h-8 text-blue-600" />
              </div>
              <h1 className="text-xl font-bold text-gray-900">
                O której możesz być na miejscu?
              </h1>
              <p className="text-gray-600 mt-2">
                Podaj najwcześniejszą godzinę, o której możesz dotrzeć
              </p>
            </div>

            <div className="bg-white rounded-2xl p-6 shadow-sm border">
              <input
                type="time"
                value={answers.arrivalTime || ''}
                onChange={(e) => setAnswers(prev => ({ ...prev, arrivalTime: e.target.value }))}
                className="w-full text-3xl font-semibold text-center py-4 border-2 border-gray-200 rounded-xl focus:border-purple-500 focus:outline-none"
              />
              
              <div className="flex justify-center gap-2 mt-4">
                {['08:00', '09:00', '10:00', '11:00'].map(time => (
                  <button
                    key={time}
                    onClick={() => setAnswers(prev => ({ ...prev, arrivalTime: time }))}
                    className={`
                      px-4 py-2 rounded-full text-sm font-medium transition-colors
                      ${answers.arrivalTime === time 
                        ? 'bg-purple-600 text-white' 
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}
                    `}
                  >
                    {time}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Step 2: Departure Time */}
        {step === 2 && (
          <div className="space-y-6">
            <div className="text-center">
              <div className="w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <ChevronRight className="w-8 h-8 text-amber-600" />
              </div>
              <h1 className="text-xl font-bold text-gray-900">
                O której musisz wyjść?
              </h1>
              <p className="text-gray-600 mt-2">
                Jeśli nie masz ograniczeń, możesz pominąć
              </p>
            </div>

            <div className="bg-white rounded-2xl p-6 shadow-sm border">
              <input
                type="time"
                value={answers.departureTime || ''}
                onChange={(e) => setAnswers(prev => ({ ...prev, departureTime: e.target.value }))}
                className="w-full text-3xl font-semibold text-center py-4 border-2 border-gray-200 rounded-xl focus:border-purple-500 focus:outline-none"
              />
              
              <div className="flex justify-center gap-2 mt-4">
                {['14:00', '16:00', '18:00', '20:00'].map(time => (
                  <button
                    key={time}
                    onClick={() => setAnswers(prev => ({ ...prev, departureTime: time }))}
                    className={`
                      px-4 py-2 rounded-full text-sm font-medium transition-colors
                      ${answers.departureTime === time 
                        ? 'bg-purple-600 text-white' 
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}
                    `}
                  >
                    {time}
                  </button>
                ))}
              </div>
              
              <button
                onClick={() => setAnswers(prev => ({ ...prev, departureTime: undefined }))}
                className="w-full mt-4 text-gray-500 text-sm hover:text-gray-700"
              >
                Nie mam ograniczeń czasowych
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Max Idle Time */}
        {step === 3 && (
          <div className="space-y-6">
            <div className="text-center">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Coffee className="w-8 h-8 text-green-600" />
              </div>
              <h1 className="text-xl font-bold text-gray-900">
                Ile możesz czekać między nagraniami?
              </h1>
              <p className="text-gray-600 mt-2">
                Postaram się zminimalizować Twój czas oczekiwania
              </p>
            </div>

            <div className="bg-white rounded-2xl p-6 shadow-sm border">
              <div className="grid grid-cols-2 gap-3">
                {[
                  { value: 15, label: '15 min', desc: 'Tylko krótka przerwa' },
                  { value: 30, label: '30 min', desc: 'Na kawę' },
                  { value: 60, label: '1 godz.', desc: 'Mam czas' },
                  { value: 120, label: '2+ godz.', desc: 'Bez ograniczeń' },
                ].map(opt => (
                  <button
                    key={opt.value}
                    onClick={() => setAnswers(prev => ({ ...prev, maxIdleMinutes: opt.value }))}
                    className={`
                      p-4 rounded-xl border-2 text-left transition-all
                      ${answers.maxIdleMinutes === opt.value 
                        ? 'border-purple-500 bg-purple-50' 
                        : 'border-gray-200 hover:border-gray-300'}
                    `}
                  >
                    <div className="font-semibold text-gray-900">{opt.label}</div>
                    <div className="text-sm text-gray-500 mt-1">{opt.desc}</div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Step 4: Summary */}
        {step === 4 && (
          <div className="space-y-6">
            <div className="text-center">
              <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Check className="w-8 h-8 text-purple-600" />
              </div>
              <h1 className="text-xl font-bold text-gray-900">
                Sprawdź swoje odpowiedzi
              </h1>
            </div>

            <div className="bg-white rounded-2xl p-5 shadow-sm border space-y-4">
              <div className="flex justify-between items-center py-2 border-b">
                <span className="text-gray-600">Przyjazd od</span>
                <span className="font-semibold text-gray-900">
                  {answers.arrivalTime || '—'}
                </span>
              </div>
              
              <div className="flex justify-between items-center py-2 border-b">
                <span className="text-gray-600">Wyjazd do</span>
                <span className="font-semibold text-gray-900">
                  {answers.departureTime || 'Bez ograniczeń'}
                </span>
              </div>
              
              <div className="flex justify-between items-center py-2">
                <span className="text-gray-600">Max. oczekiwanie</span>
                <span className="font-semibold text-gray-900">
                  {answers.maxIdleMinutes ? `${answers.maxIdleMinutes} min` : 'Nie określono'}
                </span>
              </div>
            </div>

            <div className="bg-purple-50 rounded-xl p-4 text-sm text-purple-800">
              💡 Na podstawie Twoich preferencji przygotuję optymalny harmonogram dnia.
            </div>
          </div>
        )}
      </main>

      {/* Footer Navigation */}
      <footer className="fixed bottom-0 left-0 right-0 bg-white border-t p-4 safe-area-pb">
        <div className="max-w-lg mx-auto flex gap-3">
          {step > 0 && (
            <button
              onClick={() => setStep(s => s - 1)}
              className="flex-1 py-3 px-4 border border-gray-300 rounded-xl text-gray-700 font-medium hover:bg-gray-50"
            >
              Wstecz
            </button>
          )}
          
          {step < steps.length - 1 ? (
            <button
              onClick={() => setStep(s => s + 1)}
              disabled={step === 1 && !answers.arrivalTime}
              className="flex-1 py-3 px-4 bg-purple-600 text-white rounded-xl font-medium hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Dalej
            </button>
          ) : (
            <button
              onClick={handleSubmit}
              disabled={submitting}
              className="flex-1 py-3 px-4 bg-green-600 text-white rounded-xl font-medium hover:bg-green-700 flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>Wysyłam...</span>
                </>
              ) : (
                <>
                  <Check className="w-5 h-5" />
                  <span>Wyślij</span>
                </>
              )}
            </button>
          )}
        </div>
      </footer>
    </div>
  );
}

export default ParticipantPortal;
