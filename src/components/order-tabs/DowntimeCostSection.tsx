import { Order } from '../../App';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { TrendingDown, Users, Clock, AlertCircle } from 'lucide-react';
import { calculateDowntimeCost, getDelayStatsByResponsibility } from '../../utils/delayTracking';

type Props = {
  order: Order;
  language: string;
  formatCurrency: (amount: number, currency: string) => string;
  isAdmin: boolean;
};

export function DowntimeCostSection({ order, language, formatCurrency, isAdmin }: Props) {
  const tasks = order.tasks || [];
  const currency = order.financials?.baseFeeCurrency || 'PLN';
  
  // Calculate average daily crew cost from tasks
  const dailyCrewCost = tasks.reduce((sum, t) => sum + (t.internalCost || 0), 0) / Math.max(tasks.length, 1);
  
  // Get downtime cost
  const downtimeCost = calculateDowntimeCost(tasks, dailyCrewCost);
  
  // Get delay stats
  const delayStats = getDelayStatsByResponsibility(tasks);
  const clientDelayDays = delayStats.CLIENT.totalDays;
  const clientCriticalDelays = tasks.filter(
    t => t.delayResponsibility === 'CLIENT' && t.criticalForTimeline && (t.delayDays || 0) > 0
  );

  // Don't show section if no client delays
  if (clientDelayDays === 0) {
    return null;
  }

  return (
    <Card className="p-6 bg-gradient-to-br from-yellow-50 to-amber-50 border-2 border-yellow-300">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-yellow-600 rounded-full flex items-center justify-center">
            <TrendingDown className="w-6 h-6 text-white" />
          </div>
          <div>
            <h3 className="text-xl text-gray-900">
              {language === 'pl' ? 'Koszty przestojów (Downtime)' : 'Downtime Costs'}
            </h3>
            <p className="text-sm text-yellow-700">
              {language === 'pl' ? 'Umowa § 6.5.3' : 'Contract § 6.5.3'}
            </p>
          </div>
        </div>
        
        <Badge className="bg-yellow-600 text-white flex items-center gap-1">
          <AlertCircle className="w-4 h-4" />
          {language === 'pl' ? 'Opóźnienia klienta' : 'Client delays'}
        </Badge>
      </div>

      {/* Info box */}
      <div className="bg-yellow-100 rounded-lg p-4 mb-4">
        <p className="text-sm text-yellow-900">
          <strong>📊 {language === 'pl' ? 'Co to są koszty przestojów?' : 'What are downtime costs?'}</strong>
        </p>
        <p className="text-sm text-yellow-800 mt-1">
          {language === 'pl' 
            ? 'Zgodnie z umową § 6.5.3, w przypadku opóźnień wynikających z działań lub zaniechań klienta (brak materiałów, brak akceptacji, opóźnienia w płatności), które blokują realizację projektu, Wykonawca ma prawo do rekompensaty za czas przestoju zespołu.'
            : 'According to contract § 6.5.3, in case of delays resulting from client actions or omissions (missing materials, lack of approval, payment delays) that block project execution, Contractor is entitled to compensation for crew downtime.'}
        </p>
      </div>

      {/* Downtime calculation */}
      <div className="bg-white rounded-lg p-4 space-y-3 mb-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-yellow-600" />
            <span className="text-sm text-gray-600">
              {language === 'pl' ? 'Dni opóźnienia (klient)' : 'Delay days (client)'}
            </span>
          </div>
          <span className="text-gray-900">{clientDelayDays} dni</span>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-yellow-600" />
            <span className="text-sm text-gray-600">
              {language === 'pl' ? 'Średni dzienny koszt zespołu' : 'Average daily crew cost'}
            </span>
          </div>
          <span className="text-gray-900">{formatCurrency(dailyCrewCost, currency)}</span>
        </div>

        <div className="border-t pt-3 flex items-center justify-between">
          <span className="text-gray-900">
            {language === 'pl' ? 'Szacowany koszt przestoju' : 'Estimated downtime cost'}
          </span>
          <span className="text-2xl text-yellow-600">
            {formatCurrency(downtimeCost, currency)}
          </span>
        </div>
      </div>

      {/* Critical delays list */}
      {clientCriticalDelays.length > 0 && (
        <div className="bg-white rounded-lg p-4">
          <p className="text-sm text-gray-900 mb-3">
            <strong>
              {language === 'pl' 
                ? `🚨 Zadania krytyczne opóźnione z winy klienta (${clientCriticalDelays.length}):` 
                : `🚨 Critical tasks delayed by client (${clientCriticalDelays.length}):`}
            </strong>
          </p>
          <ul className="space-y-2">
            {clientCriticalDelays.map(task => (
              <li key={task.id} className="flex items-start gap-2 text-sm">
                <div className="w-1.5 h-1.5 rounded-full bg-yellow-600 mt-2 flex-shrink-0" />
                <div className="flex-1">
                  <p className="text-gray-900">{task.name}</p>
                  <p className="text-xs text-gray-600">
                    {language === 'pl' ? 'Opóźnienie:' : 'Delay:'} {task.delayDays} dni
                    {task.delayReason && ` • ${task.delayReason}`}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Admin note */}
      {isAdmin && downtimeCost > 0 && (
        <div className="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
          <p className="text-xs text-blue-900">
            <strong>💡 {language === 'pl' ? 'Akcja dla Admina:' : 'Admin action:'}</strong>
          </p>
          <p className="text-xs text-blue-800 mt-1">
            {language === 'pl' 
              ? `Rozważ utworzenie kosztu dodatkowego typu "CLIENT_DELAY" na kwotę ${formatCurrency(downtimeCost, currency)} zgodnie z § 6.5.3 umowy.`
              : `Consider creating an additional fee of type "CLIENT_DELAY" for ${formatCurrency(downtimeCost, currency)} according to contract § 6.5.3.`}
          </p>
        </div>
      )}
    </Card>
  );
}
