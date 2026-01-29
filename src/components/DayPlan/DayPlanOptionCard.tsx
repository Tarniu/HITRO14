/**
 * DAY PLAN OPTION CARD
 * 
 * A/B/C variant card with highlights and tradeoffs
 */

import React from 'react';
import { DayPlanOption } from '../../services/dayplan';

interface DayPlanOptionCardProps {
  option: DayPlanOption;
  isSelected: boolean;
  onSelect: () => void;
}

export const DayPlanOptionCard: React.FC<DayPlanOptionCardProps> = ({
  option,
  isSelected,
  onSelect,
}) => {
  const { variant, labelPl, descriptionPl, dayPlan, isRecommended, highlights, tradeoffs } = option;
  const { complexityProfile: cp, estimatedCost, totalDuration, confidence } = dayPlan;

  const formatDuration = (minutes: number): string => {
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    return m > 0 ? `${h}h ${m}min` : `${h}h`;
  };

  const formatCost = (amount: number): string => {
    return new Intl.NumberFormat('pl-PL', {
      style: 'currency',
      currency: 'PLN',
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const getVariantColor = (): string => {
    if (variant === 'A') return '#3b82f6';
    if (variant === 'B') return '#10b981';
    return '#8b5cf6';
  };

  return (
    <div
      className={`dp-option-card ${isSelected ? 'dp-option-card--selected' : ''}`}
      onClick={onSelect}
      style={{ '--variant-color': getVariantColor() } as React.CSSProperties}
    >
      {/* Header */}
      <div className="dp-option-header">
        <div className="dp-option-badge" style={{ background: getVariantColor() }}>
          {variant}
        </div>
        <div className="dp-option-title">
          <h3>{labelPl}</h3>
          {isRecommended && <span className="dp-recommended-tag">★ Rekomendowany</span>}
        </div>
      </div>

      {/* Description */}
      <p className="dp-option-description">{descriptionPl}</p>

      {/* Key Metrics */}
      <div className="dp-option-metrics">
        <div className="dp-metric">
          <span className="dp-metric-value">{cp.cameraCount}</span>
          <span className="dp-metric-label">Kamery</span>
        </div>
        <div className="dp-metric">
          <span className="dp-metric-value">{cp.setupCount}</span>
          <span className="dp-metric-label">Setupy</span>
        </div>
        <div className="dp-metric">
          <span className="dp-metric-value">{cp.przestawkaCount}</span>
          <span className="dp-metric-label">Przestawki</span>
        </div>
        <div className="dp-metric">
          <span className="dp-metric-value">{cp.crewCount}</span>
          <span className="dp-metric-label">Ekipa</span>
        </div>
      </div>

      {/* Duration */}
      <div className="dp-option-duration">
        <div className="dp-duration-bar">
          <div className="dp-duration-range">
            <span>{formatDuration(totalDuration.min)}</span>
            <span className="dp-duration-likely">{formatDuration(totalDuration.likely)}</span>
            <span>{formatDuration(totalDuration.max)}</span>
          </div>
          <div className="dp-bar">
            <div
              className="dp-bar-fill"
              style={{ width: `${Math.min(100, (totalDuration.likely / 600) * 100)}%` }}
            />
          </div>
        </div>
      </div>

      {/* Cost */}
      {estimatedCost && (
        <div className="dp-option-cost">
          <span className="dp-cost-value">{formatCost(estimatedCost.likely)}</span>
          <span className="dp-cost-range">
            ({formatCost(estimatedCost.min)} – {formatCost(estimatedCost.max)})
          </span>
        </div>
      )}

      {/* Highlights */}
      <div className="dp-option-highlights">
        <h4>✓ Zalety</h4>
        <ul>
          {highlights.map((h, i) => (
            <li key={i}>{h}</li>
          ))}
        </ul>
      </div>

      {/* Tradeoffs */}
      <div className="dp-option-tradeoffs">
        <h4>⚠ Kompromisy</h4>
        <ul>
          {tradeoffs.map((t, i) => (
            <li key={i}>{t}</li>
          ))}
        </ul>
      </div>

      {/* Confidence */}
      <div className="dp-option-confidence">
        <span className="dp-confidence-label">Pewność:</span>
        <div className="dp-confidence-bar">
          <div
            className="dp-confidence-fill"
            style={{ width: `${confidence * 100}%` }}
          />
        </div>
        <span className="dp-confidence-value">{Math.round(confidence * 100)}%</span>
      </div>

      {/* Select button */}
      <button
        type="button"
        className={`dp-option-select ${isSelected ? 'dp-option-select--active' : ''}`}
      >
        {isSelected ? '✓ Wybrany' : 'Wybierz'}
      </button>

      <style>{`
        .dp-option-card {
          background: white;
          border: 2px solid #e5e7eb;
          border-radius: 12px;
          padding: 20px;
          cursor: pointer;
          transition: all 0.2s;
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .dp-option-card:hover {
          border-color: var(--variant-color);
          box-shadow: 0 4px 12px rgba(0,0,0,0.1);
        }

        .dp-option-card--selected {
          border-color: var(--variant-color);
          box-shadow: 0 0 0 4px rgba(59, 130, 246, 0.1);
        }

        .dp-option-header {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .dp-option-badge {
          width: 36px;
          height: 36px;
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          font-weight: 700;
          font-size: 18px;
        }

        .dp-option-title h3 {
          margin: 0;
          font-size: 18px;
          font-weight: 600;
        }

        .dp-recommended-tag {
          display: inline-block;
          padding: 2px 8px;
          background: #fef3c7;
          color: #92400e;
          font-size: 11px;
          border-radius: 4px;
          margin-left: 8px;
        }

        .dp-option-description {
          color: #6b7280;
          font-size: 14px;
          margin: 0;
        }

        .dp-option-metrics {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 8px;
          background: #f9fafb;
          border-radius: 8px;
          padding: 12px;
        }

        .dp-metric {
          text-align: center;
        }

        .dp-metric-value {
          display: block;
          font-size: 20px;
          font-weight: 600;
          color: #111827;
        }

        .dp-metric-label {
          font-size: 11px;
          color: #6b7280;
          text-transform: uppercase;
        }

        .dp-option-duration {
          padding: 12px;
          background: #f0fdf4;
          border-radius: 8px;
        }

        .dp-duration-range {
          display: flex;
          justify-content: space-between;
          font-size: 12px;
          color: #6b7280;
          margin-bottom: 6px;
        }

        .dp-duration-likely {
          font-weight: 600;
          color: #111827;
        }

        .dp-bar {
          height: 6px;
          background: #d1d5db;
          border-radius: 3px;
          overflow: hidden;
        }

        .dp-bar-fill {
          height: 100%;
          background: #10b981;
          border-radius: 3px;
        }

        .dp-option-cost {
          text-align: center;
          padding: 8px 0;
        }

        .dp-cost-value {
          font-size: 24px;
          font-weight: 700;
          color: #111827;
        }

        .dp-cost-range {
          display: block;
          font-size: 12px;
          color: #6b7280;
        }

        .dp-option-highlights,
        .dp-option-tradeoffs {
          font-size: 13px;
        }

        .dp-option-highlights h4,
        .dp-option-tradeoffs h4 {
          margin: 0 0 8px;
          font-size: 12px;
          text-transform: uppercase;
          color: #6b7280;
        }

        .dp-option-highlights ul,
        .dp-option-tradeoffs ul {
          margin: 0;
          padding-left: 16px;
        }

        .dp-option-highlights li {
          color: #059669;
        }

        .dp-option-tradeoffs li {
          color: #d97706;
        }

        .dp-option-confidence {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 12px;
        }

        .dp-confidence-label {
          color: #6b7280;
        }

        .dp-confidence-bar {
          flex: 1;
          height: 4px;
          background: #e5e7eb;
          border-radius: 2px;
          overflow: hidden;
        }

        .dp-confidence-fill {
          height: 100%;
          background: #3b82f6;
        }

        .dp-confidence-value {
          font-weight: 500;
          color: #374151;
        }

        .dp-option-select {
          width: 100%;
          padding: 12px;
          border: 2px solid #e5e7eb;
          background: white;
          border-radius: 8px;
          font-size: 14px;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.2s;
          margin-top: auto;
        }

        .dp-option-select:hover {
          border-color: var(--variant-color);
          color: var(--variant-color);
        }

        .dp-option-select--active {
          background: var(--variant-color);
          border-color: var(--variant-color);
          color: white;
        }
      `}</style>
    </div>
  );
};

export default DayPlanOptionCard;
