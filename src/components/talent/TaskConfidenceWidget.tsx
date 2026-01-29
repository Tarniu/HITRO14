/**
 * TASK CONFIDENCE WIDGET
 * 
 * Slider dla confidence + przycisk "Request Help"
 * Pokazuje się w task detail view dla talenta
 */

import { useState } from 'react';
import { OrderTask, MentorTopic } from '../../types/core';
import { AlertCircle, HelpCircle, TrendingUp } from 'lucide-react';
import { Button } from '../ui/button';

type TaskConfidenceWidgetProps = {
  task: OrderTask;
  currentConfidence: number;
  onConfidenceChange: (confidence: number) => void;
  onRequestHelp: (params: {
    confidenceScore: number;
    uncertaintyReason: string;
    suggestedTopic: MentorTopic;
  }) => void;
};

export function TaskConfidenceWidget({
  task,
  currentConfidence,
  onConfidenceChange,
  onRequestHelp
}: TaskConfidenceWidgetProps) {
  const [showHelpForm, setShowHelpForm] = useState(false);
  const [uncertaintyReason, setUncertaintyReason] = useState('');
  const [selectedTopic, setSelectedTopic] = useState<MentorTopic>('PRODUCTION_PLANNING');
  
  const getConfidenceColor = (confidence: number): string => {
    if (confidence >= 70) return 'from-green-500 to-emerald-600';
    if (confidence >= 50) return 'from-yellow-500 to-orange-500';
    return 'from-red-500 to-red-600';
  };
  
  const getConfidenceLabel = (confidence: number): string => {
    if (confidence >= 90) return 'Bardzo pewny - gotowy do działania! 🚀';
    if (confidence >= 70) return 'Pewny - potrafię to zrobić ✅';
    if (confidence >= 50) return 'Średnia pewność - dam radę, ale...';
    if (confidence >= 30) return 'Niska pewność - potrzebuję wsparcia ⚠️';
    return 'Bardzo niska pewność - potrzebuję pomocy! 🆘';
  };
  
  const shouldShowHelpButton = currentConfidence < 50;
  
  const topicOptions: { value: MentorTopic; label: string }[] = [
    { value: 'CINEMATOGRAPHY', label: 'Obraz i kompozycja' },
    { value: 'LIGHTING', label: 'Oświetlenie' },
    { value: 'EDITING', label: 'Montaż' },
    { value: 'COLOR_GRADING', label: 'Koloryzacja' },
    { value: 'SOUND_DESIGN', label: 'Dźwięk' },
    { value: 'MOTION_GRAPHICS', label: 'Motion graphics' },
    { value: 'DIRECTING', label: 'Reżyseria' },
    { value: 'PRODUCTION_PLANNING', label: 'Planowanie produkcji' },
    { value: 'CLIENT_COMMUNICATION', label: 'Komunikacja z klientem' },
    { value: 'TECHNICAL_SETUP', label: 'Konfiguracja techniczna' },
    { value: 'CREATIVE_DIRECTION', label: 'Kierunek kreatywny' },
    { value: 'EQUIPMENT_OPERATION', label: 'Obsługa sprzętu' }
  ];
  
  const handleSubmitHelpRequest = () => {
    if (!uncertaintyReason.trim()) {
      alert('Proszę opisz czego dokładnie potrzebujesz pomocy.');
      return;
    }
    
    onRequestHelp({
      confidenceScore: currentConfidence,
      uncertaintyReason,
      suggestedTopic: selectedTopic
    });
    
    setShowHelpForm(false);
    setUncertaintyReason('');
  };
  
  return (
    <div className="bg-white rounded-xl border-2 border-gray-200 p-6">
      {/* Header */}
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center">
          <TrendingUp className="w-5 h-5 text-indigo-600" />
        </div>
        <div>
          <h3 className="text-lg font-semibold text-gray-900">Jak bardzo pewny jesteś tego taska?</h3>
          <p className="text-sm text-gray-600">Bądź szczery - to pomaga całemu zespołowi!</p>
        </div>
      </div>
      
      {/* Confidence Slider */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-gray-600">Pewność siebie:</span>
          <span className="text-lg font-bold text-gray-900">{currentConfidence}%</span>
        </div>
        
        <input
          type="range"
          min="0"
          max="100"
          value={currentConfidence}
          onChange={(e) => onConfidenceChange(Number(e.target.value))}
          className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider"
          style={{
            background: `linear-gradient(to right, 
              ${currentConfidence >= 70 ? '#10b981' : currentConfidence >= 50 ? '#f59e0b' : '#ef4444'} 0%, 
              ${currentConfidence >= 70 ? '#10b981' : currentConfidence >= 50 ? '#f59e0b' : '#ef4444'} ${currentConfidence}%, 
              #e5e7eb ${currentConfidence}%, 
              #e5e7eb 100%)`
          }}
        />
        
        <p className={`text-sm mt-2 bg-gradient-to-r ${getConfidenceColor(currentConfidence)} bg-clip-text text-transparent font-medium`}>
          {getConfidenceLabel(currentConfidence)}
        </p>
      </div>
      
      {/* Help Section (shows if confidence < 50%) */}
      {shouldShowHelpButton && !showHelpForm && (
        <div className="bg-orange-50 border-2 border-orange-200 rounded-lg p-4 mb-4">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-orange-600 mt-0.5 flex-shrink-0" />
            <div className="flex-1">
              <p className="text-sm text-orange-900 mb-3">
                <strong>Niska pewność?</strong> Nie ma w tym nic złego! Możesz poprosić o pomoc 
                doświadczonego mentora - sesja 1:1 pomoże Ci rozwiązać wątpliwości.
              </p>
              <Button
                onClick={() => setShowHelpForm(true)}
                className="bg-orange-600 hover:bg-orange-700 text-white font-medium"
                size="sm"
              >
                <HelpCircle className="w-4 h-4 mr-2" />
                Poproś o pomoc mentora
              </Button>
            </div>
          </div>
        </div>
      )}
      
      {/* Help Request Form */}
      {showHelpForm && (
        <div className="bg-blue-50 border-2 border-blue-200 rounded-lg p-4">
          <h4 className="text-sm font-semibold text-blue-900 mb-3">
            Opisz czego potrzebujesz pomocy
          </h4>
          
          {/* Topic Selection */}
          <div className="mb-3">
            <label className="text-sm text-gray-700 mb-1 block">Obszar wsparcia:</label>
            <select
              value={selectedTopic}
              onChange={(e) => setSelectedTopic(e.target.value as MentorTopic)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
            >
              {topicOptions.map(option => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
          
          {/* Problem Description */}
          <div className="mb-3">
            <label className="text-sm text-gray-700 mb-1 block">
              Opisz problem (bądź konkretny):
            </label>
            <textarea
              value={uncertaintyReason}
              onChange={(e) => setUncertaintyReason(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
              rows={3}
              placeholder="Np. 'Nie wiem jak ustawić oświetlenie do tego ujęcia' lub 'Nie jestem pewny który codec wybrać'"
            />
          </div>
          
          {/* Actions */}
          <div className="flex gap-2">
            <Button
              onClick={handleSubmitHelpRequest}
              className="bg-blue-600 hover:bg-blue-700 text-white font-medium flex-1"
              size="sm"
            >
              Poproś o pomoc
            </Button>
            <Button
              onClick={() => {
                setShowHelpForm(false);
                setUncertaintyReason('');
              }}
              variant="ghost"
              size="sm"
            >
              Anuluj
            </Button>
          </div>
          
          <p className="text-xs text-gray-600 mt-2">
            💡 System zaproponuje Ci dostępnych mentorów, którzy mogą pomóc.
          </p>
        </div>
      )}
      
      {/* Info Box */}
      {currentConfidence >= 70 && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-3">
          <p className="text-sm text-green-900">
            ✅ <strong>Świetnie!</strong> Wysoka pewność oznacza, że jesteś gotowy do działania. 
            Jeśli coś się zmieni, zawsze możesz wrócić i poprosić o pomoc.
          </p>
        </div>
      )}
    </div>
  );
}
