/**
 * SMART QUESTIONS PANEL
 * 
 * 1-3 smart follow-up questions to refine day plan
 */

import React, { useState } from 'react';
import { DayPlanSmartQuestion } from '../../services/dayplan';

interface SmartQuestionsPanelProps {
  questions: DayPlanSmartQuestion[];
  onAnswer: (answers: Record<string, string>) => void;
  prefilledAnswers?: Record<string, string>;
}

export const SmartQuestionsPanel: React.FC<SmartQuestionsPanelProps> = ({
  questions,
  onAnswer,
  prefilledAnswers,
}) => {
  const [answers, setAnswers] = useState<Record<string, string>>(() => {
    const defaults: Record<string, string> = {};
    questions.forEach(q => {
      if (q.defaultValue) defaults[q.id] = q.defaultValue;
    });
    return defaults;
  });

  // Merge prefilled answers and auto-submit once when provided
  const [autoApplied, setAutoApplied] = useState(false);
  React.useEffect(() => {
    if (prefilledAnswers && Object.keys(prefilledAnswers).length > 0) {
      setAnswers(prev => {
        const merged = { ...prev, ...prefilledAnswers };
        // Auto-submit merged answers once so parent can re-generate
        if (!autoApplied) {
          onAnswer(merged);
          setAutoApplied(true);
        }
        return merged;
      });
    }
  }, [prefilledAnswers, autoApplied, onAnswer]);
  const [isExpanded, setIsExpanded] = useState(true);

  const handleAnswer = (questionId: string, value: string) => {
    setAnswers(prev => ({ ...prev, [questionId]: value }));
  };

  const handleSubmit = () => {
    onAnswer(answers);
    setIsExpanded(false);
  };

  const getPriceImpactBadge = (impact: 'cheaper' | 'neutral' | 'premium' | undefined) => {
    if (!impact || impact === 'neutral') return null;
    if (impact === 'cheaper') {
      return <span className="dp-price-badge dp-price-badge--cheaper">💰 Taniej</span>;
    }
    return <span className="dp-price-badge dp-price-badge--premium">✨ Premium</span>;
  };

  if (questions.length === 0) return null;

  return (
    <div className={`dp-smart-questions ${isExpanded ? '' : 'dp-smart-questions--collapsed'}`}>
      <div className="dp-sq-header" onClick={() => setIsExpanded(!isExpanded)}>
        <div className="dp-sq-title">
          <span className="dp-sq-icon">💡</span>
          <h4>Doprecyzuj plan ({questions.length} pytania)</h4>
        </div>
        <button type="button" className="dp-sq-toggle">
          {isExpanded ? '▲' : '▼'}
        </button>
      </div>

      {isExpanded && (
        <div className="dp-sq-content">
          <p className="dp-sq-hint">
            Odpowiedzi pomogą nam lepiej dopasować plan do Twoich potrzeb.
          </p>

          {questions.map((q, index) => (
            <div key={q.id} className="dp-sq-question">
              <div className="dp-sq-question-header">
                <span className="dp-sq-number">{index + 1}</span>
                <span className="dp-sq-text">{q.questionPl}</span>
                <span className="dp-sq-impact" title="Wpływ na wycenę">
                  Impact: {q.impactScore}%
                </span>
              </div>

              {q.type === 'single_choice' && q.options && (
                <div className="dp-sq-options">
                  {q.options.map(opt => (
                    <button
                      key={opt.value}
                      type="button"
                      className={`dp-sq-option ${answers[q.id] === opt.value ? 'dp-sq-option--selected' : ''}`}
                      onClick={() => handleAnswer(q.id, opt.value)}
                    >
                      <span className="dp-sq-option-label">{opt.labelPl}</span>
                      {getPriceImpactBadge(opt.priceImpact)}
                    </button>
                  ))}
                </div>
              )}

              {q.type === 'number' && (
                <input
                  type="number"
                  className="dp-sq-input"
                  value={answers[q.id] || ''}
                  onChange={e => handleAnswer(q.id, e.target.value)}
                  placeholder="Wpisz wartość"
                />
              )}

              {q.type === 'text' && (
                <input
                  type="text"
                  className="dp-sq-input"
                  value={answers[q.id] || ''}
                  onChange={e => handleAnswer(q.id, e.target.value)}
                  placeholder="Wpisz odpowiedź"
                />
              )}
            </div>
          ))}

          <div className="dp-sq-actions">
            <button
              type="button"
              className="dp-sq-skip"
              onClick={() => setIsExpanded(false)}
            >
              Pomiń
            </button>
            <button
              type="button"
              className="dp-sq-submit"
              onClick={handleSubmit}
            >
              Zastosuj i przelicz
            </button>
          </div>
        </div>
      )}

      <style>{`
        .dp-smart-questions {
          background: linear-gradient(135deg, #eff6ff 0%, #f0fdf4 100%);
          border: 1px solid #bfdbfe;
          border-radius: 12px;
          overflow: hidden;
        }

        .dp-smart-questions--collapsed {
          background: #f9fafb;
          border-color: #e5e7eb;
        }

        .dp-sq-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 16px 20px;
          cursor: pointer;
          transition: background 0.2s;
        }

        .dp-sq-header:hover {
          background: rgba(255,255,255,0.5);
        }

        .dp-sq-title {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .dp-sq-icon {
          font-size: 20px;
        }

        .dp-sq-title h4 {
          margin: 0;
          font-size: 16px;
          font-weight: 600;
        }

        .dp-sq-toggle {
          border: none;
          background: none;
          font-size: 14px;
          color: #6b7280;
          cursor: pointer;
        }

        .dp-sq-content {
          padding: 0 20px 20px;
        }

        .dp-sq-hint {
          font-size: 14px;
          color: #6b7280;
          margin: 0 0 16px;
        }

        .dp-sq-question {
          background: white;
          border-radius: 8px;
          padding: 16px;
          margin-bottom: 12px;
        }

        .dp-sq-question-header {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 12px;
        }

        .dp-sq-number {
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

        .dp-sq-text {
          flex: 1;
          font-weight: 500;
        }

        .dp-sq-impact {
          font-size: 11px;
          color: #9ca3af;
          background: #f3f4f6;
          padding: 2px 8px;
          border-radius: 4px;
        }

        .dp-sq-options {
          display: flex;
          gap: 8px;
          flex-wrap: wrap;
        }

        .dp-sq-option {
          padding: 10px 16px;
          border: 2px solid #e5e7eb;
          background: white;
          border-radius: 8px;
          cursor: pointer;
          transition: all 0.2s;
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .dp-sq-option:hover {
          border-color: #3b82f6;
        }

        .dp-sq-option--selected {
          border-color: #3b82f6;
          background: #eff6ff;
        }

        .dp-sq-option-label {
          font-size: 14px;
        }

        .dp-price-badge {
          font-size: 11px;
          padding: 2px 6px;
          border-radius: 4px;
        }

        .dp-price-badge--cheaper {
          background: #d1fae5;
          color: #065f46;
        }

        .dp-price-badge--premium {
          background: #fef3c7;
          color: #92400e;
        }

        .dp-sq-input {
          width: 100%;
          padding: 10px 12px;
          border: 1px solid #d1d5db;
          border-radius: 6px;
          font-size: 14px;
        }

        .dp-sq-actions {
          display: flex;
          justify-content: flex-end;
          gap: 12px;
          margin-top: 16px;
        }

        .dp-sq-skip {
          padding: 10px 20px;
          border: 1px solid #d1d5db;
          background: white;
          border-radius: 6px;
          cursor: pointer;
          font-size: 14px;
        }

        .dp-sq-submit {
          padding: 10px 20px;
          border: none;
          background: #3b82f6;
          color: white;
          border-radius: 6px;
          cursor: pointer;
          font-size: 14px;
          font-weight: 500;
        }

        .dp-sq-submit:hover {
          background: #2563eb;
        }
      `}</style>
    </div>
  );
};

export default SmartQuestionsPanel;
