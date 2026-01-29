import { useState } from 'react';
import { X, Users, Clock, DollarSign, Star, Calendar, CheckCircle } from 'lucide-react';
import { MentorRecommendation } from '../../types/talent-commitment';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';

interface MentorMatchModalProps {
  isOpen: boolean;
  onClose: () => void;
  recommendation: MentorRecommendation;
  taskName: string;
  onScheduleMentor: (mentorId: string, duration: 30 | 60 | 90, topics: string[]) => void;
}

export function MentorMatchModal({
  isOpen,
  onClose,
  recommendation,
  taskName,
  onScheduleMentor
}: MentorMatchModalProps) {
  const [selectedMentor, setSelectedMentor] = useState<string | null>(null);
  const [selectedDuration, setSelectedDuration] = useState<30 | 60 | 90>(recommendation.suggestedDuration);
  const [selectedTopics, setSelectedTopics] = useState<string[]>(recommendation.suggestedTopics);

  if (!isOpen) return null;

  const selectedMentorData = recommendation.mentors.find(m => m.mentorId === selectedMentor);

  const handleSchedule = () => {
    if (selectedMentor) {
      onScheduleMentor(selectedMentor, selectedDuration, selectedTopics);
      onClose();
    }
  };

  const getCostForDuration = (mentor: typeof recommendation.mentors[0], duration: 30 | 60 | 90) => {
    switch (duration) {
      case 30: return mentor.estimatedCost30;
      case 60: return mentor.estimatedCost60;
      case 90: return mentor.estimatedCost90;
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-gray-200 p-6 flex items-center justify-between">
          <div>
            <h2 className="text-xl text-gray-900">Add Mentor Support</h2>
            <p className="text-sm text-gray-600 mt-1">{taskName}</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Info */}
          <div className="p-4 bg-purple-50 border border-purple-200 rounded-lg">
            <div className="flex items-start gap-3">
              <Users className="w-5 h-5 text-purple-600 mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-sm font-medium text-purple-900 mb-1">
                  Professional Mentoring Session
                </p>
                <p className="text-xs text-purple-800">
                  1-on-1 guidance with expert. Session includes notes, checklist, and templates that go into the Knowledge Base.
                </p>
              </div>
            </div>
          </div>

          {/* Suggested Topics */}
          {recommendation.suggestedTopics.length > 0 && (
            <div>
              <h3 className="text-sm font-medium text-gray-900 mb-3">Suggested Topics</h3>
              <div className="flex flex-wrap gap-2">
                {recommendation.suggestedTopics.map((topic, index) => (
                  <label key={index} className="cursor-pointer">
                    <input
                      type="checkbox"
                      checked={selectedTopics.includes(topic)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSelectedTopics([...selectedTopics, topic]);
                        } else {
                          setSelectedTopics(selectedTopics.filter(t => t !== topic));
                        }
                      }}
                      className="sr-only"
                    />
                    <Badge className={`${
                      selectedTopics.includes(topic)
                        ? 'bg-purple-600 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    } transition-colors`}>
                      {selectedTopics.includes(topic) && <CheckCircle className="w-3 h-3 mr-1" />}
                      {topic}
                    </Badge>
                  </label>
                ))}
              </div>
            </div>
          )}

          {/* Duration Selection */}
          <div>
            <h3 className="text-sm font-medium text-gray-900 mb-3">Session Duration</h3>
            <div className="grid grid-cols-3 gap-3">
              {[30, 60, 90].map((duration) => (
                <button
                  key={duration}
                  onClick={() => setSelectedDuration(duration as 30 | 60 | 90)}
                  className={`p-4 border-2 rounded-lg transition-all ${
                    selectedDuration === duration
                      ? 'border-purple-500 bg-purple-50'
                      : 'border-gray-200 hover:border-purple-300 bg-white'
                  }`}
                >
                  <div className="flex items-center justify-center gap-2 mb-2">
                    <Clock className={`w-5 h-5 ${
                      selectedDuration === duration ? 'text-purple-600' : 'text-gray-400'
                    }`} />
                  </div>
                  <p className="text-lg font-medium text-gray-900 text-center">
                    {duration} min
                  </p>
                  {duration === recommendation.suggestedDuration && (
                    <Badge className="mt-2 bg-purple-100 text-purple-800 text-xs w-full justify-center">
                      Recommended
                    </Badge>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Mentor Selection */}
          <div>
            <h3 className="text-sm font-medium text-gray-900 mb-3">
              Select Mentor ({recommendation.mentors.length} available)
            </h3>
            <div className="space-y-3">
              {recommendation.mentors.map((mentor, index) => (
                <button
                  key={mentor.mentorId}
                  onClick={() => setSelectedMentor(mentor.mentorId)}
                  className={`w-full p-4 border-2 rounded-lg transition-all text-left ${
                    selectedMentor === mentor.mentorId
                      ? 'border-purple-500 bg-purple-50'
                      : 'border-gray-200 hover:border-purple-300 bg-white'
                  }`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h4 className="text-sm font-medium text-gray-900">
                          {mentor.mentorName}
                        </h4>
                        {index === 0 && (
                          <Badge className="bg-purple-600 text-white text-xs">
                            <Star className="w-3 h-3 mr-1" />
                            Top rated
                          </Badge>
                        )}
                      </div>

                      {/* Expertise */}
                      <div className="flex flex-wrap gap-1 mb-3">
                        {mentor.expertise.map((exp, idx) => (
                          <Badge key={idx} className="bg-gray-100 text-gray-700 text-xs">
                            {exp}
                          </Badge>
                        ))}
                      </div>

                      {/* Stats */}
                      <div className="grid grid-cols-3 gap-3 text-xs">
                        <div>
                          <p className="text-gray-600 mb-1">Sessions</p>
                          <p className="text-gray-900 font-medium">{mentor.pastSessionsCount}</p>
                        </div>
                        <div>
                          <p className="text-gray-600 mb-1">Rating</p>
                          <div className="flex items-center gap-1">
                            <Star className="w-3 h-3 text-yellow-500" />
                            <span className="text-gray-900 font-medium">
                              {mentor.avgRating.toFixed(1)}
                            </span>
                          </div>
                        </div>
                        <div>
                          <p className="text-gray-600 mb-1">Availability</p>
                          <p className="text-gray-900 font-medium">{mentor.availability}</p>
                        </div>
                      </div>
                    </div>

                    {/* Cost */}
                    <div className="text-right flex-shrink-0">
                      <div className="flex items-center gap-1 mb-1">
                        <DollarSign className="w-4 h-4 text-gray-600" />
                        <span className="text-lg font-medium text-gray-900">
                          ${getCostForDuration(mentor, selectedDuration)}
                        </span>
                      </div>
                      <p className="text-xs text-gray-600">
                        ${mentor.rate}/hour
                      </p>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Summary & Schedule */}
          {selectedMentor && selectedMentorData && (
            <div className="p-4 bg-gradient-to-r from-purple-50 to-blue-50 border border-purple-200 rounded-lg">
              <h4 className="text-sm font-medium text-gray-900 mb-3 flex items-center gap-2">
                <Calendar className="w-4 h-4" />
                Session Summary
              </h4>
              <div className="space-y-2 text-sm mb-4">
                <div className="flex items-center justify-between">
                  <span className="text-gray-700">Mentor:</span>
                  <span className="text-gray-900 font-medium">{selectedMentorData.mentorName}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-700">Duration:</span>
                  <span className="text-gray-900 font-medium">{selectedDuration} minutes</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-700">Topics:</span>
                  <span className="text-gray-900 font-medium">{selectedTopics.length} selected</span>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-purple-200">
                  <span className="text-gray-900 font-medium">Total Cost:</span>
                  <span className="text-lg font-medium text-purple-900">
                    ${getCostForDuration(selectedMentorData, selectedDuration)}
                  </span>
                </div>
              </div>

              <div className="p-3 bg-white rounded-lg border border-purple-200 mb-4">
                <p className="text-xs text-purple-900 font-medium mb-1">What's included:</p>
                <ul className="text-xs text-purple-800 space-y-1">
                  <li>✓ 1-on-1 live session with expert</li>
                  <li>✓ Session notes and action checklist</li>
                  <li>✓ Templates/presets (if applicable)</li>
                  <li>✓ Knowledge Base article for future reference</li>
                </ul>
              </div>

              <Button
                onClick={handleSchedule}
                className="w-full bg-purple-600 hover:bg-purple-700 text-white"
              >
                <Calendar className="w-4 h-4 mr-2" />
                Schedule Session
              </Button>
            </div>
          )}

          {/* Actions */}
          {!selectedMentor && (
            <div className="flex justify-end">
              <Button onClick={onClose} variant="outline">
                Cancel
              </Button>
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}
