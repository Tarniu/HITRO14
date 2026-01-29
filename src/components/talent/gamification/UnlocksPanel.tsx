import { UnlockItem } from '../../../utils/gamificationEngine';
import { Lock, Unlock, CheckCircle2 } from 'lucide-react';
import { useI18n } from '../../../contexts/I18nContext';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '../../ui/tooltip';

interface UnlocksPanelProps {
  unlocks: UnlockItem[];
}

export function UnlocksPanel({ unlocks }: UnlocksPanelProps) {
  const { language } = useI18n();

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="font-bold text-gray-900 text-lg">
          {language === 'pl' ? 'Odblokowania & Korzyści' : 'Unlocks & Benefits'}
        </h3>
        <span className="text-xs text-gray-400 bg-gray-50 px-2 py-1 rounded-full">
          {unlocks.filter(u => u.isUnlocked).length} / {unlocks.length} Unlocked
        </span>
      </div>

      <div className="space-y-4">
        {unlocks.map((item) => (
          <div 
            key={item.id}
            className={`flex items-start gap-4 p-4 rounded-xl border transition-all ${
              item.isUnlocked 
                ? 'bg-gradient-to-r from-purple-50 to-white border-purple-100' 
                : 'bg-gray-50 border-transparent opacity-80'
            }`}
          >
            <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
              item.isUnlocked ? 'bg-purple-100 text-purple-600' : 'bg-gray-200 text-gray-400'
            }`}>
              {item.isUnlocked ? <Unlock className="w-5 h-5" /> : <Lock className="w-5 h-5" />}
            </div>
            
            <div className="flex-1">
              <div className="flex justify-between items-start">
                <h4 className={`font-bold ${item.isUnlocked ? 'text-gray-900' : 'text-gray-500'}`}>
                  {item.title}
                </h4>
                {item.isUnlocked ? (
                  <CheckCircle2 className="w-5 h-5 text-green-500" />
                ) : (
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger>
                         <span className="text-xs text-gray-400 border border-gray-200 px-2 py-1 rounded bg-white">
                           Locked
                         </span>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p className="text-xs">{item.requirement}</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                )}
              </div>
              
              <p className="text-sm text-gray-600 mt-1">
                {item.description}
              </p>
              
              {!item.isUnlocked && (
                <p className="text-xs text-purple-600 font-medium mt-2 flex items-center gap-1">
                  <Lock className="w-3 h-3" />
                  {item.requirement}
                </p>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}