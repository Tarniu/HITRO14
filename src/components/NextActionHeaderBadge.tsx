import React from 'react';
import { generateNextActions } from '../services/nextActionEngine';

export function NextActionHeaderBadge({ order, viewMode, userId }: { order: any, viewMode: string, userId?: string }) {
  const res = generateNextActions(order, viewMode as any, userId);
  const primary = res.primaryAction;
  if (!primary) {
    return <div className="text-xs text-green-700 bg-green-50 px-2 py-0.5 rounded">Brak akcji</div>;
  }
  return (
    <div className={`text-xs px-2 py-0.5 rounded font-medium ${primary.priority === 'CRITICAL' ? 'bg-red-50 text-red-700' : primary.priority === 'HIGH' ? 'bg-orange-50 text-orange-700' : 'bg-blue-50 text-blue-700'}`}>
      {primary.title}
    </div>
  );
}
