/**
 * PLAN DAY SCREEN
 * 
 * Main interface for Session Planning & Scheduling
 * - Create session plan with segments
 * - Add participants and collect constraints
 * - Generate schedule options (A/B/C)
 * - Review and confirm
 */

import { useState, useCallback, useMemo } from 'react';
import { 
  Calendar, Clock, Users, Plus, Trash2, GripVertical,
  Settings, AlertTriangle, Check, X, Mail,
  Zap, Coffee, Mic, Video, Camera
} from 'lucide-react';

// ============================================================================
// TYPES
// ============================================================================

interface Segment {
  id: string;
  type: string;
  title: string;
  description?: string;
  durationMinutes: number;
  setupBufferMinutes: number;
  teardownBufferMinutes: number;
  priority: string;
  isFlexible: boolean;
  participants: Participant[];
  fixedStart?: string;
}

interface Participant {
  id: string;
  name: string;
  email?: string;
  role: string;
  isRequired: boolean;
  status: 'PENDING' | 'INVITED' | 'CONFIRMED' | 'DECLINED';
  constraintsSubmittedAt?: string;
  portalUrl?: string;
}

interface Constraint {
  id: string;
  type: string;
  priority: string;
  segmentId?: string;
  participantId?: string;
  data: Record<string, unknown>;
}

interface ScheduleBlock {
  id: string;
  segmentId: string;
  segmentTitle: string;
  segmentType: string;
  startTime: string;
  endTime: string;
  durationMinutes: number;
  participantIds: string[];
  placementReason: string;
}

interface ScheduleDraft {
  id: string;
  label: string;
  description: string;
  blocks: ScheduleBlock[];
  dayStartTime: string;
  dayEndTime: string;
  score: number;
  isRecommended: boolean;
  hardConstraintsSatisfied: boolean;
  warnings: { type: string; message: string; severity: string }[];
  costImpact?: {
    hasImpact: boolean;
    totalAdditionalCost: number;
    currency: string;
  };
}

interface SessionPlan {
  id: string;
  projectId: string;
  title: string;
  date: string;
  locationName?: string;
  segments: Segment[];
  constraints: Constraint[];
  status: string;
  currentDraftId?: string;
}

// ============================================================================
// SEGMENT TEMPLATES
// ============================================================================

const SEGMENT_TEMPLATES = [
  { type: 'PODCAST', label: 'Podcast 2os.', icon: Mic, defaultDuration: 45, color: 'bg-purple-100 text-purple-700' },
  { type: 'INTERVIEW', label: 'Wywiad', icon: Users, defaultDuration: 30, color: 'bg-blue-100 text-blue-700' },
  { type: 'SOLO_QA', label: 'Solo Q&A', icon: Mic, defaultDuration: 20, color: 'bg-indigo-100 text-indigo-700' },
  { type: 'BROLL', label: 'B-Roll', icon: Video, defaultDuration: 60, color: 'bg-green-100 text-green-700' },
  { type: 'PHOTO_SESSION', label: 'Zdjęcia', icon: Camera, defaultDuration: 30, color: 'bg-amber-100 text-amber-700' },
  { type: 'BREAK', label: 'Przerwa', icon: Coffee, defaultDuration: 15, color: 'bg-gray-100 text-gray-600' },
  { type: 'SETUP', label: 'Setup', icon: Settings, defaultDuration: 30, color: 'bg-slate-100 text-slate-600' },
];

const PARTICIPANT_ROLES = [
  { value: 'GUEST', label: 'Gość' },
  { value: 'HOST', label: 'Prowadzący' },
  { value: 'TALENT', label: 'Talent' },
  { value: 'DIRECTOR', label: 'Reżyser' },
  { value: 'CAMERA_OP', label: 'Operator kamery' },
  { value: 'SOUND_OP', label: 'Dźwiękowiec' },
  { value: 'PRODUCER', label: 'Producent' },
  { value: 'CREW', label: 'Ekipa' },
];

// ============================================================================
// MAIN COMPONENT
// ============================================================================

export function PlanDayScreen() {
  // State
  const [plan, setPlan] = useState<SessionPlan>({
    id: 'new',
    projectId: '',
    title: 'Nowy dzień nagrań',
    date: new Date().toISOString().split('T')[0],
    segments: [],
    constraints: [],
    status: 'DRAFT',
  });
  
  const [selectedSegmentId, setSelectedSegmentId] = useState<string | null>(null);
  const [scheduleOptions, setScheduleOptions] = useState<ScheduleDraft[]>([]);
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [isComputing, setIsComputing] = useState(false);
  const [showAddSegment, setShowAddSegment] = useState(false);
  const [showAddParticipant, setShowAddParticipant] = useState<string | null>(null);
  
  // ============================================================================
  // SEGMENT MANAGEMENT
  // ============================================================================
  
  const addSegment = useCallback((template: typeof SEGMENT_TEMPLATES[0]) => {
    const newSegment: Segment = {
      id: `seg-${Date.now()}`,
      type: template.type,
      title: template.label,
      durationMinutes: template.defaultDuration,
      setupBufferMinutes: 5,
      teardownBufferMinutes: 5,
      priority: 'NORMAL',
      isFlexible: true,
      participants: [],
    };
    
    setPlan(prev => ({
      ...prev,
      segments: [...prev.segments, newSegment],
      status: prev.segments.length === 0 ? 'AWAITING_CONSTRAINTS' : prev.status,
    }));
    setShowAddSegment(false);
    setSelectedSegmentId(newSegment.id);
  }, []);
  
  const updateSegment = useCallback((segmentId: string, updates: Partial<Segment>) => {
    setPlan(prev => ({
      ...prev,
      segments: prev.segments.map(s => 
        s.id === segmentId ? { ...s, ...updates } : s
      ),
    }));
  }, []);
  
  const removeSegment = useCallback((segmentId: string) => {
    setPlan(prev => ({
      ...prev,
      segments: prev.segments.filter(s => s.id !== segmentId),
    }));
    if (selectedSegmentId === segmentId) {
      setSelectedSegmentId(null);
    }
  }, [selectedSegmentId]);
  
  const moveSegment = useCallback((segmentId: string, direction: 'up' | 'down') => {
    setPlan(prev => {
      const idx = prev.segments.findIndex(s => s.id === segmentId);
      if (idx === -1) return prev;
      if (direction === 'up' && idx === 0) return prev;
      if (direction === 'down' && idx === prev.segments.length - 1) return prev;
      
      const newSegments = [...prev.segments];
      const swapIdx = direction === 'up' ? idx - 1 : idx + 1;
      [newSegments[idx], newSegments[swapIdx]] = [newSegments[swapIdx], newSegments[idx]];
      
      return { ...prev, segments: newSegments };
    });
  }, []);
  
  // ============================================================================
  // PARTICIPANT MANAGEMENT
  // ============================================================================
  
  const addParticipant = useCallback((segmentId: string, participant: Omit<Participant, 'id' | 'status'>) => {
    const newParticipant: Participant = {
      id: `part-${Date.now()}`,
      ...participant,
      status: 'PENDING',
      portalUrl: `/portal/${Math.random().toString(36).substring(7)}`,
    };
    
    setPlan(prev => ({
      ...prev,
      segments: prev.segments.map(s => 
        s.id === segmentId 
          ? { ...s, participants: [...s.participants, newParticipant] }
          : s
      ),
    }));
    setShowAddParticipant(null);
  }, []);
  
  const sendPortalInvite = useCallback((segmentId: string, participantId: string) => {
    setPlan(prev => ({
      ...prev,
      segments: prev.segments.map(s => 
        s.id === segmentId 
          ? { 
              ...s, 
              participants: s.participants.map(p =>
                p.id === participantId ? { ...p, status: 'INVITED' as const } : p
              )
            }
          : s
      ),
    }));
    // TODO: Call API to send invite email
  }, []);
  
  // ============================================================================
  // SCHEDULING
  // ============================================================================
  
  const computeSchedule = useCallback(async () => {
    setIsComputing(true);
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    // Generate mock options
    const mockOptions: ScheduleDraft[] = [
      {
        id: 'opt-a',
        label: 'Opcja A – Best Fit',
        description: 'Optymalna kolejność minimalizująca czas oczekiwania',
        blocks: plan.segments.map((seg, idx) => ({
          id: `block-${idx}`,
          segmentId: seg.id,
          segmentTitle: seg.title,
          segmentType: seg.type,
          startTime: `${9 + idx}:00`,
          endTime: `${9 + idx}:${seg.durationMinutes}`,
          durationMinutes: seg.durationMinutes,
          participantIds: seg.participants.map(p => p.id),
          placementReason: idx === 0 ? 'Początek dnia' : 'Po poprzednim segmencie',
        })),
        dayStartTime: '09:00',
        dayEndTime: '17:00',
        score: 95,
        isRecommended: true,
        hardConstraintsSatisfied: true,
        warnings: [],
      },
      {
        id: 'opt-b',
        label: 'Opcja B – Z buforami',
        description: 'Więcej czasu między segmentami',
        blocks: plan.segments.map((seg, idx) => ({
          id: `block-${idx}`,
          segmentId: seg.id,
          segmentTitle: seg.title,
          segmentType: seg.type,
          startTime: `${9 + idx * 1.5}:00`,
          endTime: `${9 + idx * 1.5 + 1}:00`,
          durationMinutes: seg.durationMinutes,
          participantIds: seg.participants.map(p => p.id),
          placementReason: 'Z dodatkowym buforem 15 min',
        })),
        dayStartTime: '09:00',
        dayEndTime: '18:30',
        score: 82,
        isRecommended: false,
        hardConstraintsSatisfied: true,
        warnings: [
          { type: 'LONG_DAY', message: 'Dzień przekracza 9 godzin', severity: 'WARNING' }
        ],
        costImpact: {
          hasImpact: true,
          totalAdditionalCost: 200,
          currency: 'PLN',
        },
      },
    ];
    
    setScheduleOptions(mockOptions);
    setSelectedOptionId(mockOptions[0].id);
    setIsComputing(false);
  }, [plan.segments]);
  
  const confirmSchedule = useCallback(() => {
    if (!selectedOptionId) return;
    
    setPlan(prev => ({
      ...prev,
      status: 'CONFIRMED',
      currentDraftId: selectedOptionId,
    }));
    
    // TODO: Call API to confirm
  }, [selectedOptionId]);
  
  // ============================================================================
  // COMPUTED VALUES
  // ============================================================================
  
  const selectedSegment = useMemo(() => 
    plan.segments.find(s => s.id === selectedSegmentId),
    [plan.segments, selectedSegmentId]
  );
  
  const totalParticipants = useMemo(() => {
    const all = plan.segments.flatMap(s => s.participants);
    return new Set(all.map(p => p.email || p.name)).size;
  }, [plan.segments]);
  
  const constraintsCollected = useMemo(() => {
    const all = plan.segments.flatMap(s => s.participants);
    return all.filter(p => p.constraintsSubmittedAt).length;
  }, [plan.segments]);
  
  // ============================================================================
  // RENDER
  // ============================================================================
  
  return (
    <div className="min-h-[calc(100vh-200px)] flex flex-col bg-gray-50 -m-6 -mb-6">
      {/* Header */}
      <header className="bg-white border-b px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Calendar className="w-6 h-6 text-purple-600" />
          <div>
            <input
              type="text"
              value={plan.title}
              onChange={(e) => setPlan(prev => ({ ...prev, title: e.target.value }))}
              className="text-xl font-semibold bg-transparent border-none focus:outline-none focus:ring-2 focus:ring-purple-200 rounded px-1"
            />
            <div className="flex items-center gap-3 text-sm text-gray-500 mt-1">
              <input
                type="date"
                value={plan.date}
                onChange={(e) => setPlan(prev => ({ ...prev, date: e.target.value }))}
                className="bg-transparent border-none focus:outline-none"
              />
              <span>•</span>
              <span>{plan.segments.length} segmentów</span>
              <span>•</span>
              <span>{totalParticipants} uczestników</span>
            </div>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          {/* Status Badge */}
          <span className={`
            px-3 py-1 rounded-full text-sm font-medium
            ${plan.status === 'DRAFT' ? 'bg-gray-100 text-gray-600' : ''}
            ${plan.status === 'AWAITING_CONSTRAINTS' ? 'bg-amber-100 text-amber-700' : ''}
            ${plan.status === 'READY' ? 'bg-green-100 text-green-700' : ''}
            ${plan.status === 'CONFIRMED' ? 'bg-purple-100 text-purple-700' : ''}
          `}>
            {plan.status === 'DRAFT' && 'Szkic'}
            {plan.status === 'AWAITING_CONSTRAINTS' && `Czeka na ${totalParticipants - constraintsCollected} odpowiedzi`}
            {plan.status === 'READY' && 'Gotowy do harmonogramu'}
            {plan.status === 'CONFIRMED' && 'Potwierdzony'}
          </span>
          
          {/* Main Action Button */}
          {plan.segments.length > 0 && plan.status !== 'CONFIRMED' && (
            <button
              onClick={computeSchedule}
              disabled={isComputing}
              className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50"
            >
              {isComputing ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Obliczam...</span>
                </>
              ) : (
                <>
                  <Zap className="w-4 h-4" />
                  <span>Wygeneruj harmonogram</span>
                </>
              )}
            </button>
          )}
        </div>
      </header>
      
      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Panel: Segments List */}
        <div className="w-80 bg-white border-r flex flex-col">
          <div className="p-4 border-b flex items-center justify-between">
            <h2 className="font-semibold text-gray-900">Segmenty</h2>
            <button
              onClick={() => setShowAddSegment(!showAddSegment)}
              className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-600"
            >
              <Plus className="w-5 h-5" />
            </button>
          </div>
          
          {/* Add Segment Panel */}
          {showAddSegment && (
            <div className="p-3 border-b bg-gray-50">
              <div className="grid grid-cols-2 gap-2">
                {SEGMENT_TEMPLATES.map(template => {
                  const Icon = template.icon;
                  return (
                    <button
                      key={template.type}
                      onClick={() => addSegment(template)}
                      className={`flex items-center gap-2 p-2 rounded-lg text-sm hover:opacity-80 ${template.color}`}
                    >
                      <Icon className="w-4 h-4" />
                      <span>{template.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
          
          {/* Segments List */}
          <div className="flex-1 overflow-y-auto">
            {plan.segments.length === 0 ? (
              <div className="p-6 text-center text-gray-500">
                <Calendar className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                <p className="text-sm">Brak segmentów</p>
                <p className="text-xs mt-1">Dodaj pierwszy segment, klikając +</p>
              </div>
            ) : (
              <div className="p-2">
                {plan.segments.map((segment, index) => {
                  const template = SEGMENT_TEMPLATES.find(t => t.type === segment.type);
                  const Icon = template?.icon || Mic;
                  
                  return (
                    <div
                      key={segment.id}
                      onClick={() => setSelectedSegmentId(segment.id)}
                      className={`
                        p-3 mb-2 rounded-lg border cursor-pointer transition-all
                        ${selectedSegmentId === segment.id 
                          ? 'border-purple-500 bg-purple-50' 
                          : 'border-gray-200 bg-white hover:border-gray-300'}
                      `}
                    >
                      <div className="flex items-start gap-2">
                        <div className="flex flex-col gap-0.5 mt-1">
                          <button
                            onClick={(e) => { e.stopPropagation(); moveSegment(segment.id, 'up'); }}
                            disabled={index === 0}
                            className="text-gray-400 hover:text-gray-600 disabled:opacity-30"
                          >
                            <GripVertical className="w-4 h-4" />
                          </button>
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className={`p-1 rounded ${template?.color || 'bg-gray-100'}`}>
                              <Icon className="w-3 h-3" />
                            </span>
                            <span className="font-medium text-sm truncate">{segment.title}</span>
                          </div>
                          <div className="flex items-center gap-2 mt-1 text-xs text-gray-500">
                            <Clock className="w-3 h-3" />
                            <span>{segment.durationMinutes} min</span>
                            {segment.participants.length > 0 && (
                              <>
                                <span>•</span>
                                <Users className="w-3 h-3" />
                                <span>{segment.participants.length}</span>
                              </>
                            )}
                          </div>
                        </div>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            removeSegment(segment.id);
                          }}
                          className="p-1 text-gray-400 hover:text-red-500"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
        
        {/* Middle Panel: Segment Details / Schedule Options */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {scheduleOptions.length > 0 ? (
            /* Schedule Options View */
            <div className="flex-1 overflow-y-auto p-6">
              <h2 className="text-lg font-semibold mb-4">Propozycje harmonogramu</h2>
              
              <div className="space-y-4">
                {scheduleOptions.map(option => (
                  <div
                    key={option.id}
                    onClick={() => setSelectedOptionId(option.id)}
                    className={`
                      p-4 rounded-xl border-2 cursor-pointer transition-all
                      ${selectedOptionId === option.id 
                        ? 'border-purple-500 bg-purple-50' 
                        : 'border-gray-200 bg-white hover:border-gray-300'}
                    `}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        {option.isRecommended && (
                          <span className="px-2 py-0.5 bg-green-100 text-green-700 text-xs font-medium rounded-full">
                            Rekomendowana
                          </span>
                        )}
                        <h3 className="font-semibold">{option.label}</h3>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={`
                          px-2 py-1 rounded-lg text-sm font-medium
                          ${option.score >= 90 ? 'bg-green-100 text-green-700' : ''}
                          ${option.score >= 70 && option.score < 90 ? 'bg-amber-100 text-amber-700' : ''}
                          ${option.score < 70 ? 'bg-red-100 text-red-700' : ''}
                        `}>
                          {option.score} pkt
                        </span>
                        {selectedOptionId === option.id ? (
                          <Check className="w-5 h-5 text-purple-600" />
                        ) : (
                          <div className="w-5 h-5 rounded-full border-2 border-gray-300" />
                        )}
                      </div>
                    </div>
                    
                    <p className="text-sm text-gray-600 mt-2">{option.description}</p>
                    
                    <div className="flex items-center gap-4 mt-3 text-sm">
                      <span className="text-gray-500">
                        {option.dayStartTime} – {option.dayEndTime}
                      </span>
                      {option.warnings.length > 0 && (
                        <span className="flex items-center gap-1 text-amber-600">
                          <AlertTriangle className="w-4 h-4" />
                          {option.warnings.length} ostrzeżeń
                        </span>
                      )}
                      {option.costImpact?.hasImpact && (
                        <span className="text-red-600">
                          +{option.costImpact.totalAdditionalCost} {option.costImpact.currency}
                        </span>
                      )}
                    </div>
                    
                    {/* Timeline Preview */}
                    {selectedOptionId === option.id && (
                      <div className="mt-4 pt-4 border-t">
                        <div className="space-y-2">
                          {option.blocks.map(block => {
                            const template = SEGMENT_TEMPLATES.find(t => t.type === block.segmentType);
                            const Icon = template?.icon || Mic;
                            
                            return (
                              <div key={block.id} className="flex items-center gap-3 p-2 rounded-lg bg-white">
                                <span className="text-sm font-mono text-gray-500 w-20">
                                  {block.startTime}
                                </span>
                                <span className={`p-1.5 rounded ${template?.color || 'bg-gray-100'}`}>
                                  <Icon className="w-4 h-4" />
                                </span>
                                <span className="flex-1 text-sm font-medium">{block.segmentTitle}</span>
                                <span className="text-xs text-gray-400">{block.durationMinutes} min</span>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
              
              {/* Confirm Button */}
              <div className="mt-6 flex justify-end">
                <button
                  onClick={confirmSchedule}
                  disabled={!selectedOptionId}
                  className="flex items-center gap-2 px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50"
                >
                  <Check className="w-5 h-5" />
                  <span>Potwierdź harmonogram</span>
                </button>
              </div>
            </div>
          ) : selectedSegment ? (
            /* Segment Details View */
            <div className="flex-1 overflow-y-auto p-6">
              <SegmentDetails
                segment={selectedSegment}
                onUpdate={(updates) => updateSegment(selectedSegment.id, updates)}
                onAddParticipant={() => setShowAddParticipant(selectedSegment.id)}
                onSendInvite={(participantId) => sendPortalInvite(selectedSegment.id, participantId)}
              />
            </div>
          ) : (
            /* Empty State */
            <div className="flex-1 flex items-center justify-center text-gray-500">
              <div className="text-center">
                <Calendar className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                <p>Wybierz segment z listy lub dodaj nowy</p>
              </div>
            </div>
          )}
        </div>
        
        {/* Right Panel: Participants Overview */}
        <div className="w-72 bg-white border-l flex flex-col">
          <div className="p-4 border-b">
            <h2 className="font-semibold text-gray-900">Uczestnicy</h2>
            <p className="text-sm text-gray-500 mt-1">
              {constraintsCollected} z {totalParticipants} odpowiedziało
            </p>
          </div>
          
          <div className="flex-1 overflow-y-auto p-3">
            {plan.segments.flatMap(segment => 
              segment.participants.map(p => (
                <div key={p.id} className="p-3 mb-2 rounded-lg bg-gray-50">
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-sm">{p.name}</span>
                    <span className={`
                      w-2 h-2 rounded-full
                      ${p.status === 'CONFIRMED' ? 'bg-green-500' : ''}
                      ${p.status === 'INVITED' ? 'bg-amber-500' : ''}
                      ${p.status === 'PENDING' ? 'bg-gray-300' : ''}
                    `} />
                  </div>
                  <div className="flex items-center gap-2 mt-1 text-xs text-gray-500">
                    <span>{PARTICIPANT_ROLES.find(r => r.value === p.role)?.label}</span>
                    {p.constraintsSubmittedAt && (
                      <>
                        <span>•</span>
                        <Check className="w-3 h-3 text-green-500" />
                        <span>Odpowiedział</span>
                      </>
                    )}
                  </div>
                </div>
              ))
            )}
            
            {totalParticipants === 0 && (
              <div className="text-center text-gray-400 text-sm py-8">
                Brak uczestników
              </div>
            )}
          </div>
        </div>
      </div>
      
      {/* Add Participant Modal */}
      {showAddParticipant && (
        <AddParticipantModal
          onClose={() => setShowAddParticipant(null)}
          onAdd={(participant) => addParticipant(showAddParticipant, participant)}
        />
      )}
    </div>
  );
}

// ============================================================================
// SEGMENT DETAILS COMPONENT
// ============================================================================

function SegmentDetails({
  segment,
  onUpdate,
  onAddParticipant,
  onSendInvite,
}: {
  segment: Segment;
  onUpdate: (updates: Partial<Segment>) => void;
  onAddParticipant: () => void;
  onSendInvite: (participantId: string) => void;
}) {
  const template = SEGMENT_TEMPLATES.find(t => t.type === segment.type);
  const Icon = template?.icon || Mic;
  
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start gap-4">
        <div className={`p-3 rounded-xl ${template?.color || 'bg-gray-100'}`}>
          <Icon className="w-6 h-6" />
        </div>
        <div className="flex-1">
          <input
            type="text"
            value={segment.title}
            onChange={(e) => onUpdate({ title: e.target.value })}
            className="text-xl font-semibold bg-transparent border-none focus:outline-none focus:ring-2 focus:ring-purple-200 rounded px-1 w-full"
          />
          <p className="text-gray-500 text-sm mt-1">
            {template?.label || segment.type}
          </p>
        </div>
      </div>
      
      {/* Duration Settings */}
      <div className="grid grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Czas trwania</label>
          <div className="flex items-center gap-2">
            <input
              type="number"
              value={segment.durationMinutes}
              onChange={(e) => onUpdate({ durationMinutes: parseInt(e.target.value) || 0 })}
              className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-purple-200"
              min={1}
            />
            <span className="text-gray-500 text-sm">min</span>
          </div>
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Setup</label>
          <div className="flex items-center gap-2">
            <input
              type="number"
              value={segment.setupBufferMinutes}
              onChange={(e) => onUpdate({ setupBufferMinutes: parseInt(e.target.value) || 0 })}
              className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-purple-200"
              min={0}
            />
            <span className="text-gray-500 text-sm">min</span>
          </div>
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Teardown</label>
          <div className="flex items-center gap-2">
            <input
              type="number"
              value={segment.teardownBufferMinutes}
              onChange={(e) => onUpdate({ teardownBufferMinutes: parseInt(e.target.value) || 0 })}
              className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-purple-200"
              min={0}
            />
            <span className="text-gray-500 text-sm">min</span>
          </div>
        </div>
      </div>
      
      {/* Fixed Time Option */}
      <div>
        <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
          <input
            type="checkbox"
            checked={!!segment.fixedStart}
            onChange={(e) => onUpdate({ 
              fixedStart: e.target.checked ? '10:00' : undefined,
              isFlexible: !e.target.checked
            })}
            className="rounded border-gray-300"
          />
          <span>Ustalona godzina rozpoczęcia</span>
        </label>
        
        {segment.fixedStart && (
          <input
            type="time"
            value={segment.fixedStart}
            onChange={(e) => onUpdate({ fixedStart: e.target.value })}
            className="px-3 py-2 border rounded-lg focus:ring-2 focus:ring-purple-200"
          />
        )}
      </div>
      
      {/* Participants */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold text-gray-900">Uczestnicy</h3>
          <button
            onClick={onAddParticipant}
            className="flex items-center gap-1 text-sm text-purple-600 hover:text-purple-700"
          >
            <Plus className="w-4 h-4" />
            <span>Dodaj</span>
          </button>
        </div>
        
        {segment.participants.length === 0 ? (
          <p className="text-sm text-gray-500 py-4 text-center bg-gray-50 rounded-lg">
            Brak uczestników w tym segmencie
          </p>
        ) : (
          <div className="space-y-2">
            {segment.participants.map(p => (
              <div key={p.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div>
                  <div className="font-medium text-sm">{p.name}</div>
                  <div className="text-xs text-gray-500">
                    {PARTICIPANT_ROLES.find(r => r.value === p.role)?.label}
                    {p.email && ` • ${p.email}`}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {p.status === 'PENDING' && (
                    <button
                      onClick={() => onSendInvite(p.id)}
                      className="flex items-center gap-1 px-2 py-1 text-xs bg-purple-100 text-purple-700 rounded hover:bg-purple-200"
                    >
                      <Mail className="w-3 h-3" />
                      <span>Wyślij link</span>
                    </button>
                  )}
                  {p.status === 'INVITED' && (
                    <span className="flex items-center gap-1 text-xs text-amber-600">
                      <Clock className="w-3 h-3" />
                      Czeka
                    </span>
                  )}
                  {p.status === 'CONFIRMED' && (
                    <span className="flex items-center gap-1 text-xs text-green-600">
                      <Check className="w-3 h-3" />
                      Odpowiedział
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ============================================================================
// ADD PARTICIPANT MODAL
// ============================================================================

function AddParticipantModal({
  onClose,
  onAdd,
}: {
  onClose: () => void;
  onAdd: (participant: Omit<Participant, 'id' | 'status'>) => void;
}) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('GUEST');
  const [isRequired, setIsRequired] = useState(true);
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name) return;
    
    onAdd({ name, email, role, isRequired });
  };
  
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold">Dodaj uczestnika</h3>
          <button onClick={onClose} className="p-1 text-gray-400 hover:text-gray-600">
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Imię i nazwisko</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-purple-200"
              placeholder="Jan Kowalski"
              required
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-purple-200"
              placeholder="jan@example.com"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Rola</label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-purple-200"
            >
              {PARTICIPANT_ROLES.map(r => (
                <option key={r.value} value={r.value}>{r.label}</option>
              ))}
            </select>
          </div>
          
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={isRequired}
              onChange={(e) => setIsRequired(e.target.checked)}
              className="rounded border-gray-300"
            />
            <span className="text-sm text-gray-700">Wymagany uczestnik</span>
          </label>
          
          <div className="flex justify-end gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg"
            >
              Anuluj
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
            >
              Dodaj
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default PlanDayScreen;
