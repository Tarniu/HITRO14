/**
 * DAY PLAN COMPARISON
 * 
 * Side-by-side comparison matrix for A/B/C variants
 */

import React from 'react';
import { ComparisonMatrix } from '../../services/dayplan';

interface DayPlanComparisonProps {
  matrix: ComparisonMatrix;
  selectedVariant: 'A' | 'B' | 'C' | null;
  onSelectVariant: (variant: 'A' | 'B' | 'C') => void;
}

export const DayPlanComparison: React.FC<DayPlanComparisonProps> = ({
  matrix,
  selectedVariant,
  onSelectVariant,
}) => {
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

  const getVariantColor = (variant: 'A' | 'B' | 'C'): string => {
    if (variant === 'A') return '#3b82f6';
    if (variant === 'B') return '#10b981';
    return '#8b5cf6';
  };

  const getVariantLabel = (variant: 'A' | 'B' | 'C'): string => {
    if (variant === 'A') return 'Ekonomiczny';
    if (variant === 'B') return 'Rekomendowany';
    return 'Premium';
  };

  const getRiskBadge = (risk: 'low' | 'medium' | 'high'): React.ReactElement => {
    const colors = {
      low: { bg: '#d1fae5', text: '#065f46', label: 'Niskie' },
      medium: { bg: '#fef3c7', text: '#92400e', label: 'Średnie' },
      high: { bg: '#fee2e2', text: '#991b1b', label: 'Wysokie' },
    };
    const c = colors[risk];
    return (
      <span className="dp-risk-badge" style={{ background: c.bg, color: c.text }}>
        {c.label}
      </span>
    );
  };

  // Best values are computed dynamically in the render loop

  const metrics = [
    { key: 'totalDuration', label: 'Czas całkowity', format: formatDuration, best: 'low' },
    { key: 'setupCount', label: 'Liczba setupów', format: (v: number) => v.toString(), best: 'low' },
    { key: 'przestawkaCount', label: 'Przestawki', format: (v: number) => v.toString(), best: 'low' },
    { key: 'cameraCount', label: 'Kamery', format: (v: number) => v.toString(), best: 'high' },
    { key: 'crewCount', label: 'Ekipa', format: (v: number) => `${v} osób`, best: 'neutral' },
    { key: 'estimatedCost', label: 'Koszt', format: formatCost, best: 'low' },
    { key: 'coverageScore', label: 'Pokrycie', format: (v: number) => `${Math.round(v * 100)}%`, best: 'high' },
    { key: 'overtimeRisk', label: 'Ryzyko nadgodzin', format: () => '', best: 'low', isRisk: true },
  ];

  return (
    <div className="dp-comparison">
      <h3>📊 Porównanie wariantów</h3>

      <div className="dp-comparison-table">
        {/* Header */}
        <div className="dp-comparison-row dp-comparison-header">
          <div className="dp-comparison-cell dp-comparison-label">Metryka</div>
          {matrix.variants.map(v => (
            <div
              key={v.variant}
              className={`dp-comparison-cell dp-comparison-variant ${selectedVariant === v.variant ? 'dp-comparison-variant--selected' : ''}`}
              onClick={() => onSelectVariant(v.variant)}
              style={{ '--variant-color': getVariantColor(v.variant) } as React.CSSProperties}
            >
              <div className="dp-variant-badge" style={{ background: getVariantColor(v.variant) }}>
                {v.variant}
              </div>
              <span>{getVariantLabel(v.variant)}</span>
              {v.variant === 'B' && <span className="dp-recommended">★</span>}
            </div>
          ))}
        </div>

        {/* Metrics rows */}
        {metrics.map(metric => (
          <div key={metric.key} className="dp-comparison-row">
            <div className="dp-comparison-cell dp-comparison-label">
              {metric.label}
            </div>
            {matrix.variants.map(v => {
              const value = v[metric.key as keyof typeof v];
              const isBest = metric.best === 'low'
                ? value === Math.min(...matrix.variants.map(x => x[metric.key as keyof typeof x] as number))
                : metric.best === 'high'
                  ? value === Math.max(...matrix.variants.map(x => x[metric.key as keyof typeof x] as number))
                  : false;

              return (
                <div
                  key={v.variant}
                  className={`dp-comparison-cell ${isBest && metric.best !== 'neutral' ? 'dp-comparison-cell--best' : ''}`}
                >
                  {metric.isRisk ? (
                    getRiskBadge(value as 'low' | 'medium' | 'high')
                  ) : (
                    <span className="dp-cell-value">{metric.format(value as number)}</span>
                  )}
                  {isBest && metric.best !== 'neutral' && !metric.isRisk && (
                    <span className="dp-best-badge">✓</span>
                  )}
                </div>
              );
            })}
          </div>
        ))}
      </div>

      {/* Legend */}
      <div className="dp-comparison-legend">
        <span className="dp-legend-item">
          <span className="dp-legend-check">✓</span> Najlepsza wartość w kategorii
        </span>
        <span className="dp-legend-item">
          <span className="dp-legend-star">★</span> Rekomendowany wariant
        </span>
      </div>

      <style>{`
        .dp-comparison {
          background: white;
          border-radius: 12px;
          padding: 24px;
          box-shadow: 0 1px 3px rgba(0,0,0,0.1);
        }

        .dp-comparison h3 {
          margin: 0 0 20px;
          font-size: 18px;
        }

        .dp-comparison-table {
          border: 1px solid #e5e7eb;
          border-radius: 8px;
          overflow: hidden;
        }

        .dp-comparison-row {
          display: grid;
          grid-template-columns: 160px repeat(3, 1fr);
        }

        @media (max-width: 600px) {
          .dp-comparison-row {
            grid-template-columns: 100px repeat(3, 1fr);
          }
        }

        .dp-comparison-row:not(:last-child) {
          border-bottom: 1px solid #e5e7eb;
        }

        .dp-comparison-header {
          background: #f9fafb;
        }

        .dp-comparison-cell {
          padding: 12px 16px;
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 14px;
        }

        .dp-comparison-label {
          font-weight: 500;
          color: #374151;
          background: #f9fafb;
          border-right: 1px solid #e5e7eb;
        }

        .dp-comparison-variant {
          justify-content: center;
          cursor: pointer;
          transition: background 0.2s;
          font-weight: 500;
        }

        .dp-comparison-variant:hover {
          background: #f3f4f6;
        }

        .dp-comparison-variant--selected {
          background: color-mix(in srgb, var(--variant-color) 10%, white);
        }

        .dp-variant-badge {
          width: 24px;
          height: 24px;
          border-radius: 6px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          font-weight: 700;
          font-size: 12px;
        }

        .dp-recommended {
          color: #f59e0b;
          font-size: 16px;
        }

        .dp-comparison-cell:not(.dp-comparison-label) {
          justify-content: center;
          text-align: center;
        }

        .dp-comparison-cell--best {
          background: #f0fdf4;
        }

        .dp-cell-value {
          font-weight: 500;
        }

        .dp-best-badge {
          color: #10b981;
          font-weight: 700;
        }

        .dp-risk-badge {
          padding: 4px 8px;
          border-radius: 4px;
          font-size: 12px;
          font-weight: 500;
        }

        .dp-comparison-legend {
          display: flex;
          gap: 24px;
          margin-top: 16px;
          font-size: 12px;
          color: #6b7280;
        }

        .dp-legend-item {
          display: flex;
          align-items: center;
          gap: 4px;
        }

        .dp-legend-check {
          color: #10b981;
          font-weight: 700;
        }

        .dp-legend-star {
          color: #f59e0b;
        }
      `}</style>
    </div>
  );
};

export default DayPlanComparison;
