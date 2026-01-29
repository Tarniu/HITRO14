import React from 'react';
import { Calendar, Clock, Lock, CheckCircle, X } from 'lucide-react';
import { PaidRescheduleData } from '../../types/growth-engine';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';

interface PaidRescheduleModalProps {
  data: PaidRescheduleData;
  onReschedule: (newSlot: { date: string; time: string; timezone: string }) => void;
  onCancel: () => void;
}

export function PaidRescheduleModal({
  data,
  onReschedule,
  onCancel
}: PaidRescheduleModalProps) {
  const [selectedSlot, setSelectedSlot] = React.useState<{ date: string; time: string; timezone: string } | null>(null);
  const [reason, setReason] = React.useState('');

  const handleConfirm = () => {
    if (selectedSlot) {
      onReschedule(selectedSlot);
    }
  };

  // Group slots by date
  const slotsByDate = data.availableSlots.reduce((acc, slot) => {
    if (!acc[slot.date]) {
      acc[slot.date] = [];
    }
    acc[slot.date].push(slot);
    return acc;
  }, {} as Record<string, typeof data.availableSlots>);

  const sortedDates = Object.keys(slotsByDate).sort();

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="max-w-3xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          {/* Header */}
          <div className="flex items-start justify-between mb-6">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                <Calendar className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-1">
                  Reschedule Consultation
                </h3>
                <p className="text-sm text-gray-600">
                  Choose a new time that works better for you
                </p>
              </div>
            </div>
            
            <button
              onClick={onCancel}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <X className="w-5 h-5 text-gray-500" />
            </button>
          </div>

          {/* Paid notice */}
          <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0">
                <CheckCircle className="w-5 h-5 text-green-600" />
              </div>
              <div className="flex-1">
                <h4 className="text-sm font-medium text-green-900 mb-1">
                  ✓ Already Paid
                </h4>
                <p className="text-sm text-green-800">
                  {data.message}
                </p>
                <div className="flex items-center gap-2 mt-2">
                  <Badge className="bg-green-600 text-white text-xs">
                    <Lock className="w-3 h-3 mr-1" />
                    {data.lockedTier.durationLabel} Locked
                  </Badge>
                  <span className="text-xs text-green-700">
                    Paid: {new Date(data.paidAt).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric'
                    })}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Current schedule */}
          <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <h4 className="text-sm font-medium text-blue-900 mb-2">
              Current Schedule
            </h4>
            <div className="flex items-center gap-2 text-sm text-blue-800">
              <Calendar className="w-4 h-4" />
              <span>
                {new Date(data.currentSchedule.date).toLocaleDateString('en-US', {
                  weekday: 'long',
                  month: 'long',
                  day: 'numeric',
                  year: 'numeric'
                })}
              </span>
              <Clock className="w-4 h-4 ml-2" />
              <span>{data.currentSchedule.time}</span>
            </div>
          </div>

          {/* Reschedule reason */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-900 mb-2">
              Reason for rescheduling (optional)
            </label>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Let us know why you need to reschedule..."
              rows={3}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm resize-none"
            />
            {data.rescheduleCount > 0 && (
              <p className="text-xs text-gray-600 mt-1">
                This consultation has been rescheduled {data.rescheduleCount} time{data.rescheduleCount > 1 ? 's' : ''} previously
              </p>
            )}
          </div>

          {/* Available slots */}
          <div className="mb-6">
            <h4 className="text-sm font-medium text-gray-900 mb-3">
              Choose New Time
            </h4>
            
            <div className="space-y-4">
              {sortedDates.map((date) => (
                <div key={date}>
                  <p className="text-sm font-medium text-gray-700 mb-2">
                    {new Date(date).toLocaleDateString('en-US', {
                      weekday: 'long',
                      month: 'long',
                      day: 'numeric'
                    })}
                  </p>
                  
                  <div className="grid grid-cols-4 gap-2">
                    {slotsByDate[date].map((slot, index) => {
                      const isSelected = selectedSlot?.date === slot.date && selectedSlot?.time === slot.time;
                      
                      return (
                        <button
                          key={index}
                          onClick={() => setSelectedSlot({
                            date: slot.date,
                            time: slot.time,
                            timezone: slot.timezone
                          })}
                          disabled={!slot.available}
                          className={`p-3 rounded-lg border-2 text-sm transition-all ${
                            isSelected
                              ? 'border-blue-500 bg-blue-50'
                              : slot.available
                              ? 'border-gray-200 hover:border-blue-300 hover:bg-blue-50'
                              : 'border-gray-100 bg-gray-50 opacity-50 cursor-not-allowed'
                          }`}
                        >
                          <div className="flex items-center justify-center gap-1">
                            <Clock className="w-3 h-3" />
                            <span className={isSelected ? 'font-medium text-blue-900' : 'text-gray-700'}>
                              {slot.time}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            {data.availableSlots.length === 0 && (
              <div className="text-center py-8">
                <Calendar className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                <p className="text-sm text-gray-600">
                  No available slots at the moment
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  Please contact your project manager for urgent scheduling
                </p>
              </div>
            )}
          </div>

          {/* Selected slot summary */}
          {selectedSlot && (
            <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <h4 className="text-sm font-medium text-blue-900 mb-2">
                New Schedule
              </h4>
              <div className="flex items-center gap-2 text-sm text-blue-800">
                <Calendar className="w-4 h-4" />
                <span>
                  {new Date(selectedSlot.date).toLocaleDateString('en-US', {
                    weekday: 'long',
                    month: 'long',
                    day: 'numeric',
                    year: 'numeric'
                  })}
                </span>
                <Clock className="w-4 h-4 ml-2" />
                <span>{selectedSlot.time}</span>
              </div>
              <p className="text-xs text-blue-700 mt-2">
                Duration: {data.lockedTier.durationLabel} (already paid)
              </p>
            </div>
          )}

          {/* Info */}
          <div className="mb-6 p-4 bg-gray-50 border border-gray-200 rounded-lg">
            <p className="text-xs text-gray-700">
              <strong>Note:</strong> No additional payment required. Your {data.lockedTier.durationLabel} consultation is already paid ({data.paidAmount} PLN). Simply choose a new time that works for you.
            </p>
          </div>

          {/* Actions */}
          <div className="flex gap-3">
            <Button
              onClick={onCancel}
              variant="outline"
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              onClick={handleConfirm}
              disabled={!selectedSlot}
              className="flex-1 bg-blue-600 hover:bg-blue-700 text-white"
            >
              <Calendar className="w-4 h-4 mr-2" />
              Confirm New Time
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}
