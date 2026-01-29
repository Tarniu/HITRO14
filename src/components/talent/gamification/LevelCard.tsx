import { motion } from 'motion/react';
import { TalentLevel } from '../../../utils/gamificationEngine';
import { Shield, Star, Crown, Info } from 'lucide-react';
import { useI18n } from '../../../contexts/I18nContext';

interface LevelCardProps {
  level: TalentLevel;
  progress: number;
}

export function LevelCard({ level, progress }: LevelCardProps) {
  const { language } = useI18n();

  const getLevelConfig = (lvl: TalentLevel) => {
    switch (lvl) {
      case 'Elite':
        return {
          icon: <Crown className="w-6 h-6 text-yellow-500" />,
          bg: 'bg-gradient-to-r from-gray-900 to-gray-800',
          text: 'text-white',
          accent: 'text-yellow-400',
          barBg: 'bg-gray-700',
          barFill: 'bg-gradient-to-r from-yellow-400 to-yellow-600'
        };
      case 'Pro':
        return {
          icon: <Star className="w-6 h-6 text-blue-500" />,
          bg: 'bg-white border border-gray-200',
          text: 'text-gray-900',
          accent: 'text-blue-600',
          barBg: 'bg-gray-100',
          barFill: 'bg-gradient-to-r from-blue-400 to-indigo-500'
        };
      default: // Starter
        return {
          icon: <Shield className="w-6 h-6 text-gray-400" />,
          bg: 'bg-white border border-gray-200',
          text: 'text-gray-900',
          accent: 'text-gray-600',
          barBg: 'bg-gray-100',
          barFill: 'bg-gray-400'
        };
    }
  };

  const config = getLevelConfig(level);

  return (
    <div className={`rounded-2xl p-6 shadow-sm ${config.bg} relative overflow-hidden`}>
      {/* Background decorations for Elite */}
      {level === 'Elite' && (
        <div className="absolute top-0 right-0 w-64 h-64 bg-yellow-500/10 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none" />
      )}

      <div className="flex justify-between items-start relative z-10">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className={`text-sm uppercase tracking-wider font-semibold ${level === 'Elite' ? 'text-gray-400' : 'text-gray-500'}`}>
              Current Status
            </span>
          </div>
          <div className="flex items-center gap-3 mb-4">
             <div className={`p-2 rounded-lg ${level === 'Elite' ? 'bg-gray-800' : 'bg-gray-50'}`}>
                {config.icon}
             </div>
             <h2 className={`text-3xl font-bold ${config.text}`}>
               {level}
             </h2>
          </div>
        </div>
        
        <div className="text-right">
           <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium ${
             level === 'Elite' ? 'bg-yellow-500/20 text-yellow-300' : 'bg-gray-100 text-gray-600'
           }`}>
             {language === 'pl' ? 'Wymagania spełnione' : 'Requirements met'}
           </span>
        </div>
      </div>

      <div className="relative z-10 mt-2">
        <div className="flex justify-between text-xs mb-2 opacity-80">
          <span className={config.text}>
             {level === 'Elite' ? 'Max level reached' : `Progress to ${level === 'Starter' ? 'Pro' : 'Elite'}`}
          </span>
          <span className={config.text}>{Math.round(progress)}%</span>
        </div>
        <div className={`h-2 rounded-full overflow-hidden ${config.barBg}`}>
          <motion.div 
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 1, ease: "easeOut" }}
            className={`h-full rounded-full ${config.barFill}`}
          />
        </div>
        
        <p className={`text-xs mt-4 flex items-center gap-1.5 ${level === 'Elite' ? 'text-gray-400' : 'text-gray-500'}`}>
          <Info className="w-3.5 h-3.5" />
          {language === 'pl' 
            ? 'Wyższy poziom zwiększa priorytet dopasowania i liczbę dostępnych ofert.' 
            : 'Level increases matching priority and eligible offers.'}
        </p>
      </div>
    </div>
  );
}