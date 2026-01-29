/**
 * CLIENT AUTO-QUOTE FLOW
 * 
 * HITRO Concierge-style, Apple-clean UI for client-facing auto-quote experience.
 * Ultra-minimal input, maximum prediction from SOP Brain.
 * 
 * Flow:
 * 1. IntentCapture - "Describe what you want"
 * 2. SmartQuestions - Max 1-3 high-impact questions
 * 3. DraftComparison - A/B/C variant comparison
 * 4. ScheduleConstraints - Date/time + participant constraints
 * 5. ApproveAndPay - Final summary + payment
 */

import { useState, useCallback, useEffect } from 'react';
import { 
  ArrowLeft, 
  ArrowRight,
  Sparkles,
  Users,
  Calendar,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Loader2,
  Info,
  CreditCard,
  FileText,
  ChevronRight,
  Play,
  Video,
  Mic,
  Scissors,
  Package,
  HelpCircle,
  X,
  Plus,
  AlertCircle,
  RefreshCw,
} from 'lucide-react';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';

// ============================================================================
// TYPES
// ============================================================================

type FlowStep = 'intent' | 'questions' | 'drafts' | 'schedule' | 'approve';

interface Participant {
  id: string;
  name: string;
  email?: string;
  phone?: string;
}

interface QuickTemplate {
  id: string;
  label: string;
  icon: React.ReactNode;
  description: string;
  participants: number;
  deliverables: string[];
}

interface SmartQuestion {
  id: string;
  questionKey: string;
  text: string;
  subtext?: string;
  impactHint: string;
  options: {
    value: string;
    label: string;
    sublabel?: string;
    priceImpact?: 'cheaper' | 'neutral' | 'premium';
  }[];
  isRequired: boolean;
}

interface QuoteDraft {
  id: string;
  variant: 'A' | 'B' | 'C';
  name: string;
  description: string;
  price: number;
  priceRange?: { min: number; max: number };
  deliveryDays: number;
  deliveryRange?: { min: number; max: number };
  confidence: 'HIGH' | 'MEDIUM' | 'LOW';
  confidenceReason?: string;
  deliverables: string[];
  assumptions: { key: string; value: string; canChange: boolean }[];
  isRecommended: boolean;
}

interface SystemInference {
  resolution: string;
  lighting: string;
  audio: string;
  locations: number;
  message: string;
}

// ============================================================================
// QUICK TEMPLATES
// ============================================================================

const QUICK_TEMPLATES: QuickTemplate[] = [
  {
    id: 'podcast-2',
    label: 'Podcast 2 osoby',
    icon: <Mic className="w-5 h-5" />,
    description: 'Rozmowa dwóch osób, profesjonalna jakość audio',
    participants: 2,
    deliverables: ['Pełne nagranie', 'Surowy materiał'],
  },
  {
    id: 'qa-direct',
    label: 'Q&A na wprost',
    icon: <Video className="w-5 h-5" />,
    description: 'Wypowiedź do kamery, idealna na social media',
    participants: 1,
    deliverables: ['Pełne nagranie', 'Podstawowa obróbka'],
  },
  {
    id: 'shorts',
    label: 'Shortsy / rolki',
    icon: <Scissors className="w-5 h-5" />,
    description: 'Materiał pod formaty pionowe',
    participants: 1,
    deliverables: ['10 shortsów', 'Surowy materiał'],
  },
  {
    id: 'explainer',
    label: 'Explainer',
    icon: <Play className="w-5 h-5" />,
    description: 'Film wyjaśniający produkt lub usługę',
    participants: 1,
    deliverables: ['Gotowy film', 'Wersja skrócona'],
  },
];

// ============================================================================
// DELIVERABLE OPTIONS
// ============================================================================

const DELIVERABLE_OPTIONS = [
  { id: 'raw', label: 'Tylko surowy materiał', icon: <Package className="w-4 h-4" /> },
  { id: 'basic', label: 'Podstawowa obróbka', icon: <Video className="w-4 h-4" /> },
  { id: 'shorts', label: 'Pakiet shortsów', icon: <Scissors className="w-4 h-4" /> },
];

// ============================================================================
// COMPONENT
// ============================================================================

interface ClientAutoQuoteFlowProps {
  brandId?: string;
  onComplete: (quoteId: string) => void;
  onCancel: () => void;
}

export function ClientAutoQuoteFlow({ brandId: _brandId, onComplete, onCancel }: ClientAutoQuoteFlowProps) {
  // Flow state
  const [step, setStep] = useState<FlowStep>('intent');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Intent capture
  const [naturalIntent, setNaturalIntent] = useState('');
  const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null);
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [newParticipantName, setNewParticipantName] = useState('');
  const [selectedDeliverables, setSelectedDeliverables] = useState<string[]>(['basic']);
  const [systemInference, setSystemInference] = useState<SystemInference | null>(null);
  
  // Questions
  const [questions, setQuestions] = useState<SmartQuestion[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [questionAnswers, setQuestionAnswers] = useState<Record<string, string>>({});
  
  // Drafts
  const [drafts, setDrafts] = useState<QuoteDraft[]>([]);
  const [selectedDraftId, setSelectedDraftId] = useState<string | null>(null);
  const [showBreakdown, setShowBreakdown] = useState(false);
  
  // Schedule
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [selectedTime, setSelectedTime] = useState<string>('');
  const [holdTimer, setHoldTimer] = useState<number>(0);
  const [scheduleConflict, setScheduleConflict] = useState<string | null>(null);
  
  // ============================================================================
  // EFFECTS
  // ============================================================================
  
  // Update system inference based on input
  useEffect(() => {
    if (naturalIntent || selectedTemplate) {
      setSystemInference({
        resolution: '4K',
        lighting: 'Profesjonalne światło studyjne',
        audio: 'Czysty dźwięk (lavalier + backup)',
        locations: 1,
        message: 'System założy: 4K, światło + czysty dźwięk, 1 lokacja',
      });
    }
  }, [naturalIntent, selectedTemplate]);
  
  // Hold timer countdown
  useEffect(() => {
    if (holdTimer > 0) {
      const interval = setInterval(() => {
        setHoldTimer(prev => Math.max(0, prev - 1));
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [holdTimer]);
  
  // ============================================================================
  // HANDLERS
  // ============================================================================
  
  const handleAddParticipant = useCallback(() => {
    if (!newParticipantName.trim()) return;
    
    setParticipants(prev => [
      ...prev,
      {
        id: `p-${Date.now()}`,
        name: newParticipantName.trim(),
      },
    ]);
    setNewParticipantName('');
  }, [newParticipantName]);
  
  const handleRemoveParticipant = useCallback((id: string) => {
    setParticipants(prev => prev.filter(p => p.id !== id));
  }, []);
  
  const handleToggleDeliverable = useCallback((id: string) => {
    setSelectedDeliverables(prev =>
      prev.includes(id) ? prev.filter(d => d !== id) : [...prev, id]
    );
  }, []);
  
  const handleCalculateEstimate = async () => {
    setLoading(true);
    setError(null);
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // Generate mock questions
      setQuestions([
        {
          id: 'q1',
          questionKey: 'location',
          text: 'Gdzie ma odbyć się nagranie?',
          subtext: 'To najbardziej wpływa na cenę i harmonogram',
          impactHint: 'Lokalizacja decyduje o logistyce i czasie przygotowania',
          options: [
            { value: 'client', label: 'U mnie w firmie', sublabel: 'Przyjedziemy do Ciebie', priceImpact: 'cheaper' },
            { value: 'studio', label: 'Studio HITRO', sublabel: 'Pełne wyposażenie na miejscu', priceImpact: 'neutral' },
            { value: 'tbd', label: 'Jeszcze nie wiem', sublabel: 'Ustalimy później', priceImpact: 'neutral' },
          ],
          isRequired: true,
        },
        {
          id: 'q2',
          questionKey: 'same_day',
          text: 'Czy wszystko tego samego dnia?',
          impactHint: 'Rozbicie na 2 dni może zmienić koszt',
          options: [
            { value: 'yes', label: 'Tak, jeden dzień', sublabel: 'Intensywny, ale szybszy' },
            { value: 'split', label: 'Możemy rozdzielić', sublabel: 'Więcej czasu, mniej stresu' },
          ],
          isRequired: false,
        },
        {
          id: 'q3',
          questionKey: 'shorts',
          text: 'Ile shortsów potrzebujesz?',
          impactHint: 'Więcej shortsów = więcej wartości z nagrania',
          options: [
            { value: 'none', label: 'Nie potrzebuję' },
            { value: '10', label: '10 shortsów', priceImpact: 'neutral' },
            { value: '30', label: '30 shortsów', priceImpact: 'premium' },
            { value: '50', label: '50 shortsów', priceImpact: 'premium' },
          ],
          isRequired: false,
        },
      ]);
      
      setStep('questions');
    } catch (e) {
      setError('Nie udało się policzyć wyceny. Spróbuj ponownie.');
    } finally {
      setLoading(false);
    }
  };
  
  const handleAnswerQuestion = (questionId: string, answer: string) => {
    setQuestionAnswers(prev => ({ ...prev, [questionId]: answer }));
  };
  
  const handleNextQuestion = async () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    } else {
      // All questions answered, generate drafts
      setLoading(true);
      
      try {
        await new Promise(resolve => setTimeout(resolve, 1200));
        
        const participantCount = participants.length || 1;
        const basePrice = 450 * participantCount;
        
        setDrafts([
          {
            id: 'draft-a',
            variant: 'A',
            name: 'Budget',
            description: 'Optymalizacja kosztów, standardowy sprzęt i czas realizacji',
            price: Math.round(basePrice * 0.85),
            deliveryDays: 7,
            confidence: 'HIGH',
            deliverables: ['Surowy materiał 4K', 'Nagrania audio'],
            assumptions: [
              { key: 'location', value: '1 lokacja', canChange: true },
              { key: 'day', value: '1 dzień', canChange: true },
              { key: 'hours', value: 'Standard hours', canChange: false },
            ],
            isRecommended: false,
          },
          {
            id: 'draft-b',
            variant: 'B',
            name: 'Rekomendowany',
            description: 'Najlepsza wartość — profesjonalna jakość, priorytetowa realizacja',
            price: Math.round(basePrice * 1.0),
            deliveryDays: 5,
            confidence: 'HIGH',
            deliverables: ['Pełny materiał 4K', 'Nagrania audio', 'Podstawowa obróbka', '5 shortsów'],
            assumptions: [
              { key: 'location', value: '1 lokacja', canChange: true },
              { key: 'day', value: '1 dzień', canChange: true },
              { key: 'hours', value: 'Standard hours', canChange: false },
            ],
            isRecommended: true,
          },
          {
            id: 'draft-c',
            variant: 'C',
            name: 'Premium',
            description: 'Pełna obsługa, sprzęt premium, ekspresowa dostawa',
            price: Math.round(basePrice * 1.35),
            priceRange: questionAnswers['location'] === 'tbd' ? {
              min: Math.round(basePrice * 1.2),
              max: Math.round(basePrice * 1.5),
            } : undefined,
            deliveryDays: 3,
            confidence: questionAnswers['location'] === 'tbd' ? 'MEDIUM' : 'HIGH',
            confidenceReason: questionAnswers['location'] === 'tbd' 
              ? 'Największa niepewność: lokalizacja' 
              : undefined,
            deliverables: ['Pełny materiał 4K', 'Nagrania audio', 'Pełna postprodukcja', '15 shortsów', 'Wersje social media'],
            assumptions: [
              { key: 'location', value: '1 lokacja', canChange: true },
              { key: 'day', value: '1 dzień', canChange: true },
              { key: 'hours', value: 'Priority hours', canChange: false },
            ],
            isRecommended: false,
          },
        ]);
        
        setSelectedDraftId('draft-b');
        setStep('drafts');
      } finally {
        setLoading(false);
      }
    }
  };
  
  const handleSelectDraft = (draftId: string) => {
    setSelectedDraftId(draftId);
  };
  
  const handleProceedToSchedule = () => {
    setHoldTimer(30 * 60); // 30 minutes hold
    setStep('schedule');
  };
  
  const handleConfirmSchedule = () => {
    if (!selectedDate || !selectedTime) {
      setScheduleConflict('Wybierz datę i godzinę');
      return;
    }
    setStep('approve');
  };
  
  const handleApproveAndPay = async () => {
    setLoading(true);
    
    try {
      await new Promise(resolve => setTimeout(resolve, 1500));
      onComplete(`quote-${Date.now()}`);
    } finally {
      setLoading(false);
    }
  };
  
  // ============================================================================
  // RENDER HELPERS
  // ============================================================================
  
  const currentQuestion = questions[currentQuestionIndex];
  const selectedDraft = drafts.find(d => d.id === selectedDraftId);
  
  const getConfidenceDisplay = (confidence: 'HIGH' | 'MEDIUM' | 'LOW') => {
    switch (confidence) {
      case 'HIGH':
        return { color: 'text-green-600', bg: 'bg-green-100', label: 'Wysoka pewność' };
      case 'MEDIUM':
        return { color: 'text-amber-600', bg: 'bg-amber-100', label: 'Średnia pewność' };
      case 'LOW':
        return { color: 'text-red-600', bg: 'bg-red-100', label: 'Niska pewność' };
    }
  };
  
  const formatHoldTimer = () => {
    const minutes = Math.floor(holdTimer / 60);
    const seconds = holdTimer % 60;
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };
  
  // ============================================================================
  // RENDER
  // ============================================================================
  
  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-lg border-b border-gray-100 sticky top-0 z-50">
        <div className="max-w-3xl mx-auto px-4 py-4 flex items-center justify-between">
          <button
            onClick={onCancel}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            <span className="text-sm font-medium">Wróć</span>
          </button>
          
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-purple-600" />
            <span className="font-semibold text-gray-900">Auto-Quote</span>
          </div>
          
          <div className="w-20" /> {/* Spacer */}
        </div>
        
        {/* Progress bar */}
        <div className="h-1 bg-gray-100">
          <div 
            className="h-full bg-gradient-to-r from-purple-500 to-indigo-500 transition-all duration-500"
            style={{ 
              width: step === 'intent' ? '20%' : 
                     step === 'questions' ? '40%' : 
                     step === 'drafts' ? '60%' : 
                     step === 'schedule' ? '80%' : '100%' 
            }}
          />
        </div>
      </header>
      
      <main className="max-w-3xl mx-auto px-4 py-8">
        {/* ================================================================= */}
        {/* STEP 1: INTENT CAPTURE */}
        {/* ================================================================= */}
        {step === 'intent' && (
          <div className="space-y-8">
            {/* Hero */}
            <div className="text-center space-y-3">
              <h1 className="text-3xl font-bold text-gray-900 tracking-tight">
                Powiedz, co chcesz zrobić.
              </h1>
              <p className="text-lg text-gray-600">
                My policzymy resztę.
              </p>
            </div>
            
            {/* Natural intent input */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <textarea
                value={naturalIntent}
                onChange={e => setNaturalIntent(e.target.value)}
                placeholder="Nagrajemy 2 podcasty + 2 ujęcia Q&A dla naszego CEO..."
                className="w-full h-32 text-lg text-gray-900 placeholder:text-gray-400 resize-none border-0 focus:ring-0 p-0"
              />
            </div>
            
            {/* Quick templates */}
            <div className="space-y-3">
              <p className="text-sm text-gray-500 text-center">lub wybierz szablon:</p>
              <div className="grid grid-cols-2 gap-3">
                {QUICK_TEMPLATES.map(template => (
                  <button
                    key={template.id}
                    onClick={() => setSelectedTemplate(template.id)}
                    className={`p-4 rounded-xl border-2 text-left transition-all ${
                      selectedTemplate === template.id
                        ? 'border-purple-500 bg-purple-50'
                        : 'border-gray-100 bg-white hover:border-gray-200'
                    }`}
                  >
                    <div className="flex items-center gap-3 mb-2">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                        selectedTemplate === template.id ? 'bg-purple-100 text-purple-600' : 'bg-gray-100 text-gray-600'
                      }`}>
                        {template.icon}
                      </div>
                      <span className="font-medium text-gray-900">{template.label}</span>
                    </div>
                    <p className="text-sm text-gray-500">{template.description}</p>
                  </button>
                ))}
              </div>
            </div>
            
            {/* Participants */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-4">
              <div className="flex items-center gap-2">
                <Users className="w-5 h-5 text-gray-400" />
                <span className="font-medium text-gray-900">Kogo nagrywamy?</span>
              </div>
              
              {participants.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {participants.map(p => (
                    <div 
                      key={p.id}
                      className="flex items-center gap-2 px-3 py-1.5 bg-gray-100 rounded-full"
                    >
                      <span className="text-sm font-medium text-gray-700">{p.name}</span>
                      <button
                        onClick={() => handleRemoveParticipant(p.id)}
                        className="text-gray-400 hover:text-gray-600"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
              
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newParticipantName}
                  onChange={e => setNewParticipantName(e.target.value)}
                  onKeyPress={e => e.key === 'Enter' && handleAddParticipant()}
                  placeholder="Dodaj osobę..."
                  className="flex-1 px-4 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                />
                <button
                  onClick={handleAddParticipant}
                  disabled={!newParticipantName.trim()}
                  className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Plus className="w-5 h-5" />
                </button>
              </div>
            </div>
            
            {/* Deliverables */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-4">
              <span className="font-medium text-gray-900">Co dostarczyć?</span>
              <div className="space-y-2">
                {DELIVERABLE_OPTIONS.map(opt => (
                  <button
                    key={opt.id}
                    onClick={() => handleToggleDeliverable(opt.id)}
                    className={`w-full flex items-center gap-3 p-4 rounded-xl border-2 transition-all ${
                      selectedDeliverables.includes(opt.id)
                        ? 'border-purple-500 bg-purple-50'
                        : 'border-gray-100 hover:border-gray-200'
                    }`}
                  >
                    <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${
                      selectedDeliverables.includes(opt.id)
                        ? 'border-purple-500 bg-purple-500'
                        : 'border-gray-300'
                    }`}>
                      {selectedDeliverables.includes(opt.id) && (
                        <CheckCircle2 className="w-4 h-4 text-white" />
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      {opt.icon}
                      <span className="font-medium text-gray-900">{opt.label}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
            
            {/* System inference preview */}
            {systemInference && (
              <div className="bg-gray-50 rounded-xl p-4 border border-gray-100">
                <div className="flex items-start gap-3">
                  <Info className="w-5 h-5 text-gray-400 mt-0.5" />
                  <div>
                    <p className="text-sm text-gray-600">{systemInference.message}</p>
                    <button className="text-sm text-purple-600 font-medium mt-1 hover:underline">
                      Zmień ustawienia →
                    </button>
                  </div>
                </div>
              </div>
            )}
            
            {/* Error */}
            {error && (
              <div className="bg-red-50 rounded-xl p-4 border border-red-100 flex items-center gap-3">
                <AlertCircle className="w-5 h-5 text-red-600" />
                <span className="text-sm text-red-700">{error}</span>
                <button 
                  onClick={() => setError(null)}
                  className="ml-auto text-red-600 hover:text-red-700"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            )}
            
            {/* CTA */}
            <div className="space-y-3">
              <Button
                onClick={handleCalculateEstimate}
                disabled={loading || (!naturalIntent && !selectedTemplate)}
                className="w-full bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white py-4 rounded-xl text-lg font-semibold"
              >
                {loading ? (
                  <span className="flex items-center gap-2">
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Liczymy...
                  </span>
                ) : (
                  <span className="flex items-center gap-2">
                    <Sparkles className="w-5 h-5" />
                    Policz wycenę
                  </span>
                )}
              </Button>
              <p className="text-center text-sm text-gray-500">
                Zadamy maks. 3 pytania, jeśli będą potrzebne.
              </p>
            </div>
          </div>
        )}
        
        {/* ================================================================= */}
        {/* STEP 2: SMART QUESTIONS */}
        {/* ================================================================= */}
        {step === 'questions' && currentQuestion && (
          <div className="space-y-8">
            {/* Question counter */}
            <div className="flex items-center justify-center gap-2">
              {questions.map((q, i) => (
                <div
                  key={q.id}
                  className={`w-2 h-2 rounded-full transition-all ${
                    i === currentQuestionIndex
                      ? 'w-8 bg-purple-600'
                      : i < currentQuestionIndex
                      ? 'bg-purple-300'
                      : 'bg-gray-200'
                  }`}
                />
              ))}
            </div>
            
            {/* Question card */}
            <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-8 space-y-6">
              <div className="space-y-2">
                <h2 className="text-2xl font-bold text-gray-900">{currentQuestion.text}</h2>
                {currentQuestion.subtext && (
                  <p className="text-gray-600">{currentQuestion.subtext}</p>
                )}
              </div>
              
              {/* Impact hint */}
              <div className="flex items-center gap-2 text-sm text-purple-600 bg-purple-50 px-3 py-2 rounded-lg">
                <Sparkles className="w-4 h-4" />
                {currentQuestion.impactHint}
              </div>
              
              {/* Options */}
              <div className="space-y-3">
                {currentQuestion.options.map(option => (
                  <button
                    key={option.value}
                    onClick={() => handleAnswerQuestion(currentQuestion.id, option.value)}
                    className={`w-full p-4 rounded-xl border-2 text-left transition-all ${
                      questionAnswers[currentQuestion.id] === option.value
                        ? 'border-purple-500 bg-purple-50'
                        : 'border-gray-100 hover:border-gray-200'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="font-medium text-gray-900">{option.label}</span>
                        {option.sublabel && (
                          <p className="text-sm text-gray-500 mt-0.5">{option.sublabel}</p>
                        )}
                      </div>
                      {option.priceImpact && (
                        <Badge className={`text-xs ${
                          option.priceImpact === 'cheaper' ? 'bg-green-100 text-green-700' :
                          option.priceImpact === 'premium' ? 'bg-amber-100 text-amber-700' :
                          'bg-gray-100 text-gray-700'
                        }`}>
                          {option.priceImpact === 'cheaper' ? 'Taniej' :
                           option.priceImpact === 'premium' ? 'Premium' : ''}
                        </Badge>
                      )}
                    </div>
                  </button>
                ))}
              </div>
            </div>
            
            {/* Navigation */}
            <div className="flex justify-between">
              <Button
                variant="outline"
                onClick={() => {
                  if (currentQuestionIndex > 0) {
                    setCurrentQuestionIndex(prev => prev - 1);
                  } else {
                    setStep('intent');
                  }
                }}
                className="px-6"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Wstecz
              </Button>
              <Button
                onClick={handleNextQuestion}
                disabled={loading || (currentQuestion.isRequired && !questionAnswers[currentQuestion.id])}
                className="bg-purple-600 hover:bg-purple-700 text-white px-6"
              >
                {loading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : currentQuestionIndex < questions.length - 1 ? (
                  <>
                    Dalej
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </>
                ) : (
                  <>
                    Zobacz wyceny
                    <Sparkles className="w-4 h-4 ml-2" />
                  </>
                )}
              </Button>
            </div>
          </div>
        )}
        
        {/* ================================================================= */}
        {/* STEP 3: DRAFT COMPARISON */}
        {/* ================================================================= */}
        {step === 'drafts' && (
          <div className="space-y-6">
            <div className="text-center space-y-2">
              <h1 className="text-2xl font-bold text-gray-900">Wybierz wariant</h1>
              <p className="text-gray-600">3 opcje dopasowane do Twoich potrzeb</p>
            </div>
            
            {/* Draft cards */}
            <div className="grid gap-4 md:grid-cols-3">
              {drafts.map(draft => {
                const conf = getConfidenceDisplay(draft.confidence);
                const isSelected = selectedDraftId === draft.id;
                
                return (
                  <button
                    key={draft.id}
                    onClick={() => handleSelectDraft(draft.id)}
                    className={`relative p-6 rounded-2xl border-2 text-left transition-all ${
                      isSelected
                        ? 'border-purple-500 bg-purple-50 ring-4 ring-purple-100'
                        : 'border-gray-100 bg-white hover:border-gray-200'
                    }`}
                  >
                    {/* Recommended badge */}
                    {draft.isRecommended && (
                      <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                        <Badge className="bg-purple-600 text-white text-xs px-3 py-1">
                          Rekomendowany
                        </Badge>
                      </div>
                    )}
                    
                    {/* Header */}
                    <div className="mb-4">
                      <span className="text-sm font-medium text-gray-500">Wariant {draft.variant}</span>
                      <h3 className="text-xl font-bold text-gray-900">{draft.name}</h3>
                    </div>
                    
                    {/* Price */}
                    <div className="mb-4">
                      <div className="text-3xl font-bold text-gray-900">
                        {draft.priceRange ? (
                          <>{draft.priceRange.min.toLocaleString()} – {draft.priceRange.max.toLocaleString()} zł</>
                        ) : (
                          <>{draft.price.toLocaleString()} zł</>
                        )}
                      </div>
                      
                      {/* Confidence pill */}
                      <div className="flex items-center gap-2 mt-2">
                        <Badge className={`${conf.bg} ${conf.color} text-xs`}>
                          {conf.label}
                        </Badge>
                        {draft.confidenceReason && (
                          <span className="text-xs text-gray-500">{draft.confidenceReason}</span>
                        )}
                      </div>
                    </div>
                    
                    {/* Delivery */}
                    <div className="flex items-center gap-2 text-sm text-gray-600 mb-4">
                      <Clock className="w-4 h-4" />
                      Realizacja: {draft.deliveryDays} dni
                    </div>
                    
                    {/* Deliverables */}
                    <div className="space-y-2">
                      {draft.deliverables.slice(0, 4).map((d, i) => (
                        <div key={i} className="flex items-center gap-2 text-sm">
                          <CheckCircle2 className="w-4 h-4 text-green-500 flex-shrink-0" />
                          <span className="text-gray-700">{d}</span>
                        </div>
                      ))}
                      {draft.deliverables.length > 4 && (
                        <span className="text-sm text-gray-500">
                          +{draft.deliverables.length - 4} więcej
                        </span>
                      )}
                    </div>
                    
                    {/* Assumptions chips */}
                    <div className="flex flex-wrap gap-1 mt-4 pt-4 border-t border-gray-100">
                      {draft.assumptions.map((a, i) => (
                        <span
                          key={i}
                          className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full"
                        >
                          {a.value}
                        </span>
                      ))}
                    </div>
                  </button>
                );
              })}
            </div>
            
            {/* Cost breakdown link */}
            {selectedDraft && (
              <button
                onClick={() => setShowBreakdown(!showBreakdown)}
                className="w-full flex items-center justify-center gap-2 text-purple-600 hover:text-purple-700 py-3"
              >
                <FileText className="w-4 h-4" />
                <span className="font-medium">Zobacz szczegóły wyceny</span>
                <ChevronRight className={`w-4 h-4 transition-transform ${showBreakdown ? 'rotate-90' : ''}`} />
              </button>
            )}
            
            {/* Breakdown drawer */}
            {showBreakdown && selectedDraft && (
              <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-4">
                <h3 className="font-semibold text-gray-900">Rozbicie kosztów</h3>
                <div className="space-y-3">
                  <div className="flex justify-between py-2 border-b border-gray-100">
                    <span className="text-gray-600">Produkcja bazowa</span>
                    <span className="font-medium">{Math.round(selectedDraft.price * 0.6).toLocaleString()} zł</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-gray-100">
                    <span className="text-gray-600">Postprodukcja</span>
                    <span className="font-medium">{Math.round(selectedDraft.price * 0.25).toLocaleString()} zł</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-gray-100">
                    <span className="text-gray-600">Logistyka</span>
                    <span className="font-medium">{Math.round(selectedDraft.price * 0.15).toLocaleString()} zł</span>
                  </div>
                  <div className="flex justify-between py-3 font-semibold">
                    <span>Suma</span>
                    <span>{selectedDraft.price.toLocaleString()} zł</span>
                  </div>
                </div>
                
                {/* Cost drivers */}
                <div className="pt-4 border-t border-gray-200">
                  <h4 className="text-sm font-medium text-gray-700 mb-2">Co może zmienić cenę:</h4>
                  <div className="flex flex-wrap gap-2">
                    <Badge className="bg-amber-100 text-amber-700 text-xs">Dodatkowy dzień +30%</Badge>
                    <Badge className="bg-amber-100 text-amber-700 text-xs">Druga lokacja +20%</Badge>
                    <Badge className="bg-amber-100 text-amber-700 text-xs">Nadgodziny +50 zł/h</Badge>
                  </div>
                </div>
              </div>
            )}
            
            {/* Next best action */}
            {selectedDraft && selectedDraft.confidence !== 'HIGH' && (
              <div className="bg-amber-50 rounded-xl p-4 border border-amber-100 flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-amber-600 mt-0.5" />
                <div>
                  <p className="font-medium text-amber-800">Finalna cena po potwierdzeniu lokalizacji</p>
                  <button className="text-sm text-amber-700 font-medium mt-1 hover:underline">
                    Dodaj lokację firmy →
                  </button>
                </div>
              </div>
            )}
            
            {/* CTAs */}
            <div className="space-y-3">
              <Button
                onClick={handleProceedToSchedule}
                disabled={!selectedDraftId}
                className="w-full bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white py-4 rounded-xl text-lg font-semibold"
              >
                Wybieram ten wariant
              </Button>
              
              <div className="flex gap-3">
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={() => {/* TODO: Mix modal */}}
                >
                  Poproś o miks
                </Button>
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={() => {/* TODO: Trust PM flow */}}
                >
                  Zaufaj producentowi
                </Button>
              </div>
            </div>
          </div>
        )}
        
        {/* ================================================================= */}
        {/* STEP 4: SCHEDULE & CONSTRAINTS */}
        {/* ================================================================= */}
        {step === 'schedule' && (
          <div className="space-y-6">
            <div className="text-center space-y-2">
              <h1 className="text-2xl font-bold text-gray-900">Wybierz termin</h1>
              <p className="text-gray-600">System sprawdzi dostępność i ewentualne konflikty</p>
            </div>
            
            {/* Hold timer */}
            {holdTimer > 0 && (
              <div className="bg-purple-50 rounded-xl p-4 border border-purple-100 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Clock className="w-5 h-5 text-purple-600" />
                  <span className="text-purple-800">Termin rezerwowany przez</span>
                </div>
                <span className="font-mono font-bold text-purple-600">{formatHoldTimer()}</span>
              </div>
            )}
            
            {/* Date picker */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-4">
              <div className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-gray-400" />
                <span className="font-medium text-gray-900">Data realizacji</span>
              </div>
              <input
                type="date"
                value={selectedDate}
                onChange={e => setSelectedDate(e.target.value)}
                min={new Date().toISOString().split('T')[0]}
                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
              />
            </div>
            
            {/* Time picker */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-4">
              <div className="flex items-center gap-2">
                <Clock className="w-5 h-5 text-gray-400" />
                <span className="font-medium text-gray-900">Preferowana godzina</span>
              </div>
              <div className="grid grid-cols-4 gap-2">
                {['09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00'].map(time => (
                  <button
                    key={time}
                    onClick={() => setSelectedTime(time)}
                    className={`py-3 rounded-lg border-2 font-medium transition-all ${
                      selectedTime === time
                        ? 'border-purple-500 bg-purple-50 text-purple-700'
                        : 'border-gray-100 hover:border-gray-200'
                    }`}
                  >
                    {time}
                  </button>
                ))}
              </div>
            </div>
            
            {/* Participant constraints */}
            {participants.length > 0 && (
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Users className="w-5 h-5 text-gray-400" />
                    <span className="font-medium text-gray-900">Dostępność uczestników</span>
                  </div>
                  <button className="text-sm text-purple-600 font-medium hover:underline">
                    Wyślij link do osoby
                  </button>
                </div>
                
                <div className="space-y-2">
                  {participants.map(p => (
                    <div key={p.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <span className="font-medium text-gray-900">{p.name}</span>
                      <Badge className="bg-amber-100 text-amber-700 text-xs">Oczekuje na potwierdzenie</Badge>
                    </div>
                  ))}
                </div>
              </div>
            )}
            
            {/* Risk scanner */}
            {scheduleConflict && (
              <div className="bg-amber-50 rounded-xl p-4 border border-amber-100 space-y-3">
                <div className="flex items-start gap-3">
                  <AlertTriangle className="w-5 h-5 text-amber-600 mt-0.5" />
                  <div>
                    <p className="font-medium text-amber-800">{scheduleConflict}</p>
                    <p className="text-sm text-amber-700 mt-1">System proponuje alternatywne opcje</p>
                  </div>
                </div>
                <Button
                  variant="outline"
                  className="w-full border-amber-300 text-amber-700 hover:bg-amber-100"
                  onClick={() => setScheduleConflict(null)}
                >
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Zobacz propozycje harmonogramu
                </Button>
              </div>
            )}
            
            {/* Navigation */}
            <div className="flex justify-between">
              <Button
                variant="outline"
                onClick={() => setStep('drafts')}
                className="px-6"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Wstecz
              </Button>
              <Button
                onClick={handleConfirmSchedule}
                className="bg-purple-600 hover:bg-purple-700 text-white px-6"
              >
                Potwierdź termin
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </div>
          </div>
        )}
        
        {/* ================================================================= */}
        {/* STEP 5: APPROVE & PAY */}
        {/* ================================================================= */}
        {step === 'approve' && selectedDraft && (
          <div className="space-y-6">
            <div className="text-center space-y-2">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle2 className="w-8 h-8 text-green-600" />
              </div>
              <h1 className="text-2xl font-bold text-gray-900">Prawie gotowe!</h1>
              <p className="text-gray-600">Sprawdź podsumowanie i zatwierdź produkcję</p>
            </div>
            
            {/* Summary card */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-4">
              <h2 className="font-semibold text-gray-900">Podsumowanie zamówienia</h2>
              
              <div className="space-y-3">
                <div className="flex justify-between py-2 border-b border-gray-100">
                  <span className="text-gray-600">Wariant</span>
                  <span className="font-medium">{selectedDraft.name}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-gray-100">
                  <span className="text-gray-600">Termin</span>
                  <span className="font-medium">{selectedDate} o {selectedTime}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-gray-100">
                  <span className="text-gray-600">Uczestnicy</span>
                  <span className="font-medium">{participants.length || 1} osób</span>
                </div>
                <div className="flex justify-between py-3 text-lg font-semibold">
                  <span>Do zapłaty</span>
                  <span className="text-purple-600">{selectedDraft.price.toLocaleString()} zł</span>
                </div>
              </div>
            </div>
            
            {/* Deliverables */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-4">
              <h2 className="font-semibold text-gray-900">Co otrzymasz</h2>
              <div className="space-y-2">
                {selectedDraft.deliverables.map((d, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <CheckCircle2 className="w-5 h-5 text-green-500" />
                    <span className="text-gray-700">{d}</span>
                  </div>
                ))}
              </div>
            </div>
            
            {/* Assumptions ledger */}
            <div className="bg-gray-50 rounded-xl p-4">
              <div className="flex items-start gap-3">
                <Info className="w-5 h-5 text-gray-400 mt-0.5" />
                <div>
                  <p className="text-sm text-gray-600">
                    <span className="font-medium">Założenia:</span>{' '}
                    {selectedDraft.assumptions.map(a => a.value).join(' / ')}
                  </p>
                </div>
              </div>
            </div>
            
            {/* Change order policy */}
            <div className="bg-blue-50 rounded-xl p-4 border border-blue-100">
              <div className="flex items-start gap-3">
                <HelpCircle className="w-5 h-5 text-blue-600 mt-0.5" />
                <p className="text-sm text-blue-800">
                  <span className="font-medium">Polityka zmian:</span> Każda dopłata wymaga Twojej akceptacji. 
                  Bez niespodzianek.
                </p>
              </div>
            </div>
            
            {/* Payment CTAs */}
            <div className="space-y-3">
              <Button
                onClick={handleApproveAndPay}
                disabled={loading}
                className="w-full bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white py-4 rounded-xl text-lg font-semibold"
              >
                {loading ? (
                  <span className="flex items-center gap-2">
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Przetwarzanie...
                  </span>
                ) : (
                  <span className="flex items-center gap-2">
                    <CreditCard className="w-5 h-5" />
                    Zapłać teraz
                  </span>
                )}
              </Button>
              
              <Button
                variant="outline"
                className="w-full"
                onClick={() => {/* TODO: Invoice flow */}}
              >
                <FileText className="w-4 h-4 mr-2" />
                Faktura z 14-dniowym terminem
              </Button>
            </div>
            
            {/* Back button */}
            <Button
              variant="ghost"
              onClick={() => setStep('schedule')}
              className="w-full text-gray-600"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Zmień termin
            </Button>
          </div>
        )}
      </main>
    </div>
  );
}

export default ClientAutoQuoteFlow;
