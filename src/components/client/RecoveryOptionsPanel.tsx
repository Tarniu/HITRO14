/**
 * RECOVERY OPTIONS PANEL
 * 
 * Pokazuje konkretne opcje ratowania projektu
 * FRIENDLY & TRANSPARENT - klient widzi wpływ na termin i koszt, ale NIE stawki godzinowe
 */

import { useState } from 'react';
import { RecoveryOption, Order } from '../../types/core';
import { formatCostChange, formatDeadlineChange } from '../../services/recoveryOptionsService';
import { X, CheckCircle, Clock, DollarSign, ChevronDown, ChevronUp, Info } from 'lucide-react';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';

type RecoveryOptionsPanelProps = {
  order: Order;
  recoveryOptions: RecoveryOption[];
  onSelectOption: (option: RecoveryOption) => void;
  onClose: () => void;
  currencySymbol?: string;
};

export function RecoveryOptionsPanel({
  order,
  recoveryOptions,
  onSelectOption,
  onClose,
  currencySymbol = 'zł'
}: RecoveryOptionsPanelProps) {
  const [expandedOptionId, setExpandedOptionId] = useState<string | null>(null);
  
  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Opcje recovery</h2>
            <p className="text-sm text-gray-600 mt-1">
              Wybierz najlepsze rozwiązanie dla Twojego projektu
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-6 h-6 text-gray-600" />
          </button>
        </div>
        
        {/* Intro */}
        <div className="px-6 py-4 bg-blue-50 border-b border-blue-100">
          <div className="flex items-start gap-3">
            <Info className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
            <div>
              <p className="text-sm text-blue-900">
                <strong>Transparentnie pokazujemy wpływ każdej opcji</strong> na termin i koszt.
                Wybierz to, co najlepiej pasuje do Twoich priorytetów. Wszystkie opcje są realne
                i zweryfikowane przez naszych producentów.
              </p>
            </div>
          </div>
        </div>
        
        {/* Options List */}
        <div className="px-6 py-6 space-y-4">
          {recoveryOptions.map((option, index) => {
            const isExpanded = expandedOptionId === option.id;
            const isRecommended = index === 0; // First option is usually recommended
            
            return (
              <div
                key={option.id}
                className={`border-2 rounded-xl overflow-hidden transition-all ${
                  isRecommended 
                    ? 'border-indigo-300 bg-indigo-50' 
                    : 'border-gray-200 bg-white hover:border-gray-300'
                }`}
              >
                <div className="p-4">
                  <div className="flex items-start justify-between gap-4 mb-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="text-lg font-semibold text-gray-900">
                          {option.title}
                        </h3>
                        {isRecommended && (
                          <Badge className="bg-indigo-600 text-white text-xs">
                            ⭐ Polecane
                          </Badge>
                        )}
                      </div>
                      <p className="text-sm text-gray-600">
                        {option.description}
                      </p>
                      {option.recommendation && (
                        <p className="text-xs text-gray-500 mt-1 italic">
                          💡 {option.recommendation}
                        </p>
                      )}
                    </div>
                  </div>
                  
                  {/* Impact Summary */}
                  <div className="grid grid-cols-2 gap-3 mb-3">
                    {/* Deadline Impact */}
                    <div className="bg-white rounded-lg p-3 border border-gray-200">
                      <div className="flex items-center gap-2 mb-1">
                        <Clock className="w-4 h-4 text-gray-600" />
                        <span className="text-xs text-gray-600 font-medium">Wpływ na termin</span>
                      </div>
                      <p className={`text-sm font-semibold ${
                        option.impactOnDeadline > 0 
                          ? 'text-orange-600' 
                          : option.impactOnDeadline < 0 
                          ? 'text-green-600' 
                          : 'text-gray-600'
                      }`}>
                        {formatDeadlineChange(option.impactOnDeadline)}
                      </p>
                      {option.newDeadline && (
                        <p className="text-xs text-gray-500 mt-1">
                          Nowy deadline: {new Date(option.newDeadline).toLocaleDateString('pl-PL', {
                            day: 'numeric',
                            month: 'long',
                            year: 'numeric'
                          })}
                        </p>
                      )}
                    </div>
                    
                    {/* Cost Impact */}
                    <div className="bg-white rounded-lg p-3 border border-gray-200">
                      <div className="flex items-center gap-2 mb-1">
                        <DollarSign className="w-4 h-4 text-gray-600" />
                        <span className="text-xs text-gray-600 font-medium">Wpływ na koszt</span>
                      </div>
                      <p className={`text-sm font-semibold ${
                        option.impactOnCost > 0 
                          ? 'text-orange-600' 
                          : option.impactOnCost < 0 
                          ? 'text-green-600' 
                          : 'text-gray-600'
                      }`}>
                        {formatCostChange(option.impactOnCost, currencySymbol)}
                      </p>
                      {option.newTotalCost && (
                        <p className="text-xs text-gray-500 mt-1">
                          Nowy total: {option.newTotalCost.toLocaleString()} {currencySymbol}
                        </p>
                      )}
                    </div>
                  </div>
                  
                  {/* Details (expandable) */}
                  {option.details && (
                    <div className="mb-3">
                      <button
                        onClick={() => setExpandedOptionId(isExpanded ? null : option.id)}
                        className="flex items-center gap-2 text-sm text-indigo-600 hover:text-indigo-700 font-medium"
                      >
                        {isExpanded ? (
                          <>
                            <ChevronUp className="w-4 h-4" />
                            Ukryj szczegóły
                          </>
                        ) : (
                          <>
                            <ChevronDown className="w-4 h-4" />
                            Pokaż szczegóły
                          </>
                        )}
                      </button>
                      
                      {isExpanded && (
                        <div className="mt-3 p-3 bg-gray-50 rounded-lg text-sm space-y-2">
                          {/* REDUCE_SCOPE details */}
                          {option.type === 'REDUCE_SCOPE' && option.details.removedDeliverables && (
                            <div>
                              <p className="font-medium text-gray-700 mb-1">Usuwamy z zakresu:</p>
                              <ul className="list-disc list-inside text-gray-600 space-y-1">
                                {option.details.removedDeliverables.map((item, i) => (
                                  <li key={i}>{item}</li>
                                ))}
                              </ul>
                            </div>
                          )}
                          
                          {option.type === 'REDUCE_SCOPE' && option.details.reducedRounds && (
                            <div>
                              <p className="font-medium text-gray-700">
                                Rundy feedbacku: {option.details.reducedRounds.from} → {option.details.reducedRounds.to}
                              </p>
                            </div>
                          )}
                          
                          {/* ADD_SENIOR_CONSULTING details */}
                          {option.type === 'ADD_SENIOR_CONSULTING' && (
                            <>
                              <div>
                                <p className="font-medium text-gray-700">Konsultant:</p>
                                <p className="text-gray-600">{option.details.consultantName}</p>
                              </div>
                              <div>
                                <p className="font-medium text-gray-700">Zakres konsultacji:</p>
                                <p className="text-gray-600">{option.details.consultingScope}</p>
                              </div>
                              <div>
                                <p className="font-medium text-gray-700">Czas:</p>
                                <p className="text-gray-600">{option.details.consultingHours}h pracy</p>
                              </div>
                            </>
                          )}
                          
                          {/* ADD_ADDITIONAL_PERSON details */}
                          {option.type === 'ADD_ADDITIONAL_PERSON' && (
                            <>
                              <div>
                                <p className="font-medium text-gray-700">Rola:</p>
                                <p className="text-gray-600">{option.details.personRole}</p>
                              </div>
                              <div>
                                <p className="font-medium text-gray-700">Wsparcie:</p>
                                <p className="text-gray-600">{option.details.additionalCapacity}</p>
                              </div>
                            </>
                          )}
                          
                          {/* MARK_AS_RUSH details */}
                          {option.type === 'MARK_AS_RUSH' && (
                            <>
                              <div>
                                <p className="font-medium text-gray-700">Rush SLA:</p>
                                <p className="text-gray-600">{option.details.rushSLA}</p>
                              </div>
                              <div>
                                <p className="font-medium text-gray-700 mb-1">Wymaga od Ciebie:</p>
                                <ul className="list-disc list-inside text-gray-600 space-y-1">
                                  {option.details.rushRequirements?.map((req, i) => (
                                    <li key={i}>{req}</li>
                                  ))}
                                </ul>
                              </div>
                            </>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                  
                  {/* Action Button */}
                  <div className="flex gap-3">
                    <Button
                      onClick={() => onSelectOption(option)}
                      className={`flex-1 ${
                        isRecommended 
                          ? 'bg-indigo-600 hover:bg-indigo-700 text-white' 
                          : 'bg-gray-900 hover:bg-gray-800 text-white'
                      } font-medium`}
                    >
                      <CheckCircle className="w-4 h-4 mr-2" />
                      Wybierz tę opcję
                    </Button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        
        {/* Footer */}
        <div className="sticky bottom-0 bg-gray-50 border-t border-gray-200 px-6 py-4">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-600">
              Potrzebujesz pomocy w wyborze? <button className="text-indigo-600 hover:text-indigo-700 font-medium">Skontaktuj się z PM</button>
            </p>
            <Button
              onClick={onClose}
              variant="ghost"
              className="text-gray-600"
            >
              Zamknij
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
