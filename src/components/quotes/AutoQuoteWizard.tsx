/**
 * AUTO-QUOTE WIZARD
 * 
 * PM-facing wizard that:
 * 1. Collects initial project details
 * 2. Shows smart follow-up questions
 * 3. Displays A/B/C quote drafts
 * 4. Allows PM approval before sending
 */

import { useState } from 'react';
import { 
  ArrowLeft, 
  ArrowRight,
  Sparkles,
  HelpCircle,
  CheckCircle2,
  AlertTriangle,
  Clock,
  DollarSign,
  Zap,
  Award,
  Send,
  Loader2,
  Info,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';

// ============================================================================
// TYPES
// ============================================================================

interface SmartQuestion {
  id: string;
  questionKey: string;
  questionText: {
    pl: string;
    en: string;
  };
  answerType: 'single_choice' | 'multi_choice' | 'time' | 'number' | 'text' | 'date';
  options?: {
    value: string;
    label: { pl: string; en: string };
    priceModifier?: number;
  }[];
  impactScore: number;
  affectsField: string;
  isRequired: boolean;
  priceImpact?: {
    description: string;
    direction: 'increase' | 'decrease' | 'both';
  };
}

interface AnsweredQuestion {
  questionId: string;
  questionKey: string;
  answer: string | string[] | number;
  answeredAt: string;
}

interface QuoteDraftSummary {
  id: string;
  variant: 'A' | 'B' | 'C';
  variantLabel: string;
  totalPrice: number;
  priceRange?: { min: number; max: number };
  deliveryDays: number;
  confidence: 'HIGH' | 'MEDIUM' | 'LOW';
  isRecommended: boolean;
  highlights: string[];
}

interface AutoQuoteResponse {
  sessionId: string;
  status: 'draft' | 'pending_approval' | 'approved' | 'sent' | 'expired';
  drafts: QuoteDraftSummary[];
  recommendedDraftId: string;
  pendingQuestions: SmartQuestion[];
  answeredQuestions: AnsweredQuestion[];
  overallConfidence: 'HIGH' | 'MEDIUM' | 'LOW';
  canSendToClient: boolean;
  requiresMoreInfo: boolean;
}

// ============================================================================
// JOB TYPES
// ============================================================================

const JOB_TYPES = [
  { value: 'qa_4k', label: 'Q&A / Interview 4K', icon: '🎬' },
  { value: 'podcast', label: 'Podcast', icon: '🎙️' },
  { value: 'photo_session', label: 'Sesja zdjęciowa', icon: '📸' },
  { value: 'video_production', label: 'Produkcja wideo', icon: '🎥' },
  { value: 'corporate_interview', label: 'Wywiad korporacyjny', icon: '🏢' },
  { value: 'event_coverage', label: 'Relacja z eventu', icon: '🎉' },
  { value: 'custom', label: 'Inne', icon: '✨' },
];

const SEGMENT_TYPES = [
  { value: 'interview', label: 'Wywiad' },
  { value: 'testimonial', label: 'Testimonial' },
  { value: 'product_demo', label: 'Demo produktu' },
  { value: 'qa_session', label: 'Q&A' },
  { value: 'panel', label: 'Panel dyskusyjny' },
  { value: 'training', label: 'Szkolenie' },
];

// ============================================================================
// COMPONENT
// ============================================================================

interface AutoQuoteWizardProps {
  onBack: () => void;
  onComplete: (sessionId: string) => void;
}

export function AutoQuoteWizard({ onBack, onComplete }: AutoQuoteWizardProps) {
  // Wizard step
  const [step, setStep] = useState<'input' | 'questions' | 'drafts' | 'approve'>('input');
  
  // Form state
  const [projectName, setProjectName] = useState('');
  const [jobType, setJobType] = useState('');
  const [participantCount, setParticipantCount] = useState(1);
  const [segmentTypes, setSegmentTypes] = useState<string[]>([]);
  // locationType used in mock session creation
  const [locationType] = useState<'studio' | 'client_location' | 'outdoor' | 'tbd'>('tbd');
  const [preferredDate, setPreferredDate] = useState('');
  const [isRush, setIsRush] = useState(false);
  
  // API state
  const [loading, setLoading] = useState(false);
  const [session, setSession] = useState<AutoQuoteResponse | null>(null);
  const [selectedDraftId, setSelectedDraftId] = useState<string | null>(null);
  
  // Question answers
  const [questionAnswers, setQuestionAnswers] = useState<Record<string, string | string[]>>({});
  
  // ============================================================================
  // HANDLERS
  // ============================================================================
  
  const handleCreateSession = async () => {
    if (!projectName || !jobType) {
      alert('Proszę uzupełnić wszystkie wymagane pola');
      return;
    }
    
    setLoading(true);
    
    try {
      // In MVP: simulate API call
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // Mock response
      const mockSession: AutoQuoteResponse = {
        sessionId: `session-${Date.now()}`,
        status: 'draft',
        drafts: [
          {
            id: 'draft-a',
            variant: 'A',
            variantLabel: 'Budget',
            totalPrice: calculateMockPrice(0.85),
            deliveryDays: 7,
            confidence: 'HIGH',
            isRecommended: false,
            highlights: ['Najniższa cena', 'Standardowa dostawa'],
          },
          {
            id: 'draft-b',
            variant: 'B',
            variantLabel: 'Recommended',
            totalPrice: calculateMockPrice(1.0),
            deliveryDays: 5,
            confidence: 'HIGH',
            isRecommended: true,
            highlights: ['Rekomendowany', 'Najlepsza wartość', 'Wszystkie dodatki'],
          },
          {
            id: 'draft-c',
            variant: 'C',
            variantLabel: 'Premium',
            totalPrice: calculateMockPrice(1.35),
            deliveryDays: 3,
            confidence: 'HIGH',
            isRecommended: false,
            highlights: ['Pełna obsługa', 'Ekspresowa dostawa', 'Sprzęt premium'],
          },
        ],
        recommendedDraftId: 'draft-b',
        pendingQuestions: [
          {
            id: 'q1',
            questionKey: 'location_type',
            questionText: {
              pl: 'Gdzie ma odbyć się realizacja?',
              en: 'Where will the production take place?',
            },
            answerType: 'single_choice',
            options: [
              { value: 'studio', label: { pl: 'Studio HITRO', en: 'HITRO Studio' }, priceModifier: 800 },
              { value: 'client_location', label: { pl: 'Lokalizacja klienta', en: 'Client location' } },
              { value: 'outdoor', label: { pl: 'Plener', en: 'Outdoor' }, priceModifier: 500 },
            ],
            impactScore: 85,
            affectsField: 'locationType',
            isRequired: true,
            priceImpact: {
              description: 'Lokalizacja wpływa na koszt sprzętu, dojazdu i przygotowania',
              direction: 'both',
            },
          },
          {
            id: 'q2',
            questionKey: 'add_ons',
            questionText: {
              pl: 'Czy potrzebujesz dodatkowych usług?',
              en: 'Do you need any additional services?',
            },
            answerType: 'multi_choice',
            options: [
              { value: 'makeup', label: { pl: 'Makijaż', en: 'Makeup' }, priceModifier: 200 },
              { value: 'styling', label: { pl: 'Stylizacja', en: 'Styling' }, priceModifier: 300 },
              { value: 'catering', label: { pl: 'Catering', en: 'Catering' }, priceModifier: 100 },
              { value: 'teleprompter', label: { pl: 'Teleprompter', en: 'Teleprompter' }, priceModifier: 400 },
            ],
            impactScore: 50,
            affectsField: 'addOns',
            isRequired: false,
          },
        ],
        answeredQuestions: [],
        overallConfidence: locationType === 'tbd' ? 'MEDIUM' : 'HIGH',
        canSendToClient: false,
        requiresMoreInfo: true,
      };
      
      setSession(mockSession);
      setSelectedDraftId(mockSession.recommendedDraftId);
      
      // Go to questions if any pending
      if (mockSession.pendingQuestions.length > 0) {
        setStep('questions');
      } else {
        setStep('drafts');
      }
    } catch (error) {
      console.error('Error creating session:', error);
      alert('Wystąpił błąd podczas tworzenia sesji');
    } finally {
      setLoading(false);
    }
  };
  
  const handleAnswerQuestion = async (questionId: string, answer: string | string[]) => {
    setQuestionAnswers(prev => ({ ...prev, [questionId]: answer }));
    
    // Check if all required questions answered
    if (session) {
      const requiredQuestions = session.pendingQuestions.filter(q => q.isRequired);
      const answeredRequired = requiredQuestions.every(
        q => questionAnswers[q.id] || q.id === questionId
      );
      
      if (answeredRequired) {
        // Recalculate estimates
        setLoading(true);
        await new Promise(resolve => setTimeout(resolve, 800));
        
        // Update session with new confidence
        setSession(prev => prev ? {
          ...prev,
          overallConfidence: 'HIGH',
          requiresMoreInfo: false,
          canSendToClient: true,
        } : null);
        
        setLoading(false);
      }
    }
  };
  
  const handleContinueToDrafts = () => {
    setStep('drafts');
  };
  
  const handleSelectDraft = (draftId: string) => {
    setSelectedDraftId(draftId);
  };
  
  const handleApprove = async () => {
    if (!selectedDraftId) return;
    
    setStep('approve');
    setLoading(true);
    
    try {
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Update session status
      setSession(prev => prev ? {
        ...prev,
        status: 'approved',
        canSendToClient: true,
      } : null);
      
    } finally {
      setLoading(false);
    }
  };
  
  const handleSendToClient = async () => {
    if (!session || !selectedDraftId) return;
    
    setLoading(true);
    
    try {
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Complete the flow
      onComplete(session.sessionId);
    } finally {
      setLoading(false);
    }
  };
  
  // ============================================================================
  // HELPERS
  // ============================================================================
  
  const calculateMockPrice = (modifier: number) => {
    const basePrice = 450 * participantCount;
    const rushMultiplier = isRush ? 1.25 : 1;
    return Math.round(basePrice * modifier * rushMultiplier);
  };
  
  const getConfidenceBadge = (confidence: 'HIGH' | 'MEDIUM' | 'LOW') => {
    const config = {
      HIGH: { bg: 'bg-green-100', text: 'text-green-800', icon: CheckCircle2, label: 'Wysoka pewność' },
      MEDIUM: { bg: 'bg-yellow-100', text: 'text-yellow-800', icon: AlertTriangle, label: 'Średnia pewność' },
      LOW: { bg: 'bg-red-100', text: 'text-red-800', icon: AlertTriangle, label: 'Niska pewność' },
    };
    const c = config[confidence];
    return (
      <Badge className={`${c.bg} ${c.text} flex items-center gap-1`}>
        <c.icon className="w-3 h-3" />
        {c.label}
      </Badge>
    );
  };
  
  // ============================================================================
  // RENDER
  // ============================================================================
  
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={onBack}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <ArrowLeft className="w-5 h-5 text-gray-600" />
              </button>
              <div>
                <div className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-purple-600" />
                  <h1 className="text-xl font-semibold text-gray-900">Auto-Quote</h1>
                </div>
                <p className="text-sm text-gray-600 mt-1">
                  Automatyczne generowanie oferty A/B/C
                </p>
              </div>
            </div>
            
            {/* Progress */}
            <div className="flex items-center gap-2">
              <StepIndicator step={1} label="Dane" active={step === 'input'} complete={step !== 'input'} />
              <div className="w-8 h-px bg-gray-300" />
              <StepIndicator step={2} label="Pytania" active={step === 'questions'} complete={['drafts', 'approve'].includes(step)} />
              <div className="w-8 h-px bg-gray-300" />
              <StepIndicator step={3} label="Warianty" active={step === 'drafts'} complete={step === 'approve'} />
              <div className="w-8 h-px bg-gray-300" />
              <StepIndicator step={4} label="Akceptacja" active={step === 'approve'} complete={false} />
            </div>
          </div>
        </div>
      </div>
      
      {/* Content */}
      <div className="max-w-4xl mx-auto px-6 py-8">
        {/* Step 1: Input */}
        {step === 'input' && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8">
            <h2 className="text-lg font-semibold text-gray-900 mb-6">Podstawowe informacje</h2>
            
            <div className="space-y-6">
              {/* Project name */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Nazwa projektu *
                </label>
                <input
                  type="text"
                  value={projectName}
                  onChange={e => setProjectName(e.target.value)}
                  placeholder="np. Kampania wideo Q4 2025"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                />
              </div>
              
              {/* Job type */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Typ produkcji *
                </label>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {JOB_TYPES.map(type => (
                    <button
                      key={type.value}
                      onClick={() => setJobType(type.value)}
                      className={`p-4 border rounded-lg text-left transition-all ${
                        jobType === type.value
                          ? 'border-purple-500 bg-purple-50 ring-2 ring-purple-200'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <span className="text-2xl mb-2 block">{type.icon}</span>
                      <span className="text-sm font-medium text-gray-900">{type.label}</span>
                    </button>
                  ))}
                </div>
              </div>
              
              {/* Participant count */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Liczba uczestników *
                </label>
                <div className="flex items-center gap-4">
                  <button
                    onClick={() => setParticipantCount(Math.max(1, participantCount - 1))}
                    className="w-10 h-10 rounded-lg border border-gray-300 flex items-center justify-center hover:bg-gray-50"
                  >
                    -
                  </button>
                  <span className="text-2xl font-semibold text-gray-900 w-12 text-center">
                    {participantCount}
                  </span>
                  <button
                    onClick={() => setParticipantCount(participantCount + 1)}
                    className="w-10 h-10 rounded-lg border border-gray-300 flex items-center justify-center hover:bg-gray-50"
                  >
                    +
                  </button>
                </div>
              </div>
              
              {/* Segment types */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Typy segmentów
                </label>
                <div className="flex flex-wrap gap-2">
                  {SEGMENT_TYPES.map(type => (
                    <button
                      key={type.value}
                      onClick={() => {
                        setSegmentTypes(prev =>
                          prev.includes(type.value)
                            ? prev.filter(t => t !== type.value)
                            : [...prev, type.value]
                        );
                      }}
                      className={`px-4 py-2 rounded-full text-sm transition-all ${
                        segmentTypes.includes(type.value)
                          ? 'bg-purple-600 text-white'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      {type.label}
                    </button>
                  ))}
                </div>
              </div>
              
              {/* Preferred date */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Preferowana data realizacji
                </label>
                <input
                  type="date"
                  value={preferredDate}
                  onChange={e => {
                    setPreferredDate(e.target.value);
                    // Check if rush
                    const daysUntil = Math.ceil(
                      (new Date(e.target.value).getTime() - Date.now()) / (24 * 60 * 60 * 1000)
                    );
                    setIsRush(daysUntil < 7);
                  }}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                />
                {isRush && (
                  <div className="mt-2 flex items-center gap-2 text-amber-600">
                    <Zap className="w-4 h-4" />
                    <span className="text-sm">Termin ekspresowy (&lt;7 dni) - dopłata ~25%</span>
                  </div>
                )}
              </div>
            </div>
            
            {/* Submit */}
            <div className="mt-8 flex justify-end">
              <Button
                onClick={handleCreateSession}
                disabled={loading || !projectName || !jobType}
                className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-3 rounded-lg flex items-center gap-2"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Generowanie...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-5 h-5" />
                    Generuj ofertę
                  </>
                )}
              </Button>
            </div>
          </div>
        )}
        
        {/* Step 2: Questions */}
        {step === 'questions' && session && (
          <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8">
              <div className="flex items-center gap-3 mb-6">
                <HelpCircle className="w-6 h-6 text-purple-600" />
                <h2 className="text-lg font-semibold text-gray-900">
                  Kilka dodatkowych pytań
                </h2>
                {getConfidenceBadge(session.overallConfidence)}
              </div>
              
              <p className="text-gray-600 mb-6">
                Odpowiedz na poniższe pytania, aby zwiększyć dokładność wyceny.
              </p>
              
              <div className="space-y-6">
                {session.pendingQuestions.map(question => (
                  <QuestionCard
                    key={question.id}
                    question={question}
                    answer={questionAnswers[question.id]}
                    onAnswer={(answer) => handleAnswerQuestion(question.id, answer)}
                  />
                ))}
              </div>
            </div>
            
            <div className="flex justify-between">
              <Button
                variant="outline"
                onClick={() => setStep('input')}
                className="px-6 py-3"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Wstecz
              </Button>
              <Button
                onClick={handleContinueToDrafts}
                disabled={loading || session.requiresMoreInfo}
                className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-3"
              >
                Zobacz warianty
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </div>
          </div>
        )}
        
        {/* Step 3: Drafts */}
        {step === 'drafts' && session && (
          <div className="space-y-6">
            <div className="bg-gradient-to-r from-purple-600 to-indigo-600 rounded-xl p-6 text-white">
              <div className="flex items-center gap-3 mb-2">
                <Sparkles className="w-6 h-6" />
                <h2 className="text-xl font-semibold">Wygenerowano 3 warianty oferty</h2>
              </div>
              <p className="text-purple-100">
                Wybierz wariant, który chcesz przesłać klientowi. Możesz go edytować przed wysłaniem.
              </p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {session.drafts.map(draft => (
                <DraftCard
                  key={draft.id}
                  draft={draft}
                  isSelected={selectedDraftId === draft.id}
                  onSelect={() => handleSelectDraft(draft.id)}
                />
              ))}
            </div>
            
            <div className="flex justify-between">
              <Button
                variant="outline"
                onClick={() => setStep('questions')}
                className="px-6 py-3"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Wstecz
              </Button>
              <Button
                onClick={handleApprove}
                disabled={loading || !selectedDraftId}
                className="bg-green-600 hover:bg-green-700 text-white px-6 py-3"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin mr-2" />
                    Zatwierdzanie...
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-5 h-5 mr-2" />
                    Zatwierdź wariant
                  </>
                )}
              </Button>
            </div>
          </div>
        )}
        
        {/* Step 4: Approve & Send */}
        {step === 'approve' && session && (
          <div className="space-y-6">
            <div className="bg-green-50 border border-green-200 rounded-xl p-6">
              <div className="flex items-center gap-3 mb-2">
                <CheckCircle2 className="w-6 h-6 text-green-600" />
                <h2 className="text-xl font-semibold text-green-900">Oferta zatwierdzona!</h2>
              </div>
              <p className="text-green-700">
                Oferta jest gotowa do wysłania. Klient otrzyma link do portalu z wybranymi wariantami.
              </p>
            </div>
            
            {/* Summary */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h3 className="font-semibold text-gray-900 mb-4">Podsumowanie</h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="text-sm text-gray-500">Projekt</span>
                  <p className="font-medium text-gray-900">{projectName}</p>
                </div>
                <div>
                  <span className="text-sm text-gray-500">Typ</span>
                  <p className="font-medium text-gray-900">
                    {JOB_TYPES.find(t => t.value === jobType)?.label || jobType}
                  </p>
                </div>
                <div>
                  <span className="text-sm text-gray-500">Uczestnicy</span>
                  <p className="font-medium text-gray-900">{participantCount}</p>
                </div>
                <div>
                  <span className="text-sm text-gray-500">Wybrany wariant</span>
                  <p className="font-medium text-gray-900">
                    {session.drafts.find(d => d.id === selectedDraftId)?.variantLabel || '-'}
                  </p>
                </div>
              </div>
            </div>
            
            <div className="flex justify-between">
              <Button
                variant="outline"
                onClick={() => setStep('drafts')}
                className="px-6 py-3"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Zmień wariant
              </Button>
              <Button
                onClick={handleSendToClient}
                disabled={loading}
                className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-3"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin mr-2" />
                    Wysyłanie...
                  </>
                ) : (
                  <>
                    <Send className="w-5 h-5 mr-2" />
                    Wyślij do klienta
                  </>
                )}
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ============================================================================
// SUB-COMPONENTS
// ============================================================================

function StepIndicator({ step, label, active, complete }: { step: number; label: string; active: boolean; complete: boolean }) {
  return (
    <div className="flex items-center gap-2">
      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
        complete ? 'bg-purple-600 text-white' :
        active ? 'bg-purple-100 text-purple-600 border-2 border-purple-600' :
        'bg-gray-100 text-gray-500'
      }`}>
        {complete ? <CheckCircle2 className="w-4 h-4" /> : step}
      </div>
      <span className={`text-sm hidden md:block ${active ? 'text-purple-600 font-medium' : 'text-gray-500'}`}>
        {label}
      </span>
    </div>
  );
}

function QuestionCard({ 
  question, 
  answer, 
  onAnswer 
}: { 
  question: SmartQuestion; 
  answer?: string | string[];
  onAnswer: (answer: string | string[]) => void;
}) {
  const [expanded, setExpanded] = useState(true);
  
  return (
    <div className="border border-gray-200 rounded-lg p-4">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-gray-900 font-medium">{question.questionText.pl}</span>
            {question.isRequired && <Badge className="bg-red-100 text-red-800 text-xs">Wymagane</Badge>}
          </div>
          {question.priceImpact && (
            <div className="flex items-center gap-1 text-sm text-gray-500">
              <Info className="w-4 h-4" />
              {question.priceImpact.description}
            </div>
          )}
        </div>
        <button onClick={() => setExpanded(!expanded)}>
          {expanded ? <ChevronUp className="w-5 h-5 text-gray-400" /> : <ChevronDown className="w-5 h-5 text-gray-400" />}
        </button>
      </div>
      
      {expanded && question.options && (
        <div className="mt-4 space-y-2">
          {question.answerType === 'single_choice' && question.options.map(option => (
            <button
              key={option.value}
              onClick={() => onAnswer(option.value)}
              className={`w-full p-3 rounded-lg border text-left transition-all ${
                answer === option.value
                  ? 'border-purple-500 bg-purple-50'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-gray-900">{option.label.pl}</span>
                {option.priceModifier && (
                  <span className="text-sm text-gray-500">
                    {option.priceModifier > 0 ? '+' : ''}{option.priceModifier} PLN
                  </span>
                )}
              </div>
            </button>
          ))}
          
          {question.answerType === 'multi_choice' && question.options.map(option => {
            const selected = Array.isArray(answer) && answer.includes(option.value);
            return (
              <button
                key={option.value}
                onClick={() => {
                  const current = Array.isArray(answer) ? answer : [];
                  const newAnswer = selected
                    ? current.filter(v => v !== option.value)
                    : [...current, option.value];
                  onAnswer(newAnswer);
                }}
                className={`w-full p-3 rounded-lg border text-left transition-all ${
                  selected
                    ? 'border-purple-500 bg-purple-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`w-5 h-5 rounded border flex items-center justify-center ${
                      selected ? 'bg-purple-600 border-purple-600' : 'border-gray-300'
                    }`}>
                      {selected && <CheckCircle2 className="w-3 h-3 text-white" />}
                    </div>
                    <span className="text-gray-900">{option.label.pl}</span>
                  </div>
                  {option.priceModifier && (
                    <span className="text-sm text-gray-500">
                      +{option.priceModifier} PLN / os.
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

function DraftCard({
  draft,
  isSelected,
  onSelect,
}: {
  draft: QuoteDraftSummary;
  isSelected: boolean;
  onSelect: () => void;
}) {
  const getVariantColor = () => {
    if (!isSelected) return 'border-gray-200 bg-white hover:border-gray-300';
    switch (draft.variant) {
      case 'A': return 'border-blue-500 bg-blue-50 ring-2 ring-blue-200';
      case 'B': return 'border-purple-500 bg-purple-50 ring-2 ring-purple-200';
      case 'C': return 'border-amber-500 bg-amber-50 ring-2 ring-amber-200';
    }
  };
  
  const getVariantIcon = () => {
    switch (draft.variant) {
      case 'A': return <DollarSign className="w-6 h-6 text-blue-600" />;
      case 'B': return <Award className="w-6 h-6 text-purple-600" />;
      case 'C': return <Zap className="w-6 h-6 text-amber-600" />;
    }
  };
  
  return (
    <button
      onClick={onSelect}
      className={`p-6 rounded-xl border-2 text-left transition-all ${getVariantColor()}`}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          {getVariantIcon()}
          <span className="font-semibold text-gray-900">{draft.variantLabel}</span>
        </div>
        {draft.isRecommended && (
          <Badge className="bg-purple-100 text-purple-800 text-xs">
            Rekomendowany
          </Badge>
        )}
      </div>
      
      {/* Price */}
      <div className="mb-4">
        <span className="text-3xl font-bold text-gray-900">
          {draft.totalPrice.toLocaleString('pl-PL')} zł
        </span>
        {draft.priceRange && (
          <div className="text-sm text-gray-500">
            {draft.priceRange.min.toLocaleString()} - {draft.priceRange.max.toLocaleString()} zł
          </div>
        )}
      </div>
      
      {/* Delivery */}
      <div className="flex items-center gap-2 text-sm text-gray-600 mb-4">
        <Clock className="w-4 h-4" />
        Dostawa: {draft.deliveryDays} dni roboczych
      </div>
      
      {/* Highlights */}
      <div className="space-y-2">
        {draft.highlights.map((highlight, i) => (
          <div key={i} className="flex items-center gap-2 text-sm text-gray-600">
            <CheckCircle2 className="w-4 h-4 text-green-500" />
            {highlight}
          </div>
        ))}
      </div>
      
      {/* Confidence */}
      <div className="mt-4 pt-4 border-t border-gray-200">
        <div className="flex items-center justify-between text-sm">
          <span className="text-gray-500">Pewność wyceny</span>
          <span className={`font-medium ${
            draft.confidence === 'HIGH' ? 'text-green-600' :
            draft.confidence === 'MEDIUM' ? 'text-yellow-600' :
            'text-red-600'
          }`}>
            {draft.confidence === 'HIGH' ? 'Wysoka' :
             draft.confidence === 'MEDIUM' ? 'Średnia' : 'Niska'}
          </span>
        </div>
      </div>
    </button>
  );
}

export default AutoQuoteWizard;
