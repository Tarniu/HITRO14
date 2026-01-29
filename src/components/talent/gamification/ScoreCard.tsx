import { motion } from 'motion/react';
import { ScoreBreakdown } from '../../../utils/gamificationEngine';
import { useI18n } from '../../../contexts/I18nContext';
import { Info, ChevronDown, ChevronUp, Flame, ArrowRight } from 'lucide-react';
import { useState } from 'react';
import { Button } from '../../ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '../../ui/popover';

interface ScoreCardProps {
  data: ScoreBreakdown;
  onAction?: () => void;
  actionLabel?: string;
  variant?: 'setup' | 'reliability' | 'quality';
}

export function ScoreCard({ data, onAction, actionLabel, variant = 'reliability' }: ScoreCardProps) {
  const { language } = useI18n();
  const [isExpanded, setIsExpanded] = useState(false);

  const getColor = (score: number) => {
    if (score >= 90) return 'text-green-600 bg-green-500';
    if (score >= 70) return 'text-blue-600 bg-blue-500';
    if (score >= 50) return 'text-amber-600 bg-amber-500';
    return 'text-red-600 bg-red-500';
  };

  const getRingColor = (score: number) => {
    if (score >= 90) return '#10B981'; // Green
    if (score >= 70) return '#3B82F6'; // Blue
    if (score >= 50) return '#F59E0B'; // Amber
    return '#EF4444'; // Red
  };

  // Circular Progress
  const radius = 28;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (data.score / 100) * circumference;

  return (
    <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5 relative overflow-hidden transition-shadow hover:shadow-md">
      <div className="flex justify-between items-start">
        <div>
          <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wide mb-1">
            {data.label}
          </h3>
          <div className="flex items-baseline gap-1">
            <span className="text-3xl font-bold text-gray-900">{data.score}</span>
            <span className="text-sm text-gray-400">/100</span>
          </div>

          {data.streak && data.streak.count > 0 && (
             <div className="flex items-center gap-1.5 mt-2 bg-orange-50 text-orange-700 px-2 py-1 rounded-full w-fit">
                <Flame className="w-3.5 h-3.5 fill-orange-500" />
                <span className="text-xs font-bold">
                  {data.streak.label}: {data.streak.count}
                </span>
                <Popover>
                  <PopoverTrigger asChild>
                    <button className="ml-0.5 text-orange-600 hover:text-orange-800 transition-colors">
                      <Info className="w-3.5 h-3.5" />
                    </button>
                  </PopoverTrigger>
                  <PopoverContent className="w-72 p-4">
                    <div className="space-y-2">
                      <h4 className="font-semibold text-sm text-gray-900 flex items-center gap-2">
                        <Flame className="w-4 h-4 text-orange-500" />
                        {language === 'pl' ? 'SLA Streak' : 'SLA Streak'}
                      </h4>
                      <p className="text-xs text-gray-600 leading-relaxed">
                        {language === 'pl' 
                          ? 'Seria kolejnych okresów, w których utrzymujesz wysoki standard jakości obsługi (SLA - Service Level Agreement). Im dłuższa seria, tym wyższy bonus do wyniku!'
                          : 'A series of consecutive periods where you maintain high service quality standards (SLA - Service Level Agreement). The longer the streak, the higher your score bonus!'}
                      </p>
                      <div className="pt-2 border-t border-gray-200">
                        <p className="text-xs text-gray-500">
                          <strong>{language === 'pl' ? 'Wskazówka:' : 'Tip:'}</strong>{' '}
                          {language === 'pl' 
                            ? 'Odpowiadaj szybko na wiadomości i dotrzymuj terminów, aby utrzymać swoją serię!'
                            : 'Respond quickly to messages and meet deadlines to maintain your streak!'}
                        </p>
                      </div>
                      <div className="pt-2">
                        <a 
                          href="/documentation/gamification-system"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs text-purple-600 hover:text-purple-800 font-medium flex items-center gap-1 transition-colors"
                          onClick={(e) => {
                            e.preventDefault();
                            window.history.pushState({}, '', '/documentation/gamification-system');
                            window.dispatchEvent(new PopStateEvent('popstate'));
                          }}
                        >
                          {language === 'pl' ? 'Więcej o systemie punktacji' : 'Learn more about scoring system'}
                          <ArrowRight className="w-3 h-3" />
                        </a>
                      </div>
                    </div>
                  </PopoverContent>
                </Popover>
             </div>
          )}
        </div>

        {/* Circular Progress */}
        <div className="relative w-16 h-16 flex items-center justify-center">
           <svg className="transform -rotate-90 w-16 h-16">
            <circle
              cx="32"
              cy="32"
              r={radius}
              stroke="currentColor"
              strokeWidth="4"
              fill="transparent"
              className="text-gray-100"
            />
            <motion.circle
              initial={{ strokeDashoffset: circumference }}
              animate={{ strokeDashoffset }}
              transition={{ duration: 1, ease: "easeOut" }}
              cx="32"
              cy="32"
              r={radius}
              stroke={getRingColor(data.score)}
              strokeWidth="4"
              fill="transparent"
              strokeDasharray={circumference}
              strokeLinecap="round"
            />
          </svg>
        </div>
      </div>

      <div className="mt-6 space-y-3">
        {data.subMetrics.map((metric, idx) => (
          <div key={idx} className="flex justify-between text-sm">
            <span className="text-gray-600">{metric.label}</span>
            <span className={`font-medium ${
              metric.status === 'good' ? 'text-green-600' : 
              metric.status === 'bad' ? 'text-red-600' : 'text-gray-900'
            }`}>
              {metric.value}
            </span>
          </div>
        ))}
      </div>

      <div className="mt-4 pt-4 border-t border-gray-50 flex items-center justify-between">
         <Popover>
            <PopoverTrigger asChild>
               <button className="text-xs text-gray-400 hover:text-gray-600 flex items-center gap-1">
                 <Info className="w-3 h-3" />
                 {language === 'pl' ? 'Co wpływa na wynik?' : 'What affects this?'}
               </button>
            </PopoverTrigger>
            <PopoverContent className="w-64 p-3">
               <div className="space-y-2">
                 <h4 className="font-bold text-xs text-gray-900 mb-1">Tips to improve:</h4>
                 <ul className="space-y-1">
                   {data.tips.map((tip, i) => (
                     <li key={i} className="text-xs text-gray-600 flex items-start gap-1.5">
                       <span className="text-green-500 mt-0.5">•</span>
                       {tip}
                     </li>
                   ))}
                 </ul>
               </div>
            </PopoverContent>
         </Popover>

         {onAction && (
           <button 
             onClick={onAction}
             className="text-xs font-bold text-purple-600 hover:text-purple-800 flex items-center gap-1"
           >
             {actionLabel || (language === 'pl' ? 'Popraw' : 'Improve')}
             <ArrowRight className="w-3 h-3" />
           </button>
         )}
      </div>
    </div>
  );
}