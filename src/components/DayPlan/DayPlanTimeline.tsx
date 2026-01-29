/**
 * DAY PLAN TIMELINE
 * 
 * Visual timeline with przestawki, setups, breaks
 */

import React from 'react';
import { DayPlan, TimelineBlock, TIMELINE_BLOCK_COLORS } from '../../services/dayplan';

interface DayPlanTimelineProps {
  dayPlan: DayPlan;
  onBlockClick?: (block: TimelineBlock) => void;
}

export const DayPlanTimeline: React.FC<DayPlanTimelineProps> = ({
  dayPlan,
  onBlockClick,
}) => {
  const { timeline, callTime, wrapTime, totalDuration, complexityProfile } = dayPlan;

  const getBlockIcon = (type: TimelineBlock['type']): string => {
    const icons: Record<TimelineBlock['type'], string> = {
      CALL_TIME: '🎬',
      SETUP: '🔧',
      RECORD: '🎥',
      PRZESTAWKA: '🔄',
      BREAK: '☕',
      LUNCH: '🍽️',
      BUFFER: '⏱️',
      TEARDOWN: '📦',
      WRAP: '🏁',
    };
    return icons[type];
  };

  const formatDuration = (minutes: number): string => {
    if (minutes < 60) return `${minutes} min`;
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    return m > 0 ? `${h}h ${m}min` : `${h}h`;
  };

  // Calculate timeline metrics
  const totalMinutes = totalDuration.likely;
  const przestawkaMinutes = timeline
    .filter(b => b.type === 'PRZESTAWKA')
    .reduce((sum, b) => sum + b.duration, 0);
  const setupMinutes = timeline
    .filter(b => b.type === 'SETUP')
    .reduce((sum, b) => sum + b.duration, 0);
  const recordMinutes = timeline
    .filter(b => b.type === 'RECORD')
    .reduce((sum, b) => sum + b.duration, 0);
  const breakMinutes = timeline
    .filter(b => b.type === 'BREAK' || b.type === 'LUNCH')
    .reduce((sum, b) => sum + b.duration, 0);

  return (
    <div className="dp-timeline">
      {/* Header */}
      <div className="dp-timeline-header">
        <h3>📋 Timeline - Wariant {dayPlan.variant}</h3>
        <div className="dp-timeline-meta">
          <span>Call: <strong>{callTime}</strong></span>
          <span>Wrap: <strong>{wrapTime}</strong></span>
          <span>Czas całkowity: <strong>{formatDuration(totalMinutes)}</strong></span>
        </div>
      </div>

      {/* Summary bars */}
      <div className="dp-timeline-summary">
        <div className="dp-summary-item">
          <div className="dp-summary-bar" style={{ background: TIMELINE_BLOCK_COLORS.RECORD }}>
            <div className="dp-summary-fill" style={{ width: `${(recordMinutes / totalMinutes) * 100}%` }} />
          </div>
          <span>Nagranie: {formatDuration(recordMinutes)} ({Math.round((recordMinutes / totalMinutes) * 100)}%)</span>
        </div>
        <div className="dp-summary-item">
          <div className="dp-summary-bar" style={{ background: TIMELINE_BLOCK_COLORS.SETUP }}>
            <div className="dp-summary-fill" style={{ width: `${(setupMinutes / totalMinutes) * 100}%` }} />
          </div>
          <span>Setup: {formatDuration(setupMinutes)} ({Math.round((setupMinutes / totalMinutes) * 100)}%)</span>
        </div>
        <div className="dp-summary-item">
          <div className="dp-summary-bar" style={{ background: TIMELINE_BLOCK_COLORS.PRZESTAWKA }}>
            <div className="dp-summary-fill" style={{ width: `${(przestawkaMinutes / totalMinutes) * 100}%` }} />
          </div>
          <span>Przestawki: {formatDuration(przestawkaMinutes)} ({Math.round((przestawkaMinutes / totalMinutes) * 100)}%)</span>
        </div>
        <div className="dp-summary-item">
          <div className="dp-summary-bar" style={{ background: TIMELINE_BLOCK_COLORS.BREAK }}>
            <div className="dp-summary-fill" style={{ width: `${(breakMinutes / totalMinutes) * 100}%` }} />
          </div>
          <span>Przerwy: {formatDuration(breakMinutes)} ({Math.round((breakMinutes / totalMinutes) * 100)}%)</span>
        </div>
      </div>

      {/* Complexity indicators */}
      <div className="dp-timeline-complexity">
        <div className={`dp-complexity-badge dp-complexity--${complexityProfile.overtimeRisk}`}>
          Ryzyko nadgodzin: {complexityProfile.overtimeRisk === 'low' ? 'Niskie' : complexityProfile.overtimeRisk === 'medium' ? 'Średnie' : 'Wysokie'}
        </div>
        <div className={`dp-complexity-badge dp-complexity--${complexityProfile.bufferAdequacy}`}>
          Buffer: {complexityProfile.bufferAdequacy === 'comfortable' ? 'Komfortowy' : complexityProfile.bufferAdequacy === 'adequate' ? 'Wystarczający' : 'Niewystarczający'}
        </div>
      </div>

      {/* Timeline blocks */}
      <div className="dp-timeline-blocks">
        {timeline.map((block, index) => (
          <div
            key={block.id}
            className={`dp-timeline-block dp-block--${block.type.toLowerCase()}`}
            onClick={() => onBlockClick?.(block)}
          >
            <div className="dp-block-time">
              <span className="dp-block-start">{block.startTime}</span>
              {block.duration > 0 && (
                <span className="dp-block-end">{block.endTime}</span>
              )}
            </div>
            
            <div
              className="dp-block-connector"
              style={{ background: TIMELINE_BLOCK_COLORS[block.type] }}
            >
              <div className="dp-block-dot" />
              {index < timeline.length - 1 && <div className="dp-block-line" />}
            </div>
            
            <div className="dp-block-content">
              <div className="dp-block-header">
                <span className="dp-block-icon">{getBlockIcon(block.type)}</span>
                <span className="dp-block-label">{block.label}</span>
                {block.duration > 0 && (
                  <span className="dp-block-duration">{formatDuration(block.duration)}</span>
                )}
              </div>
              {block.description && (
                <p className="dp-block-description">{block.description}</p>
              )}
            </div>
          </div>
        ))}
      </div>

      <style>{`
        .dp-timeline {
          background: white;
          border-radius: 12px;
          padding: 24px;
          box-shadow: 0 1px 3px rgba(0,0,0,0.1);
        }

        .dp-timeline-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 20px;
          flex-wrap: wrap;
          gap: 12px;
        }

        .dp-timeline-header h3 {
          margin: 0;
          font-size: 18px;
        }

        .dp-timeline-meta {
          display: flex;
          gap: 16px;
          font-size: 14px;
          color: #6b7280;
        }

        .dp-timeline-meta strong {
          color: #111827;
        }

        .dp-timeline-summary {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 12px;
          margin-bottom: 20px;
          padding: 16px;
          background: #f9fafb;
          border-radius: 8px;
        }

        @media (max-width: 768px) {
          .dp-timeline-summary {
            grid-template-columns: repeat(2, 1fr);
          }
        }

        .dp-summary-item {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .dp-summary-bar {
          height: 8px;
          border-radius: 4px;
          opacity: 0.2;
          position: relative;
          overflow: hidden;
        }

        .dp-summary-fill {
          position: absolute;
          top: 0;
          left: 0;
          height: 100%;
          background: inherit;
          opacity: 1;
        }

        .dp-summary-item span {
          font-size: 12px;
          color: #6b7280;
        }

        .dp-timeline-complexity {
          display: flex;
          gap: 12px;
          margin-bottom: 20px;
        }

        .dp-complexity-badge {
          padding: 6px 12px;
          border-radius: 20px;
          font-size: 12px;
          font-weight: 500;
        }

        .dp-complexity--low,
        .dp-complexity--comfortable {
          background: #d1fae5;
          color: #065f46;
        }

        .dp-complexity--medium,
        .dp-complexity--adequate {
          background: #fef3c7;
          color: #92400e;
        }

        .dp-complexity--high,
        .dp-complexity--insufficient {
          background: #fee2e2;
          color: #991b1b;
        }

        .dp-timeline-blocks {
          display: flex;
          flex-direction: column;
        }

        .dp-timeline-block {
          display: grid;
          grid-template-columns: 60px 24px 1fr;
          gap: 16px;
          padding: 8px 0;
          cursor: pointer;
          transition: background 0.2s;
          border-radius: 8px;
        }

        .dp-timeline-block:hover {
          background: #f9fafb;
        }

        .dp-block-time {
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          font-size: 13px;
          font-weight: 500;
          color: #374151;
        }

        .dp-block-end {
          font-size: 11px;
          color: #9ca3af;
        }

        .dp-block-connector {
          display: flex;
          flex-direction: column;
          align-items: center;
          position: relative;
        }

        .dp-block-dot {
          width: 12px;
          height: 12px;
          background: inherit;
          border-radius: 50%;
          z-index: 1;
        }

        .dp-block-line {
          width: 2px;
          flex: 1;
          background: #e5e7eb;
          position: absolute;
          top: 16px;
          bottom: -12px;
        }

        .dp-block-content {
          padding-bottom: 8px;
        }

        .dp-block-header {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .dp-block-icon {
          font-size: 16px;
        }

        .dp-block-label {
          font-weight: 500;
          color: #111827;
        }

        .dp-block-duration {
          font-size: 12px;
          color: #6b7280;
          background: #f3f4f6;
          padding: 2px 8px;
          border-radius: 4px;
          margin-left: auto;
        }

        .dp-block-description {
          margin: 4px 0 0 24px;
          font-size: 13px;
          color: #6b7280;
        }

        /* Block type specific styles */
        .dp-block--przestawka {
          background: #fffbeb;
        }

        .dp-block--record .dp-block-label {
          color: #059669;
        }
      `}</style>
    </div>
  );
};

export default DayPlanTimeline;
