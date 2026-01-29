import { useMemo } from 'react';
import { generateNextActions } from '../services/nextActionEngine';
import { Button } from './ui/button';
import { toast } from 'sonner';
import type { ViewMode } from '../types/core';

type Props = {
  order: any;
  viewMode: ViewMode | string;
  userId?: string;
  onNavigateToTab?: (tab: string) => void;
  onExecuteAction?: (action: any) => void;
};

export function NextActionBanner({ order, viewMode, userId, onNavigateToTab, onExecuteAction }: Props) {
  const next = useMemo(() => generateNextActions(order, viewMode as any, userId), [order, viewMode, userId]);
  const action = next.primaryAction;

  const handleCta = () => {
    if (!action) return;

    // Allow parent to override handling for important quick-actions
    if (onExecuteAction) {
      onExecuteAction(action);
      return;
    }

    const target = (action as any).ctaTarget;
    if (target && target.screen === 'order-details' && target.tab) {
      if (onNavigateToTab) onNavigateToTab(target.tab);
      toast.success('Przechodzę do: ' + (target.tab || 'status'));
    } else if (target && target.screen === 'payment') {
      toast.info('Przejdź do płatności...');
    } else {
      toast.info(action.ctaLabel || 'Akcja');
    }
  };

  if (!action) {
    return (
      <div className="mx-6 my-4 bg-green-50 border border-green-100 rounded-lg p-3 flex items-center justify-between">
        <div>
          <div className="text-sm font-semibold text-green-800">Brak pilnych zadań</div>
          <div className="text-xs text-green-700 opacity-80">Wszystko wygląda dobrze — możesz sprawdzić postęp projektu.</div>
        </div>
        <div className="flex-shrink-0">
          <Button onClick={() => onNavigateToTab && onNavigateToTab('status')} variant="outline">Zobacz status</Button>
        </div>
      </div>
    );
  }

  const priorityColor = action.priority === 'CRITICAL' ? 'bg-red-50 border-red-200 text-red-700' :
    action.priority === 'HIGH' ? 'bg-orange-50 border-orange-200 text-orange-700' :
    'bg-blue-50 border-blue-100 text-blue-700';

  return (
    <div className={`mx-6 my-4 rounded-lg p-3 border ${priorityColor} flex items-center justify-between`}>
      <div>
        <div className="text-sm font-semibold">{action.title}</div>
        <div className="text-xs opacity-90 mt-1">{action.description}</div>
      </div>
      <div className="flex items-center gap-3">
        {action.benefit && <div className="text-xs text-gray-600 hidden sm:block">{action.benefit}</div>}
        <Button onClick={handleCta} variant={action.priority === 'CRITICAL' ? 'destructive' : 'default'}>
          {action.ctaLabel || 'Wykonaj'}
        </Button>
      </div>
    </div>
  );
}
