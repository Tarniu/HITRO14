/**
 * PM AUTO-QUOTE REVIEW
 * 
 * PM-facing dashboard for reviewing AI-generated quotes before client sees them.
 * Includes risk flags, edit capabilities, and approval workflow.
 */

import { useState, useCallback } from 'react';
import { 
  ArrowLeft,
  Sparkles,
  Check,
  X,
  Edit3,
  Eye,
  AlertTriangle,
  AlertCircle,
  ChevronDown,
  ChevronRight,
  Clock,
  TrendingUp,
  TrendingDown,
  MessageSquare,
  History,
  RefreshCw,
  Send,
  Copy,
  CheckCircle2,
  Info,
} from 'lucide-react';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';

// ============================================================================
// TYPES
// ============================================================================

interface QuoteDraftReview {
  id: string;
  variant: 'A' | 'B' | 'C';
  name: string;
  price: number;
  priceRange?: { min: number; max: number };
  deliveryDays: number;
  confidence: 'HIGH' | 'MEDIUM' | 'LOW';
  confidenceReason?: string;
  marginPercent: number;
  lineItems: LineItem[];
  isRecommended: boolean;
  pmOverride?: {
    adjustedBy: string;
    adjustedAt: Date;
    reason: string;
  };
}

interface LineItem {
  id: string;
  description: string;
  quantity: number;
  unit: string;
  rate: number;
  total: number;
  source: 'SOP' | 'AI' | 'PM';
  sopRef?: string;
  canEdit: boolean;
}

interface RiskFlag {
  id: string;
  severity: 'HIGH' | 'MEDIUM' | 'LOW';
  category: 'SCHEDULE' | 'BUDGET' | 'SCOPE' | 'RESOURCE';
  title: string;
  description: string;
  suggestion?: string;
  resolved: boolean;
}

interface ClientInfo {
  id: string;
  name: string;
  company: string;
  pastProjects: number;
  avgOrderValue: number;
  paymentReliability: 'EXCELLENT' | 'GOOD' | 'FAIR' | 'POOR';
}

interface SessionData {
  id: string;
  createdAt: Date;
  intent: string;
  participants: { name: string; email?: string }[];
  deliverables: string[];
  questionAnswers: Record<string, string>;
  selectedSchedule?: { date: string; time: string };
}

// ============================================================================
// MOCK DATA
// ============================================================================

const MOCK_CLIENT: ClientInfo = {
  id: 'client-1',
  name: 'Anna Kowalska',
  company: 'TechStartup Sp. z o.o.',
  pastProjects: 3,
  avgOrderValue: 4500,
  paymentReliability: 'EXCELLENT',
};

const MOCK_SESSION: SessionData = {
  id: 'session-abc123',
  createdAt: new Date(),
  intent: 'Nagrajemy 2 podcasty + 2 ujęcia Q&A dla naszego CEO',
  participants: [
    { name: 'Jan Nowak', email: 'jan@techstartup.pl' },
    { name: 'Maria Wiśniewska' },
  ],
  deliverables: ['Pełne nagranie 4K', 'Podstawowa obróbka', '10 shortsów'],
  questionAnswers: {
    location: 'studio',
    same_day: 'yes',
    shorts: '10',
  },
  selectedSchedule: { date: '2024-02-15', time: '10:00' },
};

const MOCK_DRAFTS: QuoteDraftReview[] = [
  {
    id: 'draft-a',
    variant: 'A',
    name: 'Budget',
    price: 3825,
    deliveryDays: 7,
    confidence: 'HIGH',
    marginPercent: 28,
    lineItems: [
      { id: 'li-1', description: 'Nagranie studio (4h)', quantity: 4, unit: 'h', rate: 350, total: 1400, source: 'SOP', sopRef: 'PROD-001', canEdit: true },
      { id: 'li-2', description: 'Operator kamery', quantity: 4, unit: 'h', rate: 150, total: 600, source: 'SOP', sopRef: 'PROD-002', canEdit: true },
      { id: 'li-3', description: 'Oświetlenie studyjne', quantity: 1, unit: 'szt', rate: 500, total: 500, source: 'SOP', canEdit: false },
      { id: 'li-4', description: 'Podstawowa obróbka', quantity: 8, unit: 'h', rate: 120, total: 960, source: 'AI', canEdit: true },
      { id: 'li-5', description: 'Przygotowanie materiałów', quantity: 2, unit: 'h', rate: 100, total: 200, source: 'AI', canEdit: true },
    ],
    isRecommended: false,
  },
  {
    id: 'draft-b',
    variant: 'B',
    name: 'Rekomendowany',
    price: 4500,
    deliveryDays: 5,
    confidence: 'HIGH',
    marginPercent: 32,
    lineItems: [
      { id: 'li-1', description: 'Nagranie studio (4h)', quantity: 4, unit: 'h', rate: 350, total: 1400, source: 'SOP', sopRef: 'PROD-001', canEdit: true },
      { id: 'li-2', description: 'Operator kamery', quantity: 4, unit: 'h', rate: 150, total: 600, source: 'SOP', sopRef: 'PROD-002', canEdit: true },
      { id: 'li-3', description: 'Oświetlenie studyjne', quantity: 1, unit: 'szt', rate: 500, total: 500, source: 'SOP', canEdit: false },
      { id: 'li-4', description: 'Pełna postprodukcja', quantity: 12, unit: 'h', rate: 120, total: 1440, source: 'SOP', sopRef: 'POST-001', canEdit: true },
      { id: 'li-5', description: '10 shortsów', quantity: 10, unit: 'szt', rate: 45, total: 450, source: 'AI', canEdit: true },
    ],
    isRecommended: true,
  },
  {
    id: 'draft-c',
    variant: 'C',
    name: 'Premium',
    price: 6075,
    priceRange: { min: 5500, max: 6500 },
    deliveryDays: 3,
    confidence: 'MEDIUM',
    confidenceReason: 'Express delivery requires resource confirmation',
    marginPercent: 38,
    lineItems: [
      { id: 'li-1', description: 'Nagranie studio (4h)', quantity: 4, unit: 'h', rate: 350, total: 1400, source: 'SOP', sopRef: 'PROD-001', canEdit: true },
      { id: 'li-2', description: 'Operator kamery', quantity: 4, unit: 'h', rate: 150, total: 600, source: 'SOP', sopRef: 'PROD-002', canEdit: true },
      { id: 'li-3', description: 'Oświetlenie studyjne', quantity: 1, unit: 'szt', rate: 500, total: 500, source: 'SOP', canEdit: false },
      { id: 'li-4', description: 'Pełna postprodukcja (express)', quantity: 12, unit: 'h', rate: 180, total: 2160, source: 'AI', canEdit: true },
      { id: 'li-5', description: '15 shortsów', quantity: 15, unit: 'szt', rate: 55, total: 825, source: 'AI', canEdit: true },
      { id: 'li-6', description: 'Express fee', quantity: 1, unit: 'szt', rate: 500, total: 500, source: 'PM', canEdit: true },
    ],
    isRecommended: false,
  },
];

const MOCK_RISKS: RiskFlag[] = [
  {
    id: 'risk-1',
    severity: 'MEDIUM',
    category: 'SCHEDULE',
    title: 'Preferowany termin w peak season',
    description: 'Termin 15.02 pokrywa się z okresem wzmożonego zapotrzebowania. Może wymagać dodatkowych zasobów.',
    suggestion: 'Rozważ 10% buffer na nieprzewidziane opóźnienia',
    resolved: false,
  },
  {
    id: 'risk-2',
    severity: 'LOW',
    category: 'SCOPE',
    title: 'AI założyła 10 shortsów',
    description: 'System założył 10 shortsów na podstawie typowego wzorca. Klient nie potwierdził dokładnej liczby.',
    resolved: false,
  },
];

// ============================================================================
// COMPONENT
// ============================================================================

interface PMAutoQuoteReviewProps {
  sessionId?: string;
  onApprove: (quoteId: string) => void;
  onReject: (quoteId: string, reason: string) => void;
  onBack: () => void;
}

export function PMAutoQuoteReview({ sessionId, onApprove, onReject, onBack }: PMAutoQuoteReviewProps) {
  const [drafts, setDrafts] = useState<QuoteDraftReview[]>(MOCK_DRAFTS);
  const [risks, setRisks] = useState<RiskFlag[]>(MOCK_RISKS);
  const [selectedDraftId, setSelectedDraftId] = useState<string>('draft-b');
  const [expandedLineItems, setExpandedLineItems] = useState<Record<string, boolean>>({});
  const [editingLineItem, setEditingLineItem] = useState<string | null>(null);
  const [showClientPreview, setShowClientPreview] = useState(false);
  const [internalNote, setInternalNote] = useState('');
  const [loading, setLoading] = useState(false);
  
  const unresolvedRisks = risks.filter(r => !r.resolved);
  const highRisks = unresolvedRisks.filter(r => r.severity === 'HIGH');
  
  // ============================================================================
  // HANDLERS
  // ============================================================================
  
  const handleToggleExpand = (draftId: string) => {
    setExpandedLineItems(prev => ({ ...prev, [draftId]: !prev[draftId] }));
  };
  
  const handleEditLineItem = useCallback((lineItemId: string, field: string, value: number) => {
    setDrafts(prev => prev.map(draft => ({
      ...draft,
      lineItems: draft.lineItems.map(li => {
        if (li.id !== lineItemId) return li;
        
        const updated = { ...li, [field]: value };
        if (field === 'quantity' || field === 'rate') {
          updated.total = updated.quantity * updated.rate;
        }
        updated.source = 'PM';
        return updated;
      }),
    })));
    setEditingLineItem(null);
  }, []);
  
  const handleResolveRisk = useCallback((riskId: string) => {
    setRisks(prev => prev.map(r => r.id === riskId ? { ...r, resolved: true } : r));
  }, []);
  
  const handleApprove = async () => {
    if (highRisks.length > 0) {
      // Show confirmation for high risks
      if (!confirm('Są nierozwiązane ryzyka wysokiego priorytetu. Czy na pewno chcesz zatwierdzić?')) {
        return;
      }
    }
    
    setLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 1000));
      onApprove(selectedDraftId!);
    } finally {
      setLoading(false);
    }
  };
  
  const handleReject = () => {
    const reason = prompt('Podaj powód odrzucenia:');
    if (reason) {
      onReject(selectedDraftId!, reason);
    }
  };
  
  const handleRegenerateEstimate = async () => {
    setLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 1500));
      // Would trigger re-estimation
    } finally {
      setLoading(false);
    }
  };
  
  // ============================================================================
  // RENDER HELPERS
  // ============================================================================
  
  const getConfidenceDisplay = (confidence: 'HIGH' | 'MEDIUM' | 'LOW') => {
    switch (confidence) {
      case 'HIGH':
        return { color: 'text-green-600', bg: 'bg-green-100', label: 'Wysoka' };
      case 'MEDIUM':
        return { color: 'text-amber-600', bg: 'bg-amber-100', label: 'Średnia' };
      case 'LOW':
        return { color: 'text-red-600', bg: 'bg-red-100', label: 'Niska' };
    }
  };
  
  const getSourceBadge = (source: 'SOP' | 'AI' | 'PM') => {
    switch (source) {
      case 'SOP':
        return <Badge className="bg-blue-100 text-blue-700 text-xs">SOP</Badge>;
      case 'AI':
        return <Badge className="bg-purple-100 text-purple-700 text-xs">AI</Badge>;
      case 'PM':
        return <Badge className="bg-amber-100 text-amber-700 text-xs">PM</Badge>;
    }
  };
  
  const getRiskSeverityStyle = (severity: 'HIGH' | 'MEDIUM' | 'LOW') => {
    switch (severity) {
      case 'HIGH':
        return { icon: AlertCircle, bg: 'bg-red-50', border: 'border-red-200', text: 'text-red-800' };
      case 'MEDIUM':
        return { icon: AlertTriangle, bg: 'bg-amber-50', border: 'border-amber-200', text: 'text-amber-800' };
      case 'LOW':
        return { icon: Info, bg: 'bg-blue-50', border: 'border-blue-200', text: 'text-blue-800' };
    }
  };
  
  // ============================================================================
  // RENDER
  // ============================================================================
  
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={onBack}
                className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <div>
                <div className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-purple-600" />
                  <h1 className="font-semibold text-gray-900">Auto-Quote Review</h1>
                </div>
                <p className="text-sm text-gray-500">Session: {sessionId || MOCK_SESSION.id}</p>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              <Button
                variant="outline"
                onClick={handleRegenerateEstimate}
                disabled={loading}
                className="gap-2"
              >
                <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                Przelicz
              </Button>
              <Button
                variant="outline"
                onClick={() => setShowClientPreview(!showClientPreview)}
                className="gap-2"
              >
                <Eye className="w-4 h-4" />
                Podgląd klienta
              </Button>
              <Button
                variant="outline"
                onClick={handleReject}
                className="text-red-600 hover:text-red-700 hover:bg-red-50"
              >
                <X className="w-4 h-4 mr-2" />
                Odrzuć
              </Button>
              <Button
                onClick={handleApprove}
                disabled={loading}
                className="bg-green-600 hover:bg-green-700 text-white gap-2"
              >
                <Check className="w-4 h-4" />
                Zatwierdź i wyślij
              </Button>
            </div>
          </div>
        </div>
      </header>
      
      <main className="max-w-7xl mx-auto px-4 py-6">
        <div className="grid grid-cols-3 gap-6">
          {/* Left column: Drafts table */}
          <div className="col-span-2 space-y-6">
            {/* Client & Session info */}
            <div className="bg-white rounded-xl border border-gray-200 p-4">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-semibold text-gray-900">{MOCK_CLIENT.name}</h3>
                  <p className="text-sm text-gray-500">{MOCK_CLIENT.company}</p>
                  <div className="flex items-center gap-3 mt-2 text-sm">
                    <span className="text-gray-600">{MOCK_CLIENT.pastProjects} projekty</span>
                    <span className="text-gray-400">•</span>
                    <span className="text-gray-600">Śr. {MOCK_CLIENT.avgOrderValue.toLocaleString()} zł</span>
                    <span className="text-gray-400">•</span>
                    <Badge className={`text-xs ${
                      MOCK_CLIENT.paymentReliability === 'EXCELLENT' ? 'bg-green-100 text-green-700' :
                      MOCK_CLIENT.paymentReliability === 'GOOD' ? 'bg-blue-100 text-blue-700' :
                      'bg-amber-100 text-amber-700'
                    }`}>
                      {MOCK_CLIENT.paymentReliability === 'EXCELLENT' ? '⭐ Premium' : MOCK_CLIENT.paymentReliability}
                    </Badge>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm text-gray-500">Preferowany termin</p>
                  <p className="font-medium text-gray-900">
                    {MOCK_SESSION.selectedSchedule?.date} o {MOCK_SESSION.selectedSchedule?.time}
                  </p>
                </div>
              </div>
              
              <div className="mt-4 pt-4 border-t border-gray-100">
                <p className="text-sm text-gray-600">
                  <span className="font-medium">Intent:</span> {MOCK_SESSION.intent}
                </p>
              </div>
            </div>
            
            {/* Drafts comparison table */}
            <div className="bg-white rounded-xl border border-gray-200">
              <div className="p-4 border-b border-gray-100">
                <h2 className="font-semibold text-gray-900">Warianty wyceny</h2>
              </div>
              
              <div className="divide-y divide-gray-100">
                {drafts.map(draft => {
                  const conf = getConfidenceDisplay(draft.confidence);
                  const isExpanded = expandedLineItems[draft.id];
                  const isSelected = selectedDraftId === draft.id;
                  
                  return (
                    <div key={draft.id} className={`${isSelected ? 'bg-purple-50/50' : ''}`}>
                      {/* Draft header */}
                      <div className="p-4">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-4">
                            <button
                              onClick={() => handleToggleExpand(draft.id)}
                              className="text-gray-400 hover:text-gray-600"
                            >
                              {isExpanded ? (
                                <ChevronDown className="w-5 h-5" />
                              ) : (
                                <ChevronRight className="w-5 h-5" />
                              )}
                            </button>
                            
                            <div className="flex items-center gap-3">
                              <input
                                type="radio"
                                name="selectedDraft"
                                checked={isSelected}
                                onChange={() => setSelectedDraftId(draft.id)}
                                className="w-4 h-4 text-purple-600 focus:ring-purple-500"
                              />
                              <div>
                                <div className="flex items-center gap-2">
                                  <span className="text-sm font-medium text-gray-500">
                                    Wariant {draft.variant}
                                  </span>
                                  <span className="font-semibold text-gray-900">{draft.name}</span>
                                  {draft.isRecommended && (
                                    <Badge className="bg-purple-100 text-purple-700 text-xs">
                                      Rekomendowany
                                    </Badge>
                                  )}
                                </div>
                              </div>
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-6">
                            {/* Confidence */}
                            <div className="flex items-center gap-2">
                              <Badge className={`${conf.bg} ${conf.color} text-xs`}>
                                {conf.label}
                              </Badge>
                            </div>
                            
                            {/* Margin */}
                            <div className="flex items-center gap-1 text-sm">
                              {draft.marginPercent >= 30 ? (
                                <TrendingUp className="w-4 h-4 text-green-500" />
                              ) : (
                                <TrendingDown className="w-4 h-4 text-amber-500" />
                              )}
                              <span className={draft.marginPercent >= 30 ? 'text-green-600' : 'text-amber-600'}>
                                {draft.marginPercent}%
                              </span>
                            </div>
                            
                            {/* Delivery */}
                            <div className="flex items-center gap-1 text-sm text-gray-600">
                              <Clock className="w-4 h-4" />
                              {draft.deliveryDays} dni
                            </div>
                            
                            {/* Price */}
                            <div className="text-right min-w-[100px]">
                              <span className="text-lg font-bold text-gray-900">
                                {draft.priceRange ? (
                                  <>{draft.priceRange.min.toLocaleString()}–{draft.priceRange.max.toLocaleString()}</>
                                ) : (
                                  draft.price.toLocaleString()
                                )} zł
                              </span>
                            </div>
                          </div>
                        </div>
                        
                        {draft.confidenceReason && (
                          <p className="text-sm text-amber-600 ml-12 mt-1">{draft.confidenceReason}</p>
                        )}
                      </div>
                      
                      {/* Expanded line items */}
                      {isExpanded && (
                        <div className="px-4 pb-4 ml-12">
                          <table className="w-full text-sm">
                            <thead>
                              <tr className="text-gray-500 text-left">
                                <th className="pb-2 font-medium">Pozycja</th>
                                <th className="pb-2 font-medium text-right">Ilość</th>
                                <th className="pb-2 font-medium text-right">Stawka</th>
                                <th className="pb-2 font-medium text-right">Suma</th>
                                <th className="pb-2 font-medium text-center">Źródło</th>
                                <th className="pb-2 w-10"></th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                              {draft.lineItems.map(li => (
                                <tr key={li.id} className="text-gray-700">
                                  <td className="py-2">
                                    {li.description}
                                    {li.sopRef && (
                                      <span className="text-xs text-gray-400 ml-2">({li.sopRef})</span>
                                    )}
                                  </td>
                                  <td className="py-2 text-right">
                                    {editingLineItem === `${li.id}-qty` ? (
                                      <input
                                        type="number"
                                        defaultValue={li.quantity}
                                        onBlur={e => handleEditLineItem(li.id, 'quantity', parseFloat(e.target.value))}
                                        onKeyPress={e => e.key === 'Enter' && (e.target as HTMLInputElement).blur()}
                                        className="w-16 px-2 py-1 border rounded text-right"
                                        autoFocus
                                      />
                                    ) : (
                                      <span onClick={() => li.canEdit && setEditingLineItem(`${li.id}-qty`)} className={li.canEdit ? 'cursor-pointer hover:bg-gray-100 px-2 py-1 rounded' : ''}>
                                        {li.quantity} {li.unit}
                                      </span>
                                    )}
                                  </td>
                                  <td className="py-2 text-right">
                                    {editingLineItem === `${li.id}-rate` ? (
                                      <input
                                        type="number"
                                        defaultValue={li.rate}
                                        onBlur={e => handleEditLineItem(li.id, 'rate', parseFloat(e.target.value))}
                                        onKeyPress={e => e.key === 'Enter' && (e.target as HTMLInputElement).blur()}
                                        className="w-20 px-2 py-1 border rounded text-right"
                                        autoFocus
                                      />
                                    ) : (
                                      <span onClick={() => li.canEdit && setEditingLineItem(`${li.id}-rate`)} className={li.canEdit ? 'cursor-pointer hover:bg-gray-100 px-2 py-1 rounded' : ''}>
                                        {li.rate} zł
                                      </span>
                                    )}
                                  </td>
                                  <td className="py-2 text-right font-medium">{li.total.toLocaleString()} zł</td>
                                  <td className="py-2 text-center">{getSourceBadge(li.source)}</td>
                                  <td className="py-2">
                                    {li.canEdit && (
                                      <button className="text-gray-400 hover:text-gray-600">
                                        <Edit3 className="w-4 h-4" />
                                      </button>
                                    )}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                            <tfoot>
                              <tr className="font-semibold text-gray-900">
                                <td colSpan={3} className="py-2 text-right">Suma:</td>
                                <td className="py-2 text-right">
                                  {draft.lineItems.reduce((sum, li) => sum + li.total, 0).toLocaleString()} zł
                                </td>
                                <td colSpan={2}></td>
                              </tr>
                            </tfoot>
                          </table>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
            
            {/* Internal note */}
            <div className="bg-white rounded-xl border border-gray-200 p-4">
              <h3 className="font-medium text-gray-900 mb-3">Notatka wewnętrzna (tylko PM)</h3>
              <textarea
                value={internalNote}
                onChange={e => setInternalNote(e.target.value)}
                placeholder="Dodaj notatkę dla siebie lub zespołu..."
                className="w-full h-24 px-3 py-2 border border-gray-200 rounded-lg resize-none text-sm focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
              />
            </div>
          </div>
          
          {/* Right column: Risks & Actions */}
          <div className="space-y-6">
            {/* Risk flags panel */}
            <div className="bg-white rounded-xl border border-gray-200">
              <div className="p-4 border-b border-gray-100 flex items-center justify-between">
                <h2 className="font-semibold text-gray-900">Ryzyka</h2>
                {unresolvedRisks.length > 0 && (
                  <Badge className={`text-xs ${
                    highRisks.length > 0 ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'
                  }`}>
                    {unresolvedRisks.length} do rozwiązania
                  </Badge>
                )}
              </div>
              
              <div className="divide-y divide-gray-100">
                {risks.length === 0 ? (
                  <div className="p-4 text-center text-gray-500">
                    <CheckCircle2 className="w-8 h-8 text-green-500 mx-auto mb-2" />
                    <p className="text-sm">Brak wykrytych ryzyk</p>
                  </div>
                ) : (
                  risks.map(risk => {
                    const style = getRiskSeverityStyle(risk.severity);
                    const Icon = style.icon;
                    
                    return (
                      <div key={risk.id} className={`p-4 ${risk.resolved ? 'opacity-50' : ''}`}>
                        <div className={`p-3 rounded-lg ${style.bg} border ${style.border}`}>
                          <div className="flex items-start gap-3">
                            <Icon className={`w-5 h-5 ${style.text} flex-shrink-0 mt-0.5`} />
                            <div className="flex-1">
                              <div className="flex items-center justify-between">
                                <h4 className={`font-medium ${style.text}`}>{risk.title}</h4>
                                {!risk.resolved && (
                                  <button
                                    onClick={() => handleResolveRisk(risk.id)}
                                    className="text-xs text-gray-500 hover:text-gray-700"
                                  >
                                    <Check className="w-4 h-4" />
                                  </button>
                                )}
                              </div>
                              <p className="text-sm text-gray-600 mt-1">{risk.description}</p>
                              {risk.suggestion && !risk.resolved && (
                                <p className="text-sm font-medium text-gray-700 mt-2">
                                  💡 {risk.suggestion}
                                </p>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
            
            {/* Quick actions */}
            <div className="bg-white rounded-xl border border-gray-200 p-4 space-y-3">
              <h3 className="font-semibold text-gray-900">Szybkie akcje</h3>
              
              <Button variant="outline" className="w-full justify-start gap-2">
                <Copy className="w-4 h-4" />
                Kopiuj link dla klienta
              </Button>
              
              <Button variant="outline" className="w-full justify-start gap-2">
                <Send className="w-4 h-4" />
                Wyślij email z wycenami
              </Button>
              
              <Button variant="outline" className="w-full justify-start gap-2">
                <MessageSquare className="w-4 h-4" />
                Dodaj komentarz dla klienta
              </Button>
              
              <Button variant="outline" className="w-full justify-start gap-2">
                <History className="w-4 h-4" />
                Historia zmian
              </Button>
            </div>
            
            {/* AI reasoning */}
            <div className="bg-gray-50 rounded-xl p-4 border border-gray-200">
              <div className="flex items-center gap-2 mb-3">
                <Sparkles className="w-4 h-4 text-purple-600" />
                <h3 className="font-medium text-gray-900 text-sm">Uzasadnienie AI</h3>
              </div>
              <p className="text-sm text-gray-600">
                Wycena oparta na 3 podobnych projektach z ostatnich 6 miesięcy. 
                Stawki zgodne z SOP PROD-001 i PROD-002. 
                Czas postprodukcji zwiększony o 20% ze względu na liczbę uczestników.
              </p>
              <button className="text-sm text-purple-600 font-medium mt-2 hover:underline">
                Zobacz pełne uzasadnienie →
              </button>
            </div>
          </div>
        </div>
      </main>
      
      {/* Client preview modal */}
      {showClientPreview && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-auto m-4">
            <div className="p-4 border-b border-gray-200 flex items-center justify-between sticky top-0 bg-white">
              <div className="flex items-center gap-2">
                <Eye className="w-5 h-5 text-gray-500" />
                <span className="font-medium">Podgląd widoku klienta</span>
              </div>
              <button
                onClick={() => setShowClientPreview(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6">
              <p className="text-center text-gray-500">
                Tu będzie podgląd tego co zobaczy klient...
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default PMAutoQuoteReview;
