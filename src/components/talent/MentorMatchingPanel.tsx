/**
 * MENTOR MATCHING PANEL
 * 
 * Pokazuje listę dostępnych mentorów z match score i slotami
 */

import { useState } from 'react';
import { MentorMatchResult } from '../../types/core';
import { X, Star, Award, Calendar, DollarSign, CheckCircle } from 'lucide-react';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { formatSessionDuration } from '../../services/mentorSessionService';

type MentorMatchingPanelProps = {
  mentors: MentorMatchResult[];
  onSelectMentor: (params: {
    mentorId: string;
    mentorName: string;
    duration: 30 | 60 | 120;
    preferredSlot: string;
    estimatedCost: number;
  }) => void;
  onClose: () => void;
  onEscalateToPM: () => void;
};

export function MentorMatchingPanel({
  mentors,
  onSelectMentor,
  onClose,
  onEscalateToPM
}: MentorMatchingPanelProps) {
  const [selectedMentorId, setSelectedMentorId] = useState<string | null>(null);
  const [selectedDuration, setSelectedDuration] = useState<30 | 60 | 120>(60);
  const [selectedSlot, setSelectedSlot] = useState<string>('');
  
  const selectedMentor = mentors.find(m => m.mentorId === selectedMentorId);
  
  const getEstimatedCost = (mentor: MentorMatchResult, duration: number): number => {
    if (duration === 30) return mentor.estimatedCost30min;
    if (duration === 60) return mentor.estimatedCost60min;
    return mentor.estimatedCost120min;
  };
  
  const handleConfirm = () => {
    if (!selectedMentor || !selectedSlot) {
      alert('Wybierz mentora i slot czasowy');
      return;
    }
    
    onSelectMentor({
      mentorId: selectedMentor.mentorId,
      mentorName: selectedMentor.mentorName,
      duration: selectedDuration,
      preferredSlot: selectedSlot,
      estimatedCost: getEstimatedCost(selectedMentor, selectedDuration)
    });
  };
  
  // No mentors available
  if (mentors.length === 0) {
    return (
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-bold text-gray-900">Brak dostępnych mentorów</h2>
            <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg">
              <X className="w-6 h-6 text-gray-600" />
            </button>
          </div>
          
          <p className="text-gray-700 mb-6">
            Niestety nie znaleźliśmy mentora dostępnego w tym obszarze. Możesz:
          </p>
          
          <div className="space-y-3 mb-6">
            <Button
              onClick={onEscalateToPM}
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-medium"
            >
              Eskaluj do PM - znajdzie rozwiązanie
            </Button>
            
            <Button
              onClick={onClose}
              variant="ghost"
              className="w-full"
            >
              Spróbuję sam (YouTube/dokumentacja)
            </Button>
          </div>
          
          <p className="text-sm text-gray-600 text-center">
            💡 PM może znaleźć mentora spoza systemu lub zorganizować szkolenie
          </p>
        </div>
      </div>
    );
  }
  
  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Dostępni mentorzy</h2>
            <p className="text-sm text-gray-600 mt-1">
              {mentors.length} {mentors.length === 1 ? 'mentor pasuje' : 'mentorów pasuje'} do Twojego zadania
            </p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
            <X className="w-6 h-6 text-gray-600" />
          </button>
        </div>
        
        {/* Mentors List */}
        <div className="px-6 py-6 space-y-4">
          {mentors.map((mentor, index) => {
            const isSelected = selectedMentorId === mentor.mentorId;
            const isRecommended = index === 0; // Pierwszy (najlepszy match)
            
            return (
              <div
                key={mentor.mentorId}
                className={`border-2 rounded-xl p-4 transition-all cursor-pointer ${
                  isSelected
                    ? 'border-indigo-500 bg-indigo-50'
                    : 'border-gray-200 hover:border-gray-300 bg-white'
                }`}
                onClick={() => setSelectedMentorId(mentor.mentorId)}
              >
                <div className="flex items-start gap-4">
                  {/* Avatar */}
                  <div className="flex-shrink-0">
                    {mentor.mentorAvatar ? (
                      <img
                        src={mentor.mentorAvatar}
                        alt={mentor.mentorName}
                        className="w-16 h-16 rounded-full object-cover"
                      />
                    ) : (
                      <div className="w-16 h-16 rounded-full bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center text-white text-xl font-bold">
                        {mentor.mentorName.charAt(0)}
                      </div>
                    )}
                  </div>
                  
                  {/* Info */}
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <h3 className="text-lg font-semibold text-gray-900">
                        {mentor.mentorName}
                      </h3>
                      {isRecommended && (
                        <Badge className="bg-yellow-500 text-white text-xs">
                          ⭐ Najlepszy match
                        </Badge>
                      )}
                      <div className="ml-auto">
                        <span className="text-2xl font-bold text-indigo-600">
                          {mentor.matchScore}/100
                        </span>
                      </div>
                    </div>
                    
                    {/* Match Reasons */}
                    <div className="space-y-1 mb-3">
                      {mentor.matchReasons.map((reason, i) => (
                        <p key={i} className="text-sm text-gray-700">
                          {reason}
                        </p>
                      ))}
                    </div>
                    
                    {/* Mentoring Stats */}
                    <div className="flex items-center gap-4 text-sm text-gray-600 mb-3">
                      {mentor.mentoringRating && (
                        <div className="flex items-center gap-1">
                          <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                          <span>{mentor.mentoringRating.toFixed(1)}/5</span>
                        </div>
                      )}
                      {mentor.mentoringSessionsCompleted && mentor.mentoringSessionsCompleted > 0 && (
                        <div className="flex items-center gap-1">
                          <Award className="w-4 h-4 text-purple-500" />
                          <span>{mentor.mentoringSessionsCompleted} sesji</span>
                        </div>
                      )}
                    </div>
                    
                    {/* Expanded view when selected */}
                    {isSelected && (
                      <div className="mt-4 p-4 bg-white rounded-lg border border-indigo-200">
                        {/* Duration Selection */}
                        <div className="mb-4">
                          <label className="text-sm font-medium text-gray-700 mb-2 block">
                            Długość sesji:
                          </label>
                          <div className="grid grid-cols-3 gap-2">
                            {([30, 60, 120] as const).map(duration => (
                              <button
                                key={duration}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSelectedDuration(duration);
                                }}
                                className={`p-3 rounded-lg border-2 text-center transition-colors ${
                                  selectedDuration === duration
                                    ? 'border-indigo-500 bg-indigo-50'
                                    : 'border-gray-200 hover:border-gray-300'
                                }`}
                              >
                                <div className="font-semibold text-gray-900">
                                  {formatSessionDuration(duration)}
                                </div>
                                <div className="text-xs text-gray-600 mt-1">
                                  {getEstimatedCost(mentor, duration)} zł
                                </div>
                                {duration === 60 && (
                                  <div className="text-xs text-indigo-600 mt-1">
                                    Polecane
                                  </div>
                                )}
                              </button>
                            ))}
                          </div>
                        </div>
                        
                        {/* Available Slots */}
                        <div className="mb-4">
                          <label className="text-sm font-medium text-gray-700 mb-2 block">
                            Dostępne terminy:
                          </label>
                          <div className="space-y-2 max-h-32 overflow-y-auto">
                            {mentor.availableSlots.slice(0, 5).map((slot, i) => {
                              const slotKey = `${slot.date}_${slot.startTime}`;
                              return (
                                <button
                                  key={i}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setSelectedSlot(slotKey);
                                  }}
                                  className={`w-full p-2 rounded-lg border-2 text-left transition-colors flex items-center gap-2 ${
                                    selectedSlot === slotKey
                                      ? 'border-indigo-500 bg-indigo-50'
                                      : 'border-gray-200 hover:border-gray-300'
                                  }`}
                                >
                                  <Calendar className="w-4 h-4 text-gray-600" />
                                  <span className="text-sm text-gray-900">
                                    {new Date(slot.date).toLocaleDateString('pl-PL', {
                                      weekday: 'short',
                                      day: 'numeric',
                                      month: 'long'
                                    })}
                                  </span>
                                  <span className="text-sm text-gray-600">
                                    {slot.startTime}-{slot.endTime}
                                  </span>
                                  {selectedSlot === slotKey && (
                                    <CheckCircle className="w-4 h-4 text-indigo-600 ml-auto" />
                                  )}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                        
                        {/* Cost Summary */}
                        <div className="bg-gray-50 rounded-lg p-3 mb-3">
                          <div className="flex items-center justify-between text-sm">
                            <span className="text-gray-600">Koszt wewnętrzny:</span>
                            <span className="font-semibold text-gray-900">
                              {getEstimatedCost(mentor, selectedDuration)} zł
                            </span>
                          </div>
                          <p className="text-xs text-gray-500 mt-1">
                            💡 PM zdecyduje czy HITRO sponsoruje lub obciąży klienta
                          </p>
                        </div>
                        
                        {/* Confirm Button */}
                        <Button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleConfirm();
                          }}
                          disabled={!selectedSlot}
                          className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-medium"
                        >
                          <CheckCircle className="w-4 h-4 mr-2" />
                          Zaproponuj sesję z {mentor.mentorName.split(' ')[0]}
                        </Button>
                      </div>
                    )}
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
              Wybierz mentora, długość sesji i termin, potem kliknij "Zaproponuj sesję"
            </p>
            <Button onClick={onClose} variant="ghost">
              Anuluj
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
