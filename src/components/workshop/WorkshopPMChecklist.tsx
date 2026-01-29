/**
 * WORKSHOP PM CHECKLIST
 * 
 * Checklist dla PM/Producer po ukończeniu warsztatu
 * Pokazuje następne kroki: draft Outcome Plan, tracking, notatki, etc.
 */

import { useState } from 'react';
import { CheckCircle, Circle, FileText, Target, Bell, Edit3, ChevronDown, ChevronUp } from 'lucide-react';
import { useI18n } from '../../contexts/I18nContext';
import { WorkshopOrder, WorkshopChecklist } from '../../types/workshopTypes';
import { workshopService } from '../../services/workshopService';

type WorkshopPMChecklistProps = {
  workshop: WorkshopOrder;
  onGenerateOutcomePlan?: () => void;
  onSendSummary?: () => void;
};

export function WorkshopPMChecklist({
  workshop,
  onGenerateOutcomePlan,
  onSendSummary
}: WorkshopPMChecklistProps) {
  const { language } = useI18n();
  const [expanded, setExpanded] = useState(true);
  const [checklist, setChecklist] = useState<WorkshopChecklist>(
    workshopService.generatePostWorkshopChecklist(workshop, language)
  );
  
  const handleToggleItem = (itemId: string) => {
    setChecklist(prev => ({
      ...prev,
      items: prev.items.map(item =>
        item.id === itemId
          ? {
              ...item,
              completed: !item.completed,
              completedAt: !item.completed ? new Date().toISOString() : undefined
            }
          : item
      ),
      updatedAt: new Date().toISOString()
    }));
  };
  
  const completedCount = checklist.items.filter(i => i.completed).length;
  const totalCount = checklist.items.length;
  const progressPercent = (completedCount / totalCount) * 100;
  
  return (
    <div className="bg-gradient-to-br from-blue-50 to-indigo-50 border-2 border-blue-200 rounded-xl p-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-4 mb-4">
        <div className="flex items-start gap-3 flex-1">
          <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-500 rounded-xl flex items-center justify-center flex-shrink-0">
            <FileText className="w-6 h-6 text-white" />
          </div>
          <div className="flex-1">
            <h3 className="text-lg text-gray-900 font-semibold mb-1">
              {language === 'pl' 
                ? 'Outcome Workshop — następne kroki' 
                : 'Outcome Workshop — next steps'}
            </h3>
            <p className="text-sm text-gray-600">
              {language === 'pl'
                ? 'Co zrobić po ukończeniu warsztatu'
                : 'What to do after workshop completion'}
            </p>
          </div>
        </div>
        
        <button
          onClick={() => setExpanded(!expanded)}
          className="p-2 hover:bg-white/50 rounded-lg transition-colors"
        >
          {expanded ? (
            <ChevronUp className="w-5 h-5 text-gray-600" />
          ) : (
            <ChevronDown className="w-5 h-5 text-gray-600" />
          )}
        </button>
      </div>
      
      {/* Progress Bar */}
      <div className="mb-4">
        <div className="flex items-center justify-between text-sm mb-2">
          <span className="text-gray-600">
            {language === 'pl' ? 'Postęp' : 'Progress'}
          </span>
          <span className="font-medium text-gray-900">
            {completedCount} / {totalCount}
          </span>
        </div>
        <div className="h-2 bg-white rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-blue-500 to-indigo-500 transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>
      
      {expanded && (
        <div className="space-y-3">
          {/* Checklist Items */}
          {checklist.items.map((item) => (
            <button
              key={item.id}
              onClick={() => handleToggleItem(item.id)}
              className={`w-full flex items-start gap-3 p-4 rounded-lg border-2 transition-all text-left ${
                item.completed
                  ? 'border-green-300 bg-green-50'
                  : 'border-white bg-white hover:border-blue-300'
              }`}
            >
              <div className="flex-shrink-0 mt-0.5">
                {item.completed ? (
                  <CheckCircle className="w-5 h-5 text-green-600" />
                ) : (
                  <Circle className="w-5 h-5 text-gray-400" />
                )}
              </div>
              <div className="flex-1">
                <p className={`text-sm font-medium ${
                  item.completed ? 'text-green-900 line-through' : 'text-gray-900'
                }`}>
                  {item.label[language]}
                </p>
                {item.completed && item.completedAt && (
                  <p className="text-xs text-green-600 mt-1">
                    ✓ {language === 'pl' ? 'Ukończono' : 'Completed'}: {new Date(item.completedAt).toLocaleDateString()}
                  </p>
                )}
              </div>
            </button>
          ))}
          
          {/* Quick Actions */}
          <div className="pt-4 border-t border-blue-200 space-y-2">
            <p className="text-sm font-medium text-gray-700 mb-3">
              {language === 'pl' ? 'Szybkie akcje:' : 'Quick actions:'}
            </p>
            
            <div className="grid md:grid-cols-2 gap-2">
              {onGenerateOutcomePlan && (
                <button
                  onClick={onGenerateOutcomePlan}
                  className="px-4 py-2.5 bg-white text-gray-700 border border-gray-300 rounded-lg hover:border-indigo-400 hover:bg-indigo-50 transition-all font-medium text-sm flex items-center gap-2"
                >
                  <Target className="w-4 h-4" />
                  {language === 'pl' ? 'Generuj Outcome Plan' : 'Generate Outcome Plan'}
                </button>
              )}
              
              {onSendSummary && (
                <button
                  onClick={onSendSummary}
                  className="px-4 py-2.5 bg-white text-gray-700 border border-gray-300 rounded-lg hover:border-indigo-400 hover:bg-indigo-50 transition-all font-medium text-sm flex items-center gap-2"
                >
                  <Bell className="w-4 h-4" />
                  {language === 'pl' ? 'Wyślij notatkę' : 'Send summary'}
                </button>
              )}
            </div>
          </div>
          
          {/* All completed message */}
          {completedCount === totalCount && (
            <div className="bg-green-100 border border-green-300 rounded-lg p-4 mt-4">
              <div className="flex items-start gap-3">
                <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-green-900 mb-1">
                    {language === 'pl' 
                      ? 'Wszystkie zadania ukończone!' 
                      : 'All tasks completed!'}
                  </p>
                  <p className="text-sm text-green-700">
                    {language === 'pl'
                      ? 'Świetna robota! Outcome Plan gotowy do użycia.'
                      : 'Great job! Outcome Plan ready to use.'}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
