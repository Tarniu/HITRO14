/**
 * DAY PLAN GENERATOR COMPONENT
 * 
 * Main UI for generating A/B/C day plan options
 */

import React, { useState, useCallback } from 'react';
import {
  GenerateDayPlanInput,
  DayPlanOptionsResponse,
  DayPlanOption,
  SceneType,
  ParticipantRole,
} from '../../services/dayplan';
import { dayPlanApi, getMockDayPlanOptions } from '../../services/dayplan';
import { presetsApi } from '../../services/dayplan/presets.service';
import { DAYPLAN_PRESETS } from '../../config/dayplanPresets';
// @ts-ignore - Files exist but TS may need rebuild
import DayPlanOptionCard from './DayPlanOptionCard.tsx';
// @ts-ignore
import DayPlanTimeline from './DayPlanTimeline.tsx';
// @ts-ignore
import DayPlanComparison from './DayPlanComparison.tsx';
// @ts-ignore
import SmartQuestionsPanel from './SmartQuestionsPanel.tsx';

// ============================================================================
// SCENE TYPE OPTIONS
// ============================================================================

const SCENE_TYPE_OPTIONS: { value: SceneType; label: string }[] = [
  { value: 'PODCAST', label: 'Podcast' },
  { value: 'INTERVIEW', label: 'Wywiad' },
  { value: 'SOLO_QA', label: 'Q&A Solo' },
  { value: 'PANEL', label: 'Panel' },
  { value: 'BROLL', label: 'B-Roll' },
  { value: 'PRODUCT_DEMO', label: 'Demo produktu' },
  { value: 'TESTIMONIAL', label: 'Testimonial' },
  { value: 'TALKING_HEAD', label: 'Talking Head' },
  { value: 'SOCIAL_CONTENT', label: 'Content Social' },
  { value: 'PHOTO_SESSION', label: 'Sesja foto' },
];

// ============================================================================
// COMPONENT
// ============================================================================

interface DayPlanGeneratorProps {
  projectId: string;
  quoteId?: string;
  initialDate?: string;
  onDayPlanSelected?: (dayPlan: DayPlanOption) => void;
  useMockData?: boolean;
}

export const DayPlanGenerator: React.FC<DayPlanGeneratorProps> = ({
  projectId,
  quoteId,
  initialDate,
  onDayPlanSelected,
  useMockData = false,
}) => {
  // Form state
  const [date, setDate] = useState(initialDate || new Date().toISOString().split('T')[0]);
  const [callTime, setCallTime] = useState('08:00');
  const [locationName, setLocationName] = useState('');
  const [locationType, setLocationType] = useState<'studio' | 'client_office' | 'outdoor' | 'mixed' | 'tbd'>('studio');
  const [sceneTypes, setSceneTypes] = useState<SceneType[]>(['PODCAST']);
  const [participants, setParticipants] = useState<Array<{ name: string; role: ParticipantRole; isOnCamera: boolean }>>([
    { name: 'Host', role: 'HOST', isOnCamera: true },
    { name: 'Gość', role: 'GUEST', isOnCamera: true },
  ]);
  const [estimatedPeopleOnSet, setEstimatedPeopleOnSet] = useState<number | undefined>(undefined);
  const [selectedPresetId, setSelectedPresetId] = useState<string | null>(null);
  const [remotePresets, setRemotePresets] = useState<any[]>([]);

  // Load presets from API
  React.useEffect(() => {
    let mounted = true;
    presetsApi.list().then(p => {
      if (!mounted) return;
      setRemotePresets(p || []);
    }).catch(() => {
      // ignore, fallback to static if needed
    });
    return () => { mounted = false; };
  }, []);


  // UI state
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [response, setResponse] = useState<DayPlanOptionsResponse | null>(null);
  const [selectedVariant, setSelectedVariant] = useState<'A' | 'B' | 'C' | null>(null);
  const [showComparison, setShowComparison] = useState(false);
  const [showTimeline, setShowTimeline] = useState(false);

  // ============================================================================
  // HANDLERS
  // ============================================================================

  const handleGenerate = useCallback(async (options?: { presetApplied?: boolean }) => {
    setLoading(true);
    setError(null);

    try {
      const input: GenerateDayPlanInput = {
        projectId,
        quoteId,
        date,
        callTime,
        locationName: locationName || undefined,
        locationType,
        sceneTypes,
        participants,
        estimatedPeopleOnSet,
      };

      if (options?.presetApplied) {
        input.presetApplied = true;
        if (selectedPresetId) {
          input.presetKey = selectedPresetId;
        }

        // If preset specified a preferred camera count set it (assume B recommended)
        const preset = DAYPLAN_PRESETS.find(p => p.id === selectedPresetId);
        if (preset && preset.default && typeof preset.default.preferredCameraCount === 'number') {
          input.preferredCameraCount = preset.default.preferredCameraCount;
        }
        // Ensure coverage preference is set when using preset
        if (preset && preset.default && preset.default.coveragePreference) {
          input.coveragePreference = preset.default.coveragePreference as 'balanced' | 'budget' | 'premium';
        }
        if (preset && preset.default && preset.default.estimatedPeopleOnSet) {
          input.estimatedPeopleOnSet = preset.default.estimatedPeopleOnSet;
        }
      }

      let result: DayPlanOptionsResponse;

      if (useMockData) {
        // Use mock data for development
        await new Promise(resolve => setTimeout(resolve, 1000));
        result = getMockDayPlanOptions();
      } else {
        result = await dayPlanApi.generateOptions(input);
      }

      setResponse(result);
      setSelectedVariant('B'); // Default to recommended
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Błąd generowania planu');
    } finally {
      setLoading(false);
    }
  }, [projectId, quoteId, date, callTime, locationName, locationType, sceneTypes, participants, estimatedPeopleOnSet, useMockData, selectedPresetId]);

  const handleSelectVariant = useCallback(async (variant: 'A' | 'B' | 'C') => {
    setSelectedVariant(variant);
    
    if (response && onDayPlanSelected) {
      const option = response.options.find(o => o.variant === variant);
      if (option) {
        onDayPlanSelected(option);
      }
    }
  }, [response, onDayPlanSelected]);

  const handleAddParticipant = useCallback(() => {
    setParticipants(prev => [
      ...prev,
      { name: `Uczestnik ${prev.length + 1}`, role: 'GUEST', isOnCamera: true },
    ]);
  }, []);

  const handleRemoveParticipant = useCallback((index: number) => {
    setParticipants(prev => prev.filter((_, i) => i !== index));
  }, []);

  const handleToggleSceneType = useCallback((type: SceneType) => {
    setSceneTypes(prev => {
      if (prev.includes(type)) {
        return prev.filter(t => t !== type);
      }
      return [...prev, type];
    });
  }, []);

  // ============================================================================
  // RENDER
  // ============================================================================

  const selectedOption = response?.options.find(o => o.variant === selectedVariant);

  return (
    <div className="day-plan-generator">
      {/* Header */}
      <div className="dp-header">
        <h2>🗓️ Auto Day Plan Generator</h2>
        <p className="dp-subtitle">
          Wygeneruj plan dnia zdjęciowego z przestawkami, crew i sprzętem
        </p>
      </div>

      {/* Input Form */}
      {!response && (
        <div className="dp-form">
          {/* Date & Time */}
          <div className="dp-form-row">
            <div className="dp-field">
              <label>Data zdjęć</label>
              <input
                type="date"
                value={date}
                onChange={e => setDate(e.target.value)}
              />
            </div>
            <div className="dp-field">
              <label>Call Time</label>
              <input
                type="time"
                value={callTime}
                onChange={e => setCallTime(e.target.value)}
              />
            </div>
          </div>

          {/* Location */}
          <div className="dp-form-row">
            <div className="dp-field">
              <label>Lokacja</label>
              <input
                type="text"
                placeholder="np. Studio Hitro"
                value={locationName}
                onChange={e => setLocationName(e.target.value)}
              />
            </div>
            <div className="dp-field">
              <label>Typ lokacji</label>
              <select
                value={locationType}
                onChange={e => setLocationType(e.target.value as typeof locationType)}
              >
                <option value="studio">Studio</option>
                <option value="client_office">Biuro klienta</option>
                <option value="outdoor">Plener</option>
                <option value="mixed">Mix</option>
                <option value="tbd">TBD</option>
              </select>
            </div>
          </div>

          {/* Preset selector */}
          <div className="dp-field dp-field--full">
            <label>Preset (szybkie ustawienia)</label>
            <div className="flex items-center gap-3">
              <select value={selectedPresetId || ''} onChange={e => setSelectedPresetId(e.target.value || null)}>
                <option value="">-- Wybierz preset --</option>
                {remotePresets.length > 0 ? (
                  remotePresets.map((p: any) => (
                    <option key={p.key} value={p.key}>{p.name} — {p.description}</option>
                  ))
                ) : (
                  DAYPLAN_PRESETS.map(p => (
                    <option key={p.id} value={p.id}>{p.name} — {p.description}</option>
                  ))
                )}
              </select>
              <button
                type="button"
                onClick={() => {
                  const preset = (remotePresets.find((p: any) => p.key === selectedPresetId) as any) || DAYPLAN_PRESETS.find(p => p.id === selectedPresetId);
                  if (!preset) return;

                  // Apply defaults from preset (remote or local)
                  const def = preset.default_values || preset.default || {};
                  setSceneTypes((preset.scene_types as any) || preset.sceneTypes || ['PODCAST']);
                  setParticipants(def.participants || [{ name: 'Host', role: 'HOST', isOnCamera: true }, { name: 'Guest', role: 'GUEST', isOnCamera: true }]);
                  setEstimatedPeopleOnSet(def.estimatedPeopleOnSet || undefined);
                  setLocationName(prev => prev || '');

                  // Auto-generate using preset (suppress low-impact questions)
                  setSelectedPresetId(selectedPresetId);
                  handleGenerate({ presetApplied: true });
                }}
                className="px-3 py-2 bg-indigo-600 text-white rounded"
              >
                Auto-generate (preset)
              </button>
            </div>
            <p className="text-sm text-gray-500 mt-2">Wybierz preset, aby zastosować sensowne domyślne i wygenerować plan bez dodatkowych pytań (chyba że wykryjemy konflikt/duży wpływ na koszt lub czas).</p>
          </div>

          {/* Scene Types */}
          <div className="dp-field dp-field--full">
            <label>Typy scen</label>
            <div className="dp-scene-types">
              {SCENE_TYPE_OPTIONS.map(opt => (
                <button
                  key={opt.value}
                  type="button"
                  className={`dp-scene-chip ${sceneTypes.includes(opt.value) ? 'dp-scene-chip--active' : ''}`}
                  onClick={() => handleToggleSceneType(opt.value)}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Participants */}
          <div className="dp-field dp-field--full">
            <label>Uczestnicy</label>
            <div className="dp-participants">
              {participants.map((p, index) => (
                <div key={index} className="dp-participant">
                  <input
                    type="text"
                    value={p.name}
                    onChange={e => {
                      const updated = [...participants];
                      updated[index].name = e.target.value;
                      setParticipants(updated);
                    }}
                    placeholder="Imię"
                  />
                  <select
                    value={p.role}
                    onChange={e => {
                      const updated = [...participants];
                      updated[index].role = e.target.value as ParticipantRole;
                      setParticipants(updated);
                    }}
                  >
                    <option value="HOST">Host</option>
                    <option value="GUEST">Gość</option>
                    <option value="TALENT">Talent</option>
                    <option value="CLIENT_STAKEHOLDER">Klient</option>
                    <option value="OBSERVER">Obserwator</option>
                    <option value="EXTRA">Statysta</option>
                  </select>
                  <label className="dp-checkbox">
                    <input
                      type="checkbox"
                      checked={p.isOnCamera}
                      onChange={e => {
                        const updated = [...participants];
                        updated[index].isOnCamera = e.target.checked;
                        setParticipants(updated);
                      }}
                    />
                    On camera
                  </label>
                  {participants.length > 1 && (
                    <button
                      type="button"
                      className="dp-btn-remove"
                      onClick={() => handleRemoveParticipant(index)}
                    >
                      ✕
                    </button>
                  )}
                </div>
              ))}
              <button
                type="button"
                className="dp-btn-add"
                onClick={handleAddParticipant}
              >
                + Dodaj uczestnika
              </button>
            </div>
          </div>

          {/* People on set */}
          <div className="dp-field">
            <label>Szacowana liczba osób na planie (opcjonalnie)</label>
            <input
              type="number"
              min={1}
              max={100}
              placeholder="np. 10"
              value={estimatedPeopleOnSet || ''}
              onChange={e => setEstimatedPeopleOnSet(e.target.value ? parseInt(e.target.value) : undefined)}
            />
            <span className="dp-field-hint">
              Jeśli puste, system oszacuje automatycznie
            </span>
          </div>

          {/* Error */}
          {error && (
            <div className="dp-error">
              ⚠️ {error}
            </div>
          )}

          {/* Generate Button */}
          <button
            type="button"
            className="dp-btn-generate"
            onClick={() => handleGenerate()}
            disabled={loading || sceneTypes.length === 0}
          >
            {loading ? (
              <>
                <span className="dp-spinner" /> Generowanie...
              </>
            ) : (
              <>🚀 Generuj Plan Dnia</>
            )}
          </button>
        </div>
      )}

      {/* Results */}
      {response && (
        <div className="dp-results">
          {/* Smart Questions (if any) */}
          {response.smartQuestions && response.smartQuestions.length > 0 && (
            <SmartQuestionsPanel
              questions={response.smartQuestions}
              prefilledAnswers={response.prefilledAnswers}
              onAnswer={async (answers: Record<string, string>) => {
                console.log('Smart question answers:', answers);
                try {
                  setLoading(true);
                  const newRes = await dayPlanApi.answerQuestions(response.sessionId, answers);
                  setResponse(newRes);
                  // Default to recommended variant again
                  setSelectedVariant('B');
                } catch (err) {
                  console.error('Failed to apply smart answers', err);
                  setError(err instanceof Error ? err.message : 'Błąd aplikowania odpowiedzi');
                } finally {
                  setLoading(false);
                }
              }}
            />
          )}

          {/* Toggle buttons */}
          <div className="dp-view-toggles">
            <button
              type="button"
              className={`dp-toggle ${!showComparison && !showTimeline ? 'dp-toggle--active' : ''}`}
              onClick={() => { setShowComparison(false); setShowTimeline(false); }}
            >
              📋 Warianty
            </button>
            <button
              type="button"
              className={`dp-toggle ${showComparison ? 'dp-toggle--active' : ''}`}
              onClick={() => { setShowComparison(true); setShowTimeline(false); }}
            >
              📊 Porównanie
            </button>
            <button
              type="button"
              className={`dp-toggle ${showTimeline ? 'dp-toggle--active' : ''}`}
              onClick={() => { setShowComparison(false); setShowTimeline(true); }}
              disabled={!selectedVariant}
            >
              🕐 Timeline
            </button>
          </div>

          {/* Comparison View */}
          {showComparison && (
            <DayPlanComparison
              matrix={response.comparisonMatrix}
              selectedVariant={selectedVariant}
              onSelectVariant={handleSelectVariant}
            />
          )}

          {/* Timeline View */}
          {showTimeline && selectedOption && (
            <DayPlanTimeline
              dayPlan={selectedOption.dayPlan}
            />
          )}

          {/* Options Cards */}
          {!showComparison && !showTimeline && (
            <div className="dp-options">
              {response.options.map(option => (
                <DayPlanOptionCard
                  key={option.variant}
                  option={option}
                  isSelected={selectedVariant === option.variant}
                  onSelect={() => handleSelectVariant(option.variant)}
                />
              ))}
            </div>
          )}

          {/* Action buttons */}
          <div className="dp-actions">
            <button
              type="button"
              className="dp-btn-secondary"
              onClick={() => {
                setResponse(null);
                setSelectedVariant(null);
              }}
            >
              ← Zmień parametry
            </button>
            {selectedVariant && (
              <button
                type="button"
                className="dp-btn-primary"
                onClick={() => {
                  const option = response.options.find(o => o.variant === selectedVariant);
                  if (option && onDayPlanSelected) {
                    onDayPlanSelected(option);
                  }
                }}
              >
                ✓ Zatwierdź wariant {selectedVariant}
              </button>
            )}
          </div>
        </div>
      )}

      {/* Styles */}
      <style>{`
        .day-plan-generator {
          max-width: 1200px;
          margin: 0 auto;
          padding: 24px;
        }

        .dp-header {
          margin-bottom: 24px;
        }

        .dp-header h2 {
          font-size: 24px;
          font-weight: 600;
          margin: 0 0 8px;
        }

        .dp-subtitle {
          color: #6b7280;
          margin: 0;
        }

        .dp-form {
          background: white;
          border-radius: 12px;
          padding: 24px;
          box-shadow: 0 1px 3px rgba(0,0,0,0.1);
        }

        .dp-form-row {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 16px;
          margin-bottom: 16px;
        }

        .dp-field {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }

        .dp-field--full {
          grid-column: 1 / -1;
        }

        .dp-field label {
          font-size: 14px;
          font-weight: 500;
          color: #374151;
        }

        .dp-field input,
        .dp-field select {
          padding: 10px 12px;
          border: 1px solid #d1d5db;
          border-radius: 8px;
          font-size: 14px;
        }

        .dp-field-hint {
          font-size: 12px;
          color: #9ca3af;
        }

        .dp-scene-types {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
        }

        .dp-scene-chip {
          padding: 8px 16px;
          border: 1px solid #d1d5db;
          border-radius: 20px;
          background: white;
          font-size: 14px;
          cursor: pointer;
          transition: all 0.2s;
        }

        .dp-scene-chip:hover {
          border-color: #3b82f6;
        }

        .dp-scene-chip--active {
          background: #3b82f6;
          border-color: #3b82f6;
          color: white;
        }

        .dp-participants {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .dp-participant {
          display: flex;
          gap: 8px;
          align-items: center;
        }

        .dp-participant input[type="text"] {
          flex: 1;
          padding: 8px 12px;
          border: 1px solid #d1d5db;
          border-radius: 6px;
        }

        .dp-participant select {
          padding: 8px 12px;
          border: 1px solid #d1d5db;
          border-radius: 6px;
        }

        .dp-checkbox {
          display: flex;
          align-items: center;
          gap: 4px;
          font-size: 13px;
          color: #6b7280;
          white-space: nowrap;
        }

        .dp-btn-remove {
          padding: 4px 8px;
          border: none;
          background: #fee2e2;
          color: #dc2626;
          border-radius: 4px;
          cursor: pointer;
        }

        .dp-btn-add {
          padding: 8px 16px;
          border: 1px dashed #d1d5db;
          background: transparent;
          border-radius: 6px;
          cursor: pointer;
          color: #6b7280;
        }

        .dp-btn-add:hover {
          border-color: #3b82f6;
          color: #3b82f6;
        }

        .dp-error {
          padding: 12px 16px;
          background: #fef2f2;
          border: 1px solid #fecaca;
          border-radius: 8px;
          color: #dc2626;
          margin: 16px 0;
        }

        .dp-btn-generate {
          width: 100%;
          padding: 14px 24px;
          background: #3b82f6;
          color: white;
          border: none;
          border-radius: 8px;
          font-size: 16px;
          font-weight: 500;
          cursor: pointer;
          margin-top: 16px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
        }

        .dp-btn-generate:hover:not(:disabled) {
          background: #2563eb;
        }

        .dp-btn-generate:disabled {
          background: #9ca3af;
          cursor: not-allowed;
        }

        .dp-spinner {
          width: 16px;
          height: 16px;
          border: 2px solid rgba(255,255,255,0.3);
          border-top-color: white;
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        .dp-results {
          display: flex;
          flex-direction: column;
          gap: 24px;
        }

        .dp-view-toggles {
          display: flex;
          gap: 8px;
          background: #f3f4f6;
          padding: 4px;
          border-radius: 8px;
          width: fit-content;
        }

        .dp-toggle {
          padding: 8px 16px;
          border: none;
          background: transparent;
          border-radius: 6px;
          cursor: pointer;
          font-size: 14px;
          color: #6b7280;
        }

        .dp-toggle--active {
          background: white;
          color: #111827;
          box-shadow: 0 1px 2px rgba(0,0,0,0.1);
        }

        .dp-toggle:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .dp-options {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 16px;
        }

        @media (max-width: 900px) {
          .dp-options {
            grid-template-columns: 1fr;
          }

          .dp-form-row {
            grid-template-columns: 1fr;
          }
        }

        .dp-actions {
          display: flex;
          justify-content: space-between;
          gap: 16px;
          margin-top: 16px;
        }

        .dp-btn-secondary {
          padding: 12px 24px;
          background: white;
          border: 1px solid #d1d5db;
          border-radius: 8px;
          cursor: pointer;
          font-size: 14px;
        }

        .dp-btn-primary {
          padding: 12px 24px;
          background: #10b981;
          color: white;
          border: none;
          border-radius: 8px;
          cursor: pointer;
          font-size: 14px;
          font-weight: 500;
        }

        .dp-btn-primary:hover {
          background: #059669;
        }
      `}</style>
    </div>
  );
};

export default DayPlanGenerator;
