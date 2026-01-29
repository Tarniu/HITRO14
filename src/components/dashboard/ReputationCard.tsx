import { useI18n } from '../../contexts/I18nContext';
import { Info, HelpCircle, ArrowRight, Lightbulb } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '../ui/tooltip';
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle, DrawerDescription, DrawerFooter, DrawerClose } from '../ui/drawer';
import { Button } from '../ui/button';
import { useState } from 'react';

interface ReputationCardProps {
  stats: {
    punctuality: number; // 0-100
    avgResponseTime: number; // in minutes
    revisionRate: number; // average revisions per task
    reliabilityScore: number; // 0-100 (No-show rate)
  };
}

export function ReputationCard({ stats }: ReputationCardProps) {
  const { language } = useI18n();
  const [showTips, setShowTips] = useState(false);

  const MetricRow = ({ 
    label, 
    value, 
    subValue, 
    color, 
    tooltip 
  }: { 
    label: string; 
    value: string; 
    subValue: number; // 0-100 for bar
    color: string;
    tooltip: string;
  }) => (
    <div className="mb-4 last:mb-0">
      <div className="flex justify-between items-center mb-1">
        <div className="flex items-center gap-1.5">
          <span className="text-sm font-medium text-gray-700">{label}</span>
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger>
                <HelpCircle className="w-3 h-3 text-gray-400" />
              </TooltipTrigger>
              <TooltipContent>
                <p className="w-48 text-xs">{tooltip}</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
        <span className="text-sm font-bold text-gray-900">{value}</span>
      </div>
      <div className="h-1.5 w-full bg-gray-100 rounded-full overflow-hidden">
        <div 
          className={`h-full rounded-full ${color}`} 
          style={{ width: `${subValue}%` }}
        />
      </div>
    </div>
  );

  return (
    <>
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
        <div className="flex justify-between items-center mb-5">
          <h3 className="font-bold text-gray-900">
            {language === 'pl' ? 'Zdrowie profilu' : 'Profile Health'}
          </h3>
          <span className="text-xs text-green-600 bg-green-50 px-2 py-1 rounded-full font-medium">
            Good standing
          </span>
        </div>

        <div className="space-y-1">
          <MetricRow 
            label={language === 'pl' ? 'Terminowość' : 'Punctuality'}
            value={`${stats.punctuality}%`}
            subValue={stats.punctuality}
            color="bg-green-500"
            tooltip={language === 'pl' ? 'Procent zadań oddanych przed czasem.' : 'Percentage of tasks delivered on time.'}
          />
          
          <MetricRow 
            label="Response SLA"
            value={`${stats.avgResponseTime} min`}
            subValue={Math.max(0, 100 - (stats.avgResponseTime / 60) * 25)} // Example calc
            color="bg-blue-500"
            tooltip={language === 'pl' ? 'Średni czas odpowiedzi w godzinach pracy.' : 'Average response time during working hours.'}
          />

          <MetricRow 
            label={language === 'pl' ? 'Poprawki' : 'Revision rate'}
            value={`${stats.revisionRate}x`}
            subValue={Math.max(0, 100 - stats.revisionRate * 20)}
            color="bg-purple-500"
            tooltip={language === 'pl' ? 'Średnia liczba poprawek na zadanie.' : 'Average number of revisions per task.'}
          />

          <MetricRow 
            label={language === 'pl' ? 'Niezawodność' : 'Reliability'}
            value={`${stats.reliabilityScore}%`}
            subValue={stats.reliabilityScore}
            color="bg-emerald-500"
            tooltip={language === 'pl' ? 'Brak nieobecności (no-show) w ostatnich 90 dniach.' : 'No-shows in the last 90 days.'}
          />
        </div>

        <div className="mt-5 pt-4 border-t border-gray-100 flex justify-between items-center">
          <p className="text-xs text-gray-500 italic flex-1">
            {language === 'pl' 
              ? 'Wskaźniki wpływają na matching.' 
              : 'Metrics affect matching.'}
          </p>
          <button 
            onClick={() => setShowTips(true)}
            className="text-xs font-bold text-purple-600 hover:text-purple-800 flex items-center gap-1"
          >
            {language === 'pl' ? 'Jak poprawić?' : 'Improve tips'}
            <ArrowRight className="w-3 h-3" />
          </button>
        </div>
      </div>

      <Drawer open={showTips} onOpenChange={setShowTips}>
        <DrawerContent>
          <div className="mx-auto w-full max-w-sm">
            <DrawerHeader>
              <DrawerTitle className="flex items-center gap-2">
                <Lightbulb className="w-5 h-5 text-yellow-500" />
                {language === 'pl' ? 'Jak poprawić wynik?' : 'How to improve?'}
              </DrawerTitle>
              <DrawerDescription>
                 {language === 'pl' ? '3 proste kroki do lepszej widoczności.' : '3 simple steps for better visibility.'}
              </DrawerDescription>
            </DrawerHeader>
            <div className="p-4 pb-0 space-y-4">
              <div className="flex gap-4 p-3 bg-blue-50 rounded-lg">
                <div className="text-2xl">⚡</div>
                <div>
                  <h4 className="font-bold text-sm text-gray-900">Szybka reakcja</h4>
                  <p className="text-xs text-gray-600">Odpowiadaj na wiadomości w ciągu 60 minut w godzinach pracy, aby podnieść Response SLA.</p>
                </div>
              </div>
              <div className="flex gap-4 p-3 bg-green-50 rounded-lg">
                <div className="text-2xl">📅</div>
                <div>
                  <h4 className="font-bold text-sm text-gray-900">Aktualizuj dostępność</h4>
                  <p className="text-xs text-gray-600">Unikaj odrzucania ofert z powodu braku czasu. System nagradza aktualny kalendarz.</p>
                </div>
              </div>
               <div className="flex gap-4 p-3 bg-purple-50 rounded-lg">
                <div className="text-2xl">✅</div>
                <div>
                  <h4 className="font-bold text-sm text-gray-900">Zamykaj zadania</h4>
                  <p className="text-xs text-gray-600">Oznaczaj zadania jako "Done" natychmiast po zakończeniu, nie czekaj na koniec dnia.</p>
                </div>
              </div>
            </div>
            <DrawerFooter>
              <DrawerClose asChild>
                <Button variant="outline">Rozumiem</Button>
              </DrawerClose>
            </DrawerFooter>
          </div>
        </DrawerContent>
      </Drawer>
    </>
  );
}