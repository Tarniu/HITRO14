/**
 * CLIENT ORDER WIZARD V4
 * 
 * Streamlined wizard flow:
 * 1. Choose Package (cards with filters)
 * 2. Smart Customize (3-6 dynamic questions + live impact bar)
 * 3. Preview Plan & Quote (A/B/C options + timeline + assumptions)
 * 4. Confirm & Pay (summary + payment)
 */

import React, { useState, useCallback } from 'react';
import {
  ChevronRight,
  ChevronLeft,
  Check,
  Clock,
  DollarSign,
  Users,
  Zap,
  Star,
  Info,
  Calendar,
  CreditCard,
  Shield,
} from 'lucide-react';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Card } from '../ui/card';
import { PackageParameter } from '../../types/packageV2.types';

// ============================================================================
// TYPES
// ============================================================================

interface WizardState {
  step: 1 | 2 | 3 | 4;
  selectedPackageId: string | null;
  parameters: Record<string, string | number | boolean>;
  selectedModules: string[];
  selectedVariant: 'A' | 'B' | 'C';
  preferredDate: string;
  locationDetails: string;
  additionalNotes: string;
}

interface PackageCardData {
  id: string;
  name: string;
  namePl: string;
  description: string;
  descriptionPl: string;
  typicalDurationLabel: string;
  priceRange: { min: number; max: number };
  bestFor: string[];
  bestForPl: string[];
  badges: string[];
  isPopular?: boolean;
  isNew?: boolean;
}

interface QuoteVariant {
  variant: 'A' | 'B' | 'C';
  label: string;
  labelPl: string;
  price: number;
  duration: string;
  crew: number;
  features: string[];
  isRecommended?: boolean;
}

interface ImpactPreview {
  time: { min: number; likely: number; max: number };
  cost: { min: number; likely: number; max: number };
  crew: number;
  confidence: number;
}

// ============================================================================
// MOCK DATA
// ============================================================================

const MOCK_PACKAGES: PackageCardData[] = [
  {
    id: 'podcast-studio',
    name: 'Podcast Studio Day',
    namePl: 'Dzień Podcastowy w Studiu',
    description: 'Full podcast recording with professional setup',
    descriptionPl: 'Pełna realizacja podcastu z profesjonalnym setupem',
    typicalDurationLabel: '4-8h',
    priceRange: { min: 5200, max: 12000 },
    bestFor: ['Podcast', 'YouTube'],
    bestForPl: ['Podcast', 'YouTube'],
    badges: ['Popular'],
    isPopular: true,
  },
  {
    id: 'explainer-90s',
    name: 'Explainer Video 90s',
    namePl: 'Explainer Video 90s',
    description: 'Animated explainer for your SaaS product',
    descriptionPl: 'Animowany explainer dla Twojego SaaS',
    typicalDurationLabel: '1-2 weeks',
    priceRange: { min: 7500, max: 15000 },
    bestFor: ['Homepage', 'Product Launch'],
    bestForPl: ['Strona główna', 'Launch produktu'],
    badges: ['Motion'],
  },
  {
    id: 'interview-series',
    name: 'Interview Series',
    namePl: 'Seria Wywiadów',
    description: 'Professional interview production',
    descriptionPl: 'Profesjonalna produkcja wywiadów',
    typicalDurationLabel: '6-10h',
    priceRange: { min: 6000, max: 14000 },
    bestFor: ['Leadership', 'Brand Story'],
    bestForPl: ['Leadership', 'Brand Story'],
    badges: [],
  },
  {
    id: 'content-day',
    name: 'Content Day',
    namePl: 'Content Day',
    description: 'Bulk content creation in one shoot day',
    descriptionPl: 'Bulk tworzenie contentu w jeden dzień',
    typicalDurationLabel: '8h',
    priceRange: { min: 8000, max: 18000 },
    bestFor: ['Social Media', 'Marketing'],
    bestForPl: ['Social Media', 'Marketing'],
    badges: ['Best Value'],
    isNew: true,
  },
];

const SMART_QUESTIONS: PackageParameter[] = [
  {
    id: 'people_count',
    name: 'people_on_set',
    label: 'How many people on camera?',
    labelPl: 'Ile osób przed kamerą?',
    uiType: 'chips',
    defaultValue: '1-5',
    allowedValues: ['1-2', '3-5', '6-10', '10+'],
    impactWeight: 'high',
    affects: ['time', 'crew'],
    isRequired: true,
    helpText: 'More people = more mics, more complex setup',
    helpTextPl: 'Więcej osób = więcej mikrofonów, bardziej złożony setup',
  },
  {
    id: 'cameras',
    name: 'cameras',
    label: 'Camera coverage',
    labelPl: 'Ile kamer?',
    uiType: 'slider',
    defaultValue: 2,
    range: { min: 1, max: 4 },
    impactWeight: 'high',
    affects: ['time', 'cost', 'gear'],
    isRequired: false,
  },
  {
    id: 'location_type',
    name: 'location',
    label: 'Where?',
    labelPl: 'Gdzie kręcimy?',
    uiType: 'chips',
    defaultValue: 'studio',
    allowedValues: ['studio', 'your_office', 'outdoor', 'multiple'],
    impactWeight: 'medium',
    affects: ['time', 'cost'],
    isRequired: true,
  },
  {
    id: 'rush_level',
    name: 'rush',
    label: 'Timeline',
    labelPl: 'Kiedy potrzebne?',
    uiType: 'chips',
    defaultValue: 'standard',
    allowedValues: ['relaxed', 'standard', 'rush', 'asap'],
    impactWeight: 'high',
    affects: ['cost'],
    isRequired: false,
  },
];

// ============================================================================
// MAIN COMPONENT
// ============================================================================

interface OrderWizardV4Props {
  onComplete?: (order: any) => void;
  onCancel?: () => void;
  clientId?: string;
}

export const OrderWizardV4: React.FC<OrderWizardV4Props> = ({
  onComplete,
  onCancel: _onCancel,
  clientId: _clientId,
}) => {
  void _onCancel; // Will be used for cancel button
  void _clientId; // Will be used for client context
  const [state, setState] = useState<WizardState>({
    step: 1,
    selectedPackageId: null,
    parameters: {},
    selectedModules: [],
    selectedVariant: 'B',
    preferredDate: '',
    locationDetails: '',
    additionalNotes: '',
  });

  const [impact, setImpact] = useState<ImpactPreview>({
    time: { min: 4, likely: 6, max: 8 },
    cost: { min: 5200, likely: 7200, max: 9800 },
    crew: 4,
    confidence: 0.75,
  });

  // Recompute impact when params change
  const recomputeImpact = useCallback((params: Record<string, any>) => {
    // Simplified impact calculation
    let baseCost = 6000;
    let baseDuration = 6;
    let crew = 4;

    if (params.people_count === '6-10' || params.people_count === '10+') {
      baseCost += 1500;
      crew += 1;
    }
    if (params.cameras > 2) {
      baseCost += (params.cameras - 2) * 800;
      crew += 1;
    }
    if (params.location_type === 'multiple') {
      baseCost += 2000;
      baseDuration += 2;
    }
    if (params.rush_level === 'rush') {
      baseCost *= 1.25;
    } else if (params.rush_level === 'asap') {
      baseCost *= 1.5;
    }

    setImpact({
      time: { min: baseDuration - 2, likely: baseDuration, max: baseDuration + 2 },
      cost: { min: baseCost * 0.85, likely: baseCost, max: baseCost * 1.2 },
      crew,
      confidence: Object.keys(params).length > 2 ? 0.85 : 0.7,
    });
  }, []);

  const updateParameter = (key: string, value: any) => {
    const newParams = { ...state.parameters, [key]: value };
    setState(prev => ({ ...prev, parameters: newParams }));
    recomputeImpact(newParams);
  };

  const selectedPackage = MOCK_PACKAGES.find(p => p.id === state.selectedPackageId);

  const canProceed = () => {
    if (state.step === 1) return !!state.selectedPackageId;
    if (state.step === 2) return Object.keys(state.parameters).length >= 2;
    if (state.step === 3) return !!state.selectedVariant;
    return true;
  };

  const goNext = () => {
    if (state.step < 4) {
      setState(prev => ({ ...prev, step: (prev.step + 1) as any }));
    }
  };

  const goBack = () => {
    if (state.step > 1) {
      setState(prev => ({ ...prev, step: (prev.step - 1) as any }));
    }
  };

  const handleComplete = () => {
    onComplete?.({
      packageId: state.selectedPackageId,
      parameters: state.parameters,
      modules: state.selectedModules,
      variant: state.selectedVariant,
      preferredDate: state.preferredDate,
      locationDetails: state.locationDetails,
      notes: state.additionalNotes,
      estimatedCost: impact.cost.likely,
    });
  };

  return (
    <div className="owv4-wizard">
      {/* Progress Header */}
      <div className="owv4-progress">
        {[1, 2, 3, 4].map(step => (
          <div 
            key={step} 
            className={`owv4-progress-step ${state.step >= step ? 'owv4-progress-step--active' : ''} ${state.step === step ? 'owv4-progress-step--current' : ''}`}
          >
            <div className="owv4-step-number">{state.step > step ? <Check className="w-4 h-4" /> : step}</div>
            <div className="owv4-step-label">
              {step === 1 && 'Package'}
              {step === 2 && 'Customize'}
              {step === 3 && 'Plan & Quote'}
              {step === 4 && 'Confirm'}
            </div>
          </div>
        ))}
      </div>

      {/* Step Content */}
      <div className="owv4-content">
        {state.step === 1 && (
          <Step1PackageSelect
            packages={MOCK_PACKAGES}
            selectedId={state.selectedPackageId}
            onSelect={id => setState(prev => ({ ...prev, selectedPackageId: id }))}
          />
        )}
        {state.step === 2 && (
          <Step2SmartCustomize
            packageName={selectedPackage?.namePl || ''}
            questions={SMART_QUESTIONS}
            answers={state.parameters}
            onAnswer={updateParameter}
            impact={impact}
          />
        )}
        {state.step === 3 && (
          <Step3PlanQuote
            packageName={selectedPackage?.namePl || ''}
            impact={impact}
            selectedVariant={state.selectedVariant}
            onSelectVariant={v => setState(prev => ({ ...prev, selectedVariant: v }))}
            parameters={state.parameters}
          />
        )}
        {state.step === 4 && (
          <Step4ConfirmPay
            packageName={selectedPackage?.namePl || ''}
            variant={state.selectedVariant}
            impact={impact}
            parameters={state.parameters}
            preferredDate={state.preferredDate}
            onDateChange={d => setState(prev => ({ ...prev, preferredDate: d }))}
            locationDetails={state.locationDetails}
            onLocationChange={l => setState(prev => ({ ...prev, locationDetails: l }))}
            notes={state.additionalNotes}
            onNotesChange={n => setState(prev => ({ ...prev, additionalNotes: n }))}
          />
        )}
      </div>

      {/* Footer Actions */}
      <div className="owv4-footer">
        <div className="owv4-footer-left">
          {state.step > 1 && (
            <Button variant="ghost" onClick={goBack}>
              <ChevronLeft className="w-4 h-4 mr-1" /> Wstecz
            </Button>
          )}
        </div>
        <div className="owv4-footer-right">
          {state.step < 4 ? (
            <Button onClick={goNext} disabled={!canProceed()}>
              Dalej <ChevronRight className="w-4 h-4 ml-1" />
            </Button>
          ) : (
            <Button onClick={handleComplete} className="bg-green-600 hover:bg-green-700">
              <CreditCard className="w-4 h-4 mr-2" /> Potwierdź i zapłać
            </Button>
          )}
        </div>
      </div>

      <style>{`
        .owv4-wizard {
          max-width: 1000px;
          margin: 0 auto;
          padding: 24px;
          min-height: 100vh;
          display: flex;
          flex-direction: column;
        }

        .owv4-progress {
          display: flex;
          justify-content: center;
          gap: 8px;
          margin-bottom: 32px;
        }

        .owv4-progress-step {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 8px;
          flex: 1;
          max-width: 120px;
          opacity: 0.4;
        }

        .owv4-progress-step--active {
          opacity: 1;
        }

        .owv4-step-number {
          width: 32px;
          height: 32px;
          border-radius: 50%;
          background: #e5e7eb;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 600;
          font-size: 14px;
        }

        .owv4-progress-step--active .owv4-step-number {
          background: #3b82f6;
          color: white;
        }

        .owv4-progress-step--current .owv4-step-number {
          box-shadow: 0 0 0 4px rgba(59, 130, 246, 0.2);
        }

        .owv4-step-label {
          font-size: 12px;
          color: #6b7280;
        }

        .owv4-progress-step--active .owv4-step-label {
          color: #111827;
          font-weight: 500;
        }

        .owv4-content {
          flex: 1;
          padding-bottom: 80px;
        }

        .owv4-footer {
          position: fixed;
          bottom: 0;
          left: 0;
          right: 0;
          background: white;
          border-top: 1px solid #e5e7eb;
          padding: 16px 24px;
          display: flex;
          justify-content: space-between;
          z-index: 100;
        }
      `}</style>
    </div>
  );
};

// ============================================================================
// STEP 1: PACKAGE SELECT
// ============================================================================

const Step1PackageSelect: React.FC<{
  packages: PackageCardData[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}> = ({ packages, selectedId, onSelect }) => {
  const [filter, setFilter] = useState<string>('all');

  const filteredPackages = packages.filter(p => {
    if (filter === 'all') return true;
    return p.badges.includes(filter) || p.bestFor.includes(filter);
  });

  return (
    <div className="owv4-step1">
      <div className="owv4-step-header">
        <h2>Wybierz pakiet</h2>
        <p>Każdy pakiet jest w pełni konfigurowalny w następnym kroku</p>
      </div>

      {/* Filters */}
      <div className="owv4-filters">
        <button 
          className={`owv4-filter ${filter === 'all' ? 'owv4-filter--active' : ''}`}
          onClick={() => setFilter('all')}
        >
          Wszystkie
        </button>
        <button 
          className={`owv4-filter ${filter === 'Popular' ? 'owv4-filter--active' : ''}`}
          onClick={() => setFilter('Popular')}
        >
          ⭐ Popularne
        </button>
        <button 
          className={`owv4-filter ${filter === 'Podcast' ? 'owv4-filter--active' : ''}`}
          onClick={() => setFilter('Podcast')}
        >
          🎙️ Podcast
        </button>
        <button 
          className={`owv4-filter ${filter === 'Social Media' ? 'owv4-filter--active' : ''}`}
          onClick={() => setFilter('Social Media')}
        >
          📱 Social
        </button>
      </div>

      {/* Package Grid */}
      <div className="owv4-packages-grid">
        {filteredPackages.map(pkg => (
          <div
            key={pkg.id}
            className={`owv4-package-card ${selectedId === pkg.id ? 'owv4-package-card--selected' : ''}`}
            onClick={() => onSelect(pkg.id)}
          >
            {pkg.isPopular && (
              <div className="owv4-package-badge owv4-badge--popular">
                <Star className="w-3 h-3" /> Popular
              </div>
            )}
            {pkg.isNew && (
              <div className="owv4-package-badge owv4-badge--new">
                New
              </div>
            )}
            <h3>{pkg.namePl}</h3>
            <p className="owv4-package-desc">{pkg.descriptionPl}</p>
            <div className="owv4-package-meta">
              <div className="owv4-meta-item">
                <Clock className="w-4 h-4" />
                <span>{pkg.typicalDurationLabel}</span>
              </div>
              <div className="owv4-meta-item">
                <DollarSign className="w-4 h-4" />
                <span>{pkg.priceRange.min.toLocaleString()}–{pkg.priceRange.max.toLocaleString()} zł</span>
              </div>
            </div>
            <div className="owv4-package-best-for">
              <span className="owv4-best-label">Best for:</span>
              {pkg.bestForPl.map(b => (
                <Badge key={b} variant="secondary">{b}</Badge>
              ))}
            </div>
            <div className="owv4-package-check">
              {selectedId === pkg.id && <Check className="w-5 h-5 text-blue-600" />}
            </div>
          </div>
        ))}
      </div>

      <style>{`
        .owv4-step-header {
          text-align: center;
          margin-bottom: 24px;
        }

        .owv4-step-header h2 {
          font-size: 24px;
          font-weight: 700;
          margin-bottom: 8px;
        }

        .owv4-step-header p {
          color: #6b7280;
        }

        .owv4-filters {
          display: flex;
          justify-content: center;
          gap: 8px;
          margin-bottom: 24px;
          flex-wrap: wrap;
        }

        .owv4-filter {
          padding: 8px 16px;
          border: 1px solid #d1d5db;
          background: white;
          border-radius: 20px;
          font-size: 14px;
          cursor: pointer;
          transition: all 0.2s;
        }

        .owv4-filter:hover {
          border-color: #3b82f6;
        }

        .owv4-filter--active {
          background: #3b82f6;
          color: white;
          border-color: #3b82f6;
        }

        .owv4-packages-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
          gap: 16px;
        }

        .owv4-package-card {
          padding: 20px;
          cursor: pointer;
          transition: all 0.2s;
          position: relative;
          border: 2px solid transparent;
        }

        .owv4-package-card:hover {
          box-shadow: 0 4px 12px rgba(0,0,0,0.1);
        }

        .owv4-package-card--selected {
          border-color: #3b82f6;
          background: #eff6ff;
        }

        .owv4-package-badge {
          position: absolute;
          top: 12px;
          right: 12px;
          padding: 4px 8px;
          border-radius: 12px;
          font-size: 11px;
          font-weight: 600;
          display: flex;
          align-items: center;
          gap: 4px;
        }

        .owv4-badge--popular {
          background: #fef3c7;
          color: #92400e;
        }

        .owv4-badge--new {
          background: #d1fae5;
          color: #065f46;
        }

        .owv4-package-card h3 {
          font-size: 18px;
          font-weight: 600;
          margin-bottom: 8px;
          padding-right: 60px;
        }

        .owv4-package-desc {
          color: #6b7280;
          font-size: 14px;
          margin-bottom: 16px;
        }

        .owv4-package-meta {
          display: flex;
          gap: 16px;
          margin-bottom: 12px;
        }

        .owv4-meta-item {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 13px;
          color: #374151;
        }

        .owv4-package-best-for {
          display: flex;
          align-items: center;
          gap: 6px;
          flex-wrap: wrap;
        }

        .owv4-best-label {
          font-size: 12px;
          color: #9ca3af;
        }

        .owv4-package-check {
          position: absolute;
          bottom: 16px;
          right: 16px;
        }
      `}</style>
    </div>
  );
};

// ============================================================================
// STEP 2: SMART CUSTOMIZE
// ============================================================================

const Step2SmartCustomize: React.FC<{
  packageName: string;
  questions: PackageParameter[];
  answers: Record<string, any>;
  onAnswer: (key: string, value: any) => void;
  impact: ImpactPreview;
}> = ({ packageName, questions, answers, onAnswer, impact }) => {
  // Only show high-impact questions
  const smartQuestions = questions.filter(q => q.impactWeight === 'high' || !answers[q.id]);

  return (
    <div className="owv4-step2">
      <div className="owv4-step-header">
        <h2>Dopasuj {packageName}</h2>
        <p>Odpowiedz na kilka pytań, a my dobierzemy optymalną konfigurację</p>
      </div>

      {/* Live Impact Bar */}
      <div className="owv4-impact-bar">
        <div className="owv4-impact-item">
          <Clock className="w-5 h-5 text-blue-600" />
          <div className="owv4-impact-values">
            <span className="owv4-impact-likely">{impact.time.likely}h</span>
            <span className="owv4-impact-range">{impact.time.min}–{impact.time.max}h</span>
          </div>
          <span className="owv4-impact-label">Czas produkcji</span>
        </div>
        <div className="owv4-impact-divider" />
        <div className="owv4-impact-item">
          <DollarSign className="w-5 h-5 text-green-600" />
          <div className="owv4-impact-values">
            <span className="owv4-impact-likely">{Math.round(impact.cost.likely).toLocaleString()} zł</span>
            <span className="owv4-impact-range">{Math.round(impact.cost.min).toLocaleString()}–{Math.round(impact.cost.max).toLocaleString()}</span>
          </div>
          <span className="owv4-impact-label">Szacowany koszt</span>
        </div>
        <div className="owv4-impact-divider" />
        <div className="owv4-impact-item">
          <Users className="w-5 h-5 text-purple-600" />
          <div className="owv4-impact-values">
            <span className="owv4-impact-likely">{impact.crew}</span>
          </div>
          <span className="owv4-impact-label">Ekipa</span>
        </div>
        <div className="owv4-impact-confidence">
          <div 
            className="owv4-confidence-bar"
            style={{ width: `${impact.confidence * 100}%` }}
          />
          <span>{Math.round(impact.confidence * 100)}% pewności</span>
        </div>
      </div>

      {/* Questions */}
      <div className="owv4-questions">
        {smartQuestions.slice(0, 4).map((q, idx) => (
          <Card key={q.id} className="owv4-question-card">
            <div className="owv4-question-header">
              <span className="owv4-question-number">{idx + 1}</span>
              <h4>{q.labelPl}</h4>
              {q.impactWeight === 'high' && (
                <Badge className="bg-red-100 text-red-800">Duży wpływ</Badge>
              )}
            </div>
            {q.helpTextPl && (
              <p className="owv4-question-help">{q.helpTextPl}</p>
            )}
            
            {q.uiType === 'chips' && q.allowedValues && (
              <div className="owv4-chips">
                {q.allowedValues.map(val => (
                  <button
                    key={val}
                    className={`owv4-chip ${answers[q.id] === val ? 'owv4-chip--selected' : ''}`}
                    onClick={() => onAnswer(q.id, val)}
                  >
                    {val}
                  </button>
                ))}
              </div>
            )}

            {q.uiType === 'slider' && q.range && (
              <div className="owv4-slider-container">
                <input
                  type="range"
                  min={q.range.min}
                  max={q.range.max}
                  value={answers[q.id] || q.defaultValue}
                  onChange={e => onAnswer(q.id, parseInt(e.target.value))}
                  className="owv4-slider"
                />
                <div className="owv4-slider-labels">
                  <span>{q.range.min}</span>
                  <span className="owv4-slider-value">{answers[q.id] || q.defaultValue}</span>
                  <span>{q.range.max}</span>
                </div>
              </div>
            )}
          </Card>
        ))}
      </div>

      {/* Next Best Action */}
      <div className="owv4-nba">
        <Zap className="w-5 h-5 text-blue-600" />
        <span>
          {Object.keys(answers).length < 2 
            ? 'Odpowiedz na pytania, by zobaczyć dokładniejszą wycenę'
            : 'Świetnie! Mamy wystarczająco informacji, by przygotować wycenę'}
        </span>
      </div>

      <style>{`
        .owv4-step2 {
          max-width: 700px;
          margin: 0 auto;
        }

        .owv4-impact-bar {
          display: flex;
          align-items: center;
          gap: 20px;
          padding: 20px 24px;
          background: linear-gradient(135deg, #f8fafc, #f1f5f9);
          border-radius: 12px;
          margin-bottom: 32px;
          flex-wrap: wrap;
        }

        .owv4-impact-item {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 4px;
        }

        .owv4-impact-values {
          display: flex;
          flex-direction: column;
          align-items: center;
        }

        .owv4-impact-likely {
          font-size: 20px;
          font-weight: 700;
        }

        .owv4-impact-range {
          font-size: 12px;
          color: #6b7280;
        }

        .owv4-impact-label {
          font-size: 11px;
          color: #9ca3af;
          text-transform: uppercase;
        }

        .owv4-impact-divider {
          width: 1px;
          height: 40px;
          background: #d1d5db;
        }

        .owv4-impact-confidence {
          margin-left: auto;
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 12px;
          color: #6b7280;
        }

        .owv4-confidence-bar {
          height: 4px;
          background: #3b82f6;
          border-radius: 2px;
          min-width: 40px;
          max-width: 80px;
        }

        .owv4-questions {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .owv4-question-card {
          padding: 20px;
        }

        .owv4-question-header {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 12px;
        }

        .owv4-question-number {
          width: 24px;
          height: 24px;
          background: #3b82f6;
          color: white;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 12px;
          font-weight: 600;
        }

        .owv4-question-header h4 {
          margin: 0;
          font-size: 16px;
          font-weight: 600;
        }

        .owv4-question-help {
          font-size: 13px;
          color: #6b7280;
          margin-bottom: 16px;
          padding-left: 36px;
        }

        .owv4-chips {
          display: flex;
          gap: 10px;
          flex-wrap: wrap;
          padding-left: 36px;
        }

        .owv4-chip {
          padding: 10px 20px;
          border: 2px solid #d1d5db;
          background: white;
          border-radius: 8px;
          font-size: 14px;
          cursor: pointer;
          transition: all 0.2s;
        }

        .owv4-chip:hover {
          border-color: #3b82f6;
        }

        .owv4-chip--selected {
          background: #3b82f6;
          border-color: #3b82f6;
          color: white;
        }

        .owv4-slider-container {
          padding: 0 36px;
        }

        .owv4-slider {
          width: 100%;
          height: 8px;
          border-radius: 4px;
          -webkit-appearance: none;
          background: #e5e7eb;
        }

        .owv4-slider::-webkit-slider-thumb {
          -webkit-appearance: none;
          width: 24px;
          height: 24px;
          border-radius: 50%;
          background: #3b82f6;
          cursor: pointer;
        }

        .owv4-slider-labels {
          display: flex;
          justify-content: space-between;
          margin-top: 8px;
          font-size: 12px;
          color: #6b7280;
        }

        .owv4-slider-value {
          font-weight: 700;
          color: #3b82f6;
          font-size: 16px;
        }

        .owv4-nba {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 16px 20px;
          background: #eff6ff;
          border-radius: 8px;
          margin-top: 24px;
          font-size: 14px;
        }
      `}</style>
    </div>
  );
};

// ============================================================================
// STEP 3: PLAN & QUOTE
// ============================================================================

const Step3PlanQuote: React.FC<{
  packageName: string;
  impact: ImpactPreview;
  selectedVariant: 'A' | 'B' | 'C';
  onSelectVariant: (v: 'A' | 'B' | 'C') => void;
  parameters: Record<string, any>;
}> = ({ packageName: _packageName, impact, selectedVariant, onSelectVariant, parameters }) => {
  void _packageName; // Reserved for future header display
  const variants: QuoteVariant[] = [
    {
      variant: 'A',
      label: 'Budget',
      labelPl: 'Oszczędny',
      price: Math.round(impact.cost.min),
      duration: `${impact.time.min}h`,
      crew: impact.crew - 1,
      features: ['1 kamera', 'Podstawowy setup', 'Standard edit'],
    },
    {
      variant: 'B',
      label: 'Recommended',
      labelPl: 'Rekomendowany',
      price: Math.round(impact.cost.likely),
      duration: `${impact.time.likely}h`,
      crew: impact.crew,
      features: ['2 kamery', 'Full setup', 'Premium edit', 'Color grading'],
      isRecommended: true,
    },
    {
      variant: 'C',
      label: 'Premium',
      labelPl: 'Premium',
      price: Math.round(impact.cost.max),
      duration: `${impact.time.max}h`,
      crew: impact.crew + 1,
      features: ['3 kamery', 'Full setup + B-roll', 'Premium edit', 'Color grading', 'Motion graphics'],
    },
  ];

  const [showTimeline, setShowTimeline] = useState(true);

  return (
    <div className="owv4-step3">
      <div className="owv4-step-header">
        <h2>Wybierz wariant</h2>
        <p>Każdy wariant bazuje na Twoich odpowiedziach</p>
      </div>

      {/* Quote Cards */}
      <div className="owv4-quote-grid">
        {variants.map(v => (
          <div
            key={v.variant}
            className={`owv4-quote-card ${selectedVariant === v.variant ? 'owv4-quote-card--selected' : ''} ${v.isRecommended ? 'owv4-quote-card--recommended' : ''}`}
            onClick={() => onSelectVariant(v.variant)}
          >
            {v.isRecommended && (
              <div className="owv4-recommended-badge">
                <Star className="w-3 h-3" /> Rekomendowany
              </div>
            )}
            <div className="owv4-quote-variant">{v.variant}</div>
            <div className="owv4-quote-label">{v.labelPl}</div>
            <div className="owv4-quote-price">{v.price.toLocaleString()} zł</div>
            <div className="owv4-quote-meta">
              <div className="owv4-quote-meta-item">
                <Clock className="w-4 h-4" /> {v.duration}
              </div>
              <div className="owv4-quote-meta-item">
                <Users className="w-4 h-4" /> {v.crew} osób
              </div>
            </div>
            <ul className="owv4-quote-features">
              {v.features.map(f => (
                <li key={f}><Check className="w-4 h-4 text-green-600" /> {f}</li>
              ))}
            </ul>
            <div className="owv4-quote-check">
              {selectedVariant === v.variant && <Check className="w-5 h-5 text-blue-600" />}
            </div>
          </div>
        ))}
      </div>

      {/* Timeline Preview */}
      <Card className="owv4-timeline-card">
        <div className="owv4-timeline-header">
          <h4><Calendar className="w-4 h-4" /> Day Plan Preview</h4>
          <button onClick={() => setShowTimeline(!showTimeline)}>
            {showTimeline ? 'Ukryj' : 'Pokaż'}
          </button>
        </div>
        {showTimeline && (
          <div className="owv4-timeline">
            <div className="owv4-timeline-block owv4-block--call">
              <span className="owv4-block-time">08:00</span>
              <span className="owv4-block-name">Call Time</span>
            </div>
            <div className="owv4-timeline-block owv4-block--setup">
              <span className="owv4-block-time">08:30</span>
              <span className="owv4-block-name">Setup</span>
              <span className="owv4-block-duration">45 min</span>
            </div>
            <div className="owv4-timeline-block owv4-block--record">
              <span className="owv4-block-time">09:15</span>
              <span className="owv4-block-name">Recording Session 1</span>
              <span className="owv4-block-duration">90 min</span>
            </div>
            <div className="owv4-timeline-block owv4-block--break">
              <span className="owv4-block-time">10:45</span>
              <span className="owv4-block-name">Coffee Break</span>
              <span className="owv4-block-duration">15 min</span>
            </div>
            <div className="owv4-timeline-block owv4-block--przestawka">
              <span className="owv4-block-time">11:00</span>
              <span className="owv4-block-name">Przestawka</span>
              <span className="owv4-block-duration">25 min</span>
            </div>
            <div className="owv4-timeline-block owv4-block--record">
              <span className="owv4-block-time">11:25</span>
              <span className="owv4-block-name">Recording Session 2</span>
              <span className="owv4-block-duration">60 min</span>
            </div>
            <div className="owv4-timeline-block owv4-block--lunch">
              <span className="owv4-block-time">12:30</span>
              <span className="owv4-block-name">Lunch</span>
              <span className="owv4-block-duration">45 min</span>
            </div>
            <div className="owv4-timeline-block owv4-block--wrap">
              <span className="owv4-block-time">15:00</span>
              <span className="owv4-block-name">Wrap</span>
            </div>
          </div>
        )}
      </Card>

      {/* Assumptions */}
      <Card className="owv4-assumptions-card">
        <h4><Info className="w-4 h-4" /> Założenia wyceny</h4>
        <div className="owv4-assumptions-grid">
          <div className="owv4-assumption">
            <span className="owv4-assumption-label">Osoby na planie</span>
            <span className="owv4-assumption-value">{parameters.people_count || '1-5'}</span>
          </div>
          <div className="owv4-assumption">
            <span className="owv4-assumption-label">Kamery</span>
            <span className="owv4-assumption-value">{parameters.cameras || 2}</span>
          </div>
          <div className="owv4-assumption">
            <span className="owv4-assumption-label">Lokacja</span>
            <span className="owv4-assumption-value">{parameters.location_type || 'studio'}</span>
          </div>
          <div className="owv4-assumption">
            <span className="owv4-assumption-label">Timeline</span>
            <span className="owv4-assumption-value">{parameters.rush_level || 'standard'}</span>
          </div>
        </div>
      </Card>

      <style>{`
        .owv4-step3 {
          max-width: 900px;
          margin: 0 auto;
        }

        .owv4-quote-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 16px;
          margin-bottom: 24px;
        }

        @media (max-width: 768px) {
          .owv4-quote-grid {
            grid-template-columns: 1fr;
          }
        }

        .owv4-quote-card {
          padding: 24px;
          cursor: pointer;
          border: 2px solid transparent;
          transition: all 0.2s;
          position: relative;
          text-align: center;
        }

        .owv4-quote-card:hover {
          box-shadow: 0 4px 12px rgba(0,0,0,0.1);
        }

        .owv4-quote-card--selected {
          border-color: #3b82f6;
        }

        .owv4-quote-card--recommended {
          background: #f0f9ff;
        }

        .owv4-recommended-badge {
          position: absolute;
          top: -10px;
          left: 50%;
          transform: translateX(-50%);
          padding: 4px 12px;
          background: #3b82f6;
          color: white;
          border-radius: 12px;
          font-size: 11px;
          display: flex;
          align-items: center;
          gap: 4px;
          white-space: nowrap;
        }

        .owv4-quote-variant {
          width: 40px;
          height: 40px;
          background: #3b82f6;
          color: white;
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 700;
          font-size: 18px;
          margin: 0 auto 8px;
        }

        .owv4-quote-label {
          font-size: 14px;
          color: #6b7280;
          margin-bottom: 8px;
        }

        .owv4-quote-price {
          font-size: 28px;
          font-weight: 700;
          margin-bottom: 12px;
        }

        .owv4-quote-meta {
          display: flex;
          justify-content: center;
          gap: 16px;
          margin-bottom: 16px;
        }

        .owv4-quote-meta-item {
          display: flex;
          align-items: center;
          gap: 4px;
          font-size: 13px;
          color: #6b7280;
        }

        .owv4-quote-features {
          list-style: none;
          padding: 0;
          margin: 0;
          text-align: left;
        }

        .owv4-quote-features li {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 4px 0;
          font-size: 13px;
        }

        .owv4-quote-check {
          position: absolute;
          top: 16px;
          right: 16px;
        }

        .owv4-timeline-card {
          padding: 20px;
          margin-bottom: 16px;
        }

        .owv4-timeline-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 16px;
        }

        .owv4-timeline-header h4 {
          display: flex;
          align-items: center;
          gap: 8px;
          margin: 0;
          font-size: 14px;
        }

        .owv4-timeline-header button {
          background: none;
          border: none;
          color: #3b82f6;
          cursor: pointer;
          font-size: 13px;
        }

        .owv4-timeline {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .owv4-timeline-block {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 10px 16px;
          border-radius: 6px;
        }

        .owv4-block-time {
          font-weight: 600;
          font-size: 13px;
          min-width: 50px;
        }

        .owv4-block-name {
          flex: 1;
          font-size: 14px;
        }

        .owv4-block-duration {
          font-size: 12px;
          color: #6b7280;
        }

        .owv4-block--call { background: #f3f4f6; }
        .owv4-block--setup { background: #dbeafe; }
        .owv4-block--record { background: #d1fae5; }
        .owv4-block--przestawka { background: #fef3c7; }
        .owv4-block--break { background: #f3e8ff; }
        .owv4-block--lunch { background: #fce7f3; }
        .owv4-block--wrap { background: #f3f4f6; }

        .owv4-assumptions-card {
          padding: 20px;
        }

        .owv4-assumptions-card h4 {
          display: flex;
          align-items: center;
          gap: 8px;
          margin: 0 0 16px;
          font-size: 14px;
        }

        .owv4-assumptions-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 16px;
        }

        @media (max-width: 600px) {
          .owv4-assumptions-grid {
            grid-template-columns: repeat(2, 1fr);
          }
        }

        .owv4-assumption {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .owv4-assumption-label {
          font-size: 12px;
          color: #6b7280;
        }

        .owv4-assumption-value {
          font-weight: 600;
        }
      `}</style>
    </div>
  );
};

// ============================================================================
// STEP 4: CONFIRM & PAY
// ============================================================================

const Step4ConfirmPay: React.FC<{
  packageName: string;
  variant: 'A' | 'B' | 'C';
  impact: ImpactPreview;
  parameters: Record<string, any>;
  preferredDate: string;
  onDateChange: (d: string) => void;
  locationDetails: string;
  onLocationChange: (l: string) => void;
  notes: string;
  onNotesChange: (n: string) => void;
}> = ({ packageName, variant, impact, parameters: _parameters, preferredDate, onDateChange, locationDetails, onLocationChange, notes, onNotesChange }) => {
  void _parameters; // Will be used for summary display
  const variantLabels = { A: 'Oszczędny', B: 'Rekomendowany', C: 'Premium' };
  const price = variant === 'A' ? impact.cost.min : variant === 'B' ? impact.cost.likely : impact.cost.max;

  return (
    <div className="owv4-step4">
      <div className="owv4-step-header">
        <h2>Potwierdź zamówienie</h2>
        <p>Sprawdź szczegóły i uzupełnij ostatnie informacje</p>
      </div>

      <div className="owv4-confirm-grid">
        {/* Left: Summary */}
        <div className="owv4-confirm-left">
          <Card className="owv4-summary-card">
            <h4>Podsumowanie</h4>
            <div className="owv4-summary-row">
              <span>Pakiet</span>
              <span className="owv4-summary-value">{packageName}</span>
            </div>
            <div className="owv4-summary-row">
              <span>Wariant</span>
              <Badge>{variantLabels[variant]}</Badge>
            </div>
            <div className="owv4-summary-row owv4-summary-row--total">
              <span>Do zapłaty</span>
              <span className="owv4-summary-price">{Math.round(price).toLocaleString()} zł</span>
            </div>
          </Card>

          <Card className="owv4-details-card">
            <h4>Szczegóły produkcji</h4>
            <div className="owv4-detail-field">
              <label>Preferowana data</label>
              <input 
                type="date" 
                value={preferredDate}
                onChange={e => onDateChange(e.target.value)}
              />
            </div>
            <div className="owv4-detail-field">
              <label>Lokalizacja / szczegóły</label>
              <input 
                type="text"
                placeholder="np. Warszawa, biuro przy ul. Puławskiej..."
                value={locationDetails}
                onChange={e => onLocationChange(e.target.value)}
              />
            </div>
            <div className="owv4-detail-field">
              <label>Dodatkowe uwagi (opcjonalnie)</label>
              <textarea
                placeholder="Cokolwiek, co powinniśmy wiedzieć..."
                value={notes}
                onChange={e => onNotesChange(e.target.value)}
                rows={3}
              />
            </div>
          </Card>
        </div>

        {/* Right: Payment */}
        <div className="owv4-confirm-right">
          <Card className="owv4-payment-card">
            <h4><CreditCard className="w-4 h-4" /> Płatność</h4>
            <div className="owv4-payment-options">
              <label className="owv4-payment-option owv4-payment-option--selected">
                <input type="radio" name="payment" checked readOnly />
                <div className="owv4-payment-content">
                  <span className="owv4-payment-name">Płatność online</span>
                  <span className="owv4-payment-desc">Karta / BLIK / przelew</span>
                </div>
              </label>
              <label className="owv4-payment-option">
                <input type="radio" name="payment" />
                <div className="owv4-payment-content">
                  <span className="owv4-payment-name">Faktura VAT</span>
                  <span className="owv4-payment-desc">14 dni na zapłatę</span>
                </div>
              </label>
            </div>

            <div className="owv4-trust-badges">
              <div className="owv4-trust-badge">
                <Shield className="w-4 h-4" />
                <span>Bezpieczna płatność</span>
              </div>
              <div className="owv4-trust-badge">
                <Check className="w-4 h-4" />
                <span>Gwarancja jakości</span>
              </div>
            </div>
          </Card>

          <Card className="owv4-next-steps-card">
            <h4>Co dalej?</h4>
            <div className="owv4-next-steps">
              <div className="owv4-next-step">
                <div className="owv4-step-icon">1</div>
                <div className="owv4-step-text">
                  <span>Potwierdzenie zamówienia</span>
                  <span className="owv4-step-desc">Dostaniesz email z podsumowaniem</span>
                </div>
              </div>
              <div className="owv4-next-step">
                <div className="owv4-step-icon">2</div>
                <div className="owv4-step-text">
                  <span>Kontakt od PM</span>
                  <span className="owv4-step-desc">W ciągu 24h</span>
                </div>
              </div>
              <div className="owv4-next-step">
                <div className="owv4-step-icon">3</div>
                <div className="owv4-step-text">
                  <span>Brief i planowanie</span>
                  <span className="owv4-step-desc">Ustalamy szczegóły produkcji</span>
                </div>
              </div>
            </div>
          </Card>
        </div>
      </div>

      <style>{`
        .owv4-step4 {
          max-width: 900px;
          margin: 0 auto;
        }

        .owv4-confirm-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 24px;
        }

        @media (max-width: 768px) {
          .owv4-confirm-grid {
            grid-template-columns: 1fr;
          }
        }

        .owv4-confirm-left,
        .owv4-confirm-right {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .owv4-summary-card,
        .owv4-details-card,
        .owv4-payment-card,
        .owv4-next-steps-card {
          padding: 20px;
        }

        .owv4-summary-card h4,
        .owv4-details-card h4,
        .owv4-payment-card h4,
        .owv4-next-steps-card h4 {
          display: flex;
          align-items: center;
          gap: 8px;
          margin: 0 0 16px;
          font-size: 16px;
        }

        .owv4-summary-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 8px 0;
          border-bottom: 1px solid #f3f4f6;
        }

        .owv4-summary-row--total {
          border-bottom: none;
          padding-top: 16px;
          margin-top: 8px;
          border-top: 2px solid #e5e7eb;
        }

        .owv4-summary-value {
          font-weight: 500;
        }

        .owv4-summary-price {
          font-size: 24px;
          font-weight: 700;
          color: #059669;
        }

        .owv4-detail-field {
          margin-bottom: 16px;
        }

        .owv4-detail-field label {
          display: block;
          font-size: 13px;
          font-weight: 500;
          margin-bottom: 6px;
        }

        .owv4-detail-field input,
        .owv4-detail-field textarea {
          width: 100%;
          padding: 10px 12px;
          border: 1px solid #d1d5db;
          border-radius: 6px;
          font-size: 14px;
        }

        .owv4-detail-field textarea {
          resize: vertical;
        }

        .owv4-payment-options {
          display: flex;
          flex-direction: column;
          gap: 12px;
          margin-bottom: 20px;
        }

        .owv4-payment-option {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 12px 16px;
          border: 2px solid #e5e7eb;
          border-radius: 8px;
          cursor: pointer;
          transition: all 0.2s;
        }

        .owv4-payment-option:hover {
          border-color: #3b82f6;
        }

        .owv4-payment-option--selected {
          border-color: #3b82f6;
          background: #eff6ff;
        }

        .owv4-payment-content {
          display: flex;
          flex-direction: column;
        }

        .owv4-payment-name {
          font-weight: 500;
        }

        .owv4-payment-desc {
          font-size: 12px;
          color: #6b7280;
        }

        .owv4-trust-badges {
          display: flex;
          justify-content: center;
          gap: 24px;
          padding-top: 16px;
          border-top: 1px solid #e5e7eb;
        }

        .owv4-trust-badge {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 12px;
          color: #6b7280;
        }

        .owv4-next-steps {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .owv4-next-step {
          display: flex;
          gap: 12px;
        }

        .owv4-step-icon {
          width: 28px;
          height: 28px;
          background: #3b82f6;
          color: white;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 12px;
          font-weight: 600;
          flex-shrink: 0;
        }

        .owv4-step-text {
          display: flex;
          flex-direction: column;
        }

        .owv4-step-text span:first-child {
          font-weight: 500;
        }

        .owv4-step-desc {
          font-size: 12px;
          color: #6b7280;
        }
      `}</style>
    </div>
  );
};

export default OrderWizardV4;
