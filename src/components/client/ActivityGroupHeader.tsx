/**
 * ACTIVITY GROUP HEADER
 * 
 * Data + mini podsumowanie "3 aktualizacje, 1 akcja"
 */

import { Clock, AlertCircle } from 'lucide-react';

type ActivityGroupHeaderProps = {
  label: string;
  eventCount: number;
  actionRequiredCount?: number;
  date?: Date;
};

export function ActivityGroupHeader({
  label,
  eventCount,
  actionRequiredCount = 0,
  date,
}: ActivityGroupHeaderProps) {
  return (
    <div className="flex items-center justify-between px-4 py-3 bg-gray-50 border-b border-gray-200">
      <div className="flex items-center gap-3">
        <Clock className="w-4 h-4 text-gray-400" />
        <h4 className="text-xs font-semibold text-gray-700 uppercase tracking-wide">
          {label}
        </h4>
      </div>
      
      <div className="flex items-center gap-3">
        <span className="text-xs text-gray-500">
          {eventCount} {eventCount === 1 ? 'aktualizacja' : eventCount < 5 ? 'aktualizacje' : 'aktualizacji'}
        </span>
        
        {actionRequiredCount > 0 && (
          <div className="flex items-center gap-1 px-2 py-0.5 bg-orange-100 text-orange-700 rounded-full">
            <AlertCircle className="w-3 h-3" />
            <span className="text-xs font-medium">
              {actionRequiredCount} {actionRequiredCount === 1 ? 'akcja' : 'akcje'}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
