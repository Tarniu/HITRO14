import { useState } from 'react';
import { X, Calendar, Clock, DollarSign, Video, FileText, AlertTriangle, CheckCircle, Users } from 'lucide-react';
import { NoShowReschedule } from '../../types/nudges';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';

interface NoShowRescheduleModalProps {
  isOpen: boolean;
  onClose: () => void;
  reschedule: NoShowReschedule;
  userType: 'client' | 'talent';
  onReschedule: (slotIndex: number) => void;
  onConvertToAsync?: () => void;  // Only for client after 72h
}

export function NoShowRescheduleModal({
  isOpen,
  onClose,
  reschedule,
  userType,
  onReschedule,
  onConvertToAsync
}: NoShowRescheduleModalProps) {
  const [selectedSlot, setSelectedSlot] = useState<number | null>(null);
  const [confirmationStep, setConfirmationStep] = useState(false);

  if (!isOpen) return null;

  const isClient = userType === 'client';
  const isTalent = userType === 'talent';
  const isClientNoShow = reschedule.noShowParty === 'CLIENT';
  const isTalentNoShow = reschedule.noShowParty === 'TALENT';

  const handleReschedule = () => {
    if (selectedSlot === null) return;
    setConfirmationStep(true);
  };

  const confirmReschedule = () => {
    if (selectedSlot === null) return;
    onReschedule(selectedSlot);
    onClose();
  };

  const handleConvertToAsync = () => {
    if (onConvertToAsync) {
      onConvertToAsync();
      onClose();
    }
  };

  // CLIENT NO-SHOW: Client needs to reschedule (no additional charge)
  if (isClient && isClientNoShow) {
    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
        <Card className="max-w-2xl w-full max-h-[90vh] overflow-y-auto">
          {/* Header */}
          <div className="sticky top-0 bg-white border-b border-gray-200 p-6 flex items-center justify-between">
            <div>
              <h2 className="text-xl text-gray-900">Reschedule Your Consultation</h2>
              <p className="text-sm text-gray-600 mt-1">
                No additional charge — your original payment covers the new session
              </p>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <X className="w-5 h-5 text-gray-500" />
            </button>
          </div>

          <div className="p-6 space-y-6">
            {/* Original Consultation Info */}
            <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <h3 className="text-sm font-medium text-blue-900 mb-3">Original Consultation</h3>
              <div className="grid grid-cols-3 gap-4 text-sm">
                <div>
                  <p className="text-blue-700 mb-1">Date</p>
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-blue-600" />
                    <span className="text-blue-900">
                      {new Date(reschedule.originalDate).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </span>
                  </div>
                </div>
                <div>
                  <p className="text-blue-700 mb-1">Duration</p>
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-blue-600" />
                    <span className="text-blue-900">{reschedule.duration} min</span>
                  </div>
                </div>
                <div>
                  <p className="text-blue-700 mb-1">Paid</p>
                  <div className="flex items-center gap-2">
                    <DollarSign className="w-4 h-4 text-blue-600" />
                    <span className="text-blue-900">
                      {reschedule.price} {reschedule.currency}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Available Slots */}
            {!confirmationStep && (
              <>
                <div>
                  <h3 className="text-sm font-medium text-gray-900 mb-3">
                    Choose New Time Slot (no additional charge)
                  </h3>
                  <div className="space-y-2">
                    {reschedule.availableSlots.map((slot, index) => (
                      <button
                        key={index}
                        onClick={() => setSelectedSlot(index)}
                        className={`w-full p-4 border-2 rounded-lg transition-all text-left ${
                          selectedSlot === index
                            ? 'border-blue-500 bg-blue-50'
                            : 'border-gray-200 hover:border-blue-300 bg-white'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-4">
                            <Calendar className={`w-5 h-5 ${selectedSlot === index ? 'text-blue-600' : 'text-gray-400'}`} />
                            <div>
                              <p className="text-sm font-medium text-gray-900">
                                {new Date(slot.date + ' ' + slot.time).toLocaleDateString('en-US', {
                                  weekday: 'long',
                                  month: 'long',
                                  day: 'numeric'
                                })}
                              </p>
                              <p className="text-sm text-gray-600">{slot.time}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <Users className="w-4 h-4 text-gray-400" />
                            <span className="text-sm text-gray-700">{slot.specialistName}</span>
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Alternative: Convert to Async (after 72h) */}
                {reschedule.asynchronousAuditAvailable && reschedule.asynchronousAuditDetails && (
                  <div className="p-4 bg-purple-50 border border-purple-200 rounded-lg">
                    <h3 className="text-sm font-medium text-purple-900 mb-2 flex items-center gap-2">
                      <Video className="w-4 h-4" />
                      Alternative Option: Asynchronous Audit
                    </h3>
                    <p className="text-sm text-purple-800 mb-3">
                      Can't find a time? We can convert your consultation to a detailed video audit + written notes.
                    </p>
                    <div className="grid grid-cols-2 gap-3 text-sm mb-3">
                      <div className="flex items-center gap-2">
                        <FileText className="w-4 h-4 text-purple-600" />
                        <span className="text-purple-900">
                          {reschedule.asynchronousAuditDetails.format === 'VIDEO_NOTES' ? 'Video + Notes' : 'Written Report'}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock className="w-4 h-4 text-purple-600" />
                        <span className="text-purple-900">
                          Delivered in {reschedule.asynchronousAuditDetails.deliveryTime}
                        </span>
                      </div>
                    </div>
                    <Button
                      onClick={handleConvertToAsync}
                      variant="outline"
                      className="w-full border-purple-300 hover:bg-purple-100 text-purple-700"
                    >
                      Convert to Async Audit (same price)
                    </Button>
                  </div>
                )}

                <div className="flex gap-3">
                  <Button
                    onClick={onClose}
                    variant="outline"
                    className="flex-1"
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={handleReschedule}
                    disabled={selectedSlot === null}
                    className="flex-1 bg-blue-600 hover:bg-blue-700 text-white"
                  >
                    Confirm New Time →
                  </Button>
                </div>
              </>
            )}

            {/* Confirmation Step */}
            {confirmationStep && selectedSlot !== null && (
              <div className="space-y-4">
                <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                  <div className="flex items-start gap-3">
                    <CheckCircle className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                    <div>
                      <h3 className="text-sm font-medium text-green-900 mb-2">
                        Confirm Your New Consultation
                      </h3>
                      <div className="space-y-2 text-sm text-green-800">
                        <p>
                          <strong>Date:</strong> {new Date(reschedule.availableSlots[selectedSlot].date + ' ' + reschedule.availableSlots[selectedSlot].time).toLocaleDateString('en-US', {
                            weekday: 'long',
                            month: 'long',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </p>
                        <p>
                          <strong>Specialist:</strong> {reschedule.availableSlots[selectedSlot].specialistName}
                        </p>
                        <p>
                          <strong>Duration:</strong> {reschedule.duration} minutes
                        </p>
                        <p className="text-green-700 mt-3">
                          ✓ No additional charge (original payment: {reschedule.price} {reschedule.currency})
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex gap-3">
                  <Button
                    onClick={() => setConfirmationStep(false)}
                    variant="outline"
                    className="flex-1"
                  >
                    ← Back
                  </Button>
                  <Button
                    onClick={confirmReschedule}
                    className="flex-1 bg-green-600 hover:bg-green-700 text-white"
                  >
                    Confirm Booking ✓
                  </Button>
                </div>
              </div>
            )}
          </div>
        </Card>
      </div>
    );
  }

  // TALENT NO-SHOW: Talent needs to confirm availability or mark unavailable
  if (isTalent && isTalentNoShow) {
    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
        <Card className="max-w-2xl w-full max-h-[90vh] overflow-y-auto">
          {/* Header */}
          <div className="sticky top-0 bg-white border-b border-gray-200 p-6 flex items-center justify-between">
            <div>
              <h2 className="text-xl text-gray-900">Missed Consultation</h2>
              <p className="text-sm text-gray-600 mt-1">
                Please confirm new availability or mark yourself as unavailable
              </p>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <X className="w-5 h-5 text-gray-500" />
            </button>
          </div>

          <div className="p-6 space-y-6">
            {/* Warning */}
            <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" />
                <div>
                  <h3 className="text-sm font-medium text-red-900 mb-2">
                    No-show Recorded
                  </h3>
                  <p className="text-sm text-red-800">
                    You were scheduled for a consultation on {new Date(reschedule.originalDate).toLocaleDateString('en-US', {
                      month: 'long',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })} but didn't join the session.
                  </p>
                  <p className="text-sm text-red-700 mt-2">
                    Multiple no-shows may affect your future assignment eligibility.
                  </p>
                </div>
              </div>
            </div>

            {/* Available Slots */}
            {!confirmationStep && (
              <>
                <div>
                  <h3 className="text-sm font-medium text-gray-900 mb-3">
                    Choose New Time Slot
                  </h3>
                  <div className="space-y-2">
                    {reschedule.availableSlots.map((slot, index) => (
                      <button
                        key={index}
                        onClick={() => setSelectedSlot(index)}
                        className={`w-full p-4 border-2 rounded-lg transition-all text-left ${
                          selectedSlot === index
                            ? 'border-blue-500 bg-blue-50'
                            : 'border-gray-200 hover:border-blue-300 bg-white'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-4">
                            <Calendar className={`w-5 h-5 ${selectedSlot === index ? 'text-blue-600' : 'text-gray-400'}`} />
                            <div>
                              <p className="text-sm font-medium text-gray-900">
                                {new Date(slot.date + ' ' + slot.time).toLocaleDateString('en-US', {
                                  weekday: 'long',
                                  month: 'long',
                                  day: 'numeric'
                                })}
                              </p>
                              <p className="text-sm text-gray-600">{slot.time}</p>
                            </div>
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex gap-3">
                  <Button
                    onClick={onClose}
                    variant="outline"
                    className="flex-1"
                  >
                    I'm Unavailable
                  </Button>
                  <Button
                    onClick={handleReschedule}
                    disabled={selectedSlot === null}
                    className="flex-1 bg-blue-600 hover:bg-blue-700 text-white"
                  >
                    Confirm Availability →
                  </Button>
                </div>
              </>
            )}

            {/* Confirmation Step */}
            {confirmationStep && selectedSlot !== null && (
              <div className="space-y-4">
                <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                  <div className="flex items-start gap-3">
                    <CheckCircle className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                    <div>
                      <h3 className="text-sm font-medium text-green-900 mb-2">
                        Confirm Your Availability
                      </h3>
                      <div className="space-y-2 text-sm text-green-800">
                        <p>
                          <strong>Date:</strong> {new Date(reschedule.availableSlots[selectedSlot].date + ' ' + reschedule.availableSlots[selectedSlot].time).toLocaleDateString('en-US', {
                            weekday: 'long',
                            month: 'long',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </p>
                        <p>
                          <strong>Duration:</strong> {reschedule.duration} minutes
                        </p>
                        <p className="text-green-700 mt-3">
                          ✓ Client will be notified of the new time
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex gap-3">
                  <Button
                    onClick={() => setConfirmationStep(false)}
                    variant="outline"
                    className="flex-1"
                  >
                    ← Back
                  </Button>
                  <Button
                    onClick={confirmReschedule}
                    className="flex-1 bg-green-600 hover:bg-green-700 text-white"
                  >
                    Confirm Availability ✓
                  </Button>
                </div>
              </div>
            )}
          </div>
        </Card>
      </div>
    );
  }

  return null;
}
