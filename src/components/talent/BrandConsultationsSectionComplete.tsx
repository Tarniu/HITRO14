import { useState } from 'react';
import { Calendar, Clock, User, Phone, Mail, Video, CheckCircle, AlertCircle, MessageSquare, AlertTriangle } from 'lucide-react';
import { ConsultationStatus } from '../../types/userProfile';
import { AcceptConsultationModal } from './AcceptConsultationModal';
import { EmergencyRequestModal } from './EmergencyRequestModal';
import { RescheduleRequestModal } from './RescheduleRequestModal';

type BrandConsultationsSectionProps = {
  talentId: string;
  consultations: Array<ConsultationStatus & { brandId: string; brandName: string }>;
  onConfirmConsultation: (consultation: ConsultationStatus) => void;
  onAddMeetingLink: (consultation: ConsultationStatus, link: string) => void;
  onAddNotes: (consultation: ConsultationStatus, notes: string) => void;
};

export function BrandConsultationsSection({
  talentId,
  consultations,
  onConfirmConsultation,
  onAddMeetingLink,
  onAddNotes
}: BrandConsultationsSectionProps) {
  const [selectedConsultation, setSelectedConsultation] = useState<(ConsultationStatus & { brandId: string; brandName: string }) | null>(null);
  const [showAcceptModal, setShowAcceptModal] = useState(false);
  const [consultationToAccept, setConsultationToAccept] = useState<(ConsultationStatus & { brandId: string; brandName: string }) | null>(null);
  const [showEmergencyModal, setShowEmergencyModal] = useState(false);
  const [showRescheduleModal, setShowRescheduleModal] = useState(false);
  const [actionConsultation, setActionConsultation] = useState<(ConsultationStatus & { brandId: string; brandName: string }) | null>(null);
  const [meetingLink, setMeetingLink] = useState('');
  const [notes, setNotes] = useState('');
  const [editingMeetingLink, setEditingMeetingLink] = useState<string | null>(null);

  const handleEmergencyRequest = (reason: string) => {
    console.log('Emergency request:', { consultation: actionConsultation, reason });
    // TODO: Call API to submit emergency request
    setShowEmergencyModal(false);
    setActionConsultation(null);
    alert('Emergency request submitted. PM will contact you within 5 minutes.');
  };

  const handleRescheduleRequest = (reason: string, proposedSlots: string[]) => {
    console.log('Reschedule request:', { consultation: actionConsultation, reason, proposedSlots });
    // TODO: Call API to submit reschedule request
    setShowRescheduleModal(false);
    setActionConsultation(null);
    alert('Reschedule request submitted. PM will review and contact you within 24 hours.');
  };

  if (consultations.length === 0) {
    return null;
  }

  const upcomingConsultations = consultations.filter(c => !c.isCompleted && !c.wasNoShow);
  const pastConsultations = consultations.filter(c => c.isCompleted || c.wasNoShow);

  return (
    <div className="mb-8">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-lg text-gray-900">Brand Consultations</h3>
          <p className="text-sm text-gray-600 mt-1">
            Scheduled brand strategy consultations with clients
          </p>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 bg-purple-100 text-purple-900 rounded-lg">
          <Calendar className="w-4 h-4" />
          <span className="font-medium">{upcomingConsultations.length} upcoming</span>
        </div>
      </div>

      {/* Upcoming Consultations */}
      {upcomingConsultations.length > 0 && (
        <div className="space-y-4 mb-6">
          <h4 className="text-sm font-medium text-gray-700 uppercase tracking-wide">Upcoming</h4>
          {upcomingConsultations.map((consultation) => (
            <div
              key={`${consultation.brandId}-${consultation.scheduledDate}`}
              className="bg-white rounded-xl border-2 border-purple-200 p-6 hover:shadow-lg transition-shadow"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
                      <User className="w-5 h-5 text-purple-600" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-900">{consultation.brandName}</h4>
                      <p className="text-sm text-gray-600">
                        {consultation.type === 'short' ? 'Consultation (up to 1:30h)' : 'Full-day Workshop (9h)'}
                      </p>
                    </div>
                  </div>
                </div>
                
                {consultation.confirmedByTalent ? (
                  <div className="flex items-center gap-2 px-3 py-1.5 bg-green-100 text-green-800 rounded-lg text-sm font-medium">
                    <CheckCircle className="w-4 h-4" />
                    Confirmed
                  </div>
                ) : (
                  <div className="flex items-center gap-2 px-3 py-1.5 bg-orange-100 text-orange-800 rounded-lg text-sm font-medium">
                    <AlertCircle className="w-4 h-4" />
                    Awaiting confirmation
                  </div>
                )}
              </div>

              {/* Date & Time */}
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div className="bg-gray-50 rounded-lg p-3">
                  <div className="flex items-center gap-2 mb-1">
                    <Calendar className="w-4 h-4 text-gray-600" />
                    <span className="text-xs text-gray-600">Date</span>
                  </div>
                  <p className="text-sm font-medium text-gray-900">{consultation.scheduledDate}</p>
                </div>
                <div className="bg-gray-50 rounded-lg p-3">
                  <div className="flex items-center gap-2 mb-1">
                    <Clock className="w-4 h-4 text-gray-600" />
                    <span className="text-xs text-gray-600">Time</span>
                  </div>
                  <p className="text-sm font-medium text-gray-900">{consultation.scheduledTime}</p>
                </div>
              </div>

              {/* Client Info */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
                <h5 className="text-sm font-medium text-gray-900 mb-3">Client Information</h5>
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm">
                    <User className="w-4 h-4 text-blue-600" />
                    <span className="font-medium text-gray-900">{consultation.clientName}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Mail className="w-4 h-4 text-blue-600" />
                    <a href={`mailto:${consultation.clientEmail}`} className="text-blue-600 hover:underline">
                      {consultation.clientEmail}
                    </a>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Phone className="w-4 h-4 text-blue-600" />
                    <a href={`tel:${consultation.clientPhone}`} className="text-blue-600 hover:underline">
                      {consultation.clientPhone}
                    </a>
                  </div>
                </div>
              </div>

              {/* Meeting Link */}
              {consultation.meetingLink && editingMeetingLink !== `${consultation.brandId}-${consultation.scheduledDate}` ? (
                <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-4">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <Video className="w-4 h-4 text-green-600" />
                      <span className="text-sm font-medium text-gray-900">Meeting link ready</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => {
                          setEditingMeetingLink(`${consultation.brandId}-${consultation.scheduledDate}`);
                          setMeetingLink(consultation.meetingLink || '');
                        }}
                        className="px-3 py-1.5 bg-gray-600 text-white rounded-lg text-sm hover:bg-gray-700 transition-colors"
                      >
                        Edit
                      </button>
                      <a
                        href={consultation.meetingLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3 py-1.5 bg-green-600 text-white rounded-lg text-sm hover:bg-green-700 transition-colors"
                      >
                        Open meeting
                      </a>
                    </div>
                  </div>
                  <p className="text-xs text-gray-600">{consultation.meetingLink}</p>
                </div>
              ) : (
                <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 mb-4">
                  <label className="block text-sm font-medium text-gray-900 mb-2">
                    {consultation.meetingLink ? 'Edit Meeting Link' : 'Add Meeting Link (Google Meet, Zoom, Teams)'}
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="url"
                      value={meetingLink}
                      onChange={(e) => setMeetingLink(e.target.value)}
                      placeholder="https://meet.google.com/..."
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    />
                    <button
                      onClick={() => {
                        if (meetingLink) {
                          onAddMeetingLink(consultation, meetingLink);
                          setMeetingLink('');
                          setEditingMeetingLink(null);
                        }
                      }}
                      className="px-4 py-2 bg-purple-600 text-white rounded-lg text-sm hover:bg-purple-700 transition-colors"
                    >
                      {consultation.meetingLink ? 'Update' : 'Add'}
                    </button>
                    {editingMeetingLink === `${consultation.brandId}-${consultation.scheduledDate}` && (
                      <button
                        onClick={() => {
                          setEditingMeetingLink(null);
                          setMeetingLink('');
                        }}
                        className="px-4 py-2 bg-gray-300 text-gray-700 rounded-lg text-sm hover:bg-gray-400 transition-colors"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </div>
              )}

              {/* Notes */}
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 mb-4">
                <label className="block text-sm font-medium text-gray-900 mb-2">
                  <MessageSquare className="w-4 h-4 inline mr-1" />
                  Preparation Notes
                </label>
                <textarea
                  value={consultation.talentNotes || notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Add notes about preparation, key topics to discuss..."
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                />
                {notes && notes !== consultation.talentNotes && (
                  <button
                    onClick={() => {
                      onAddNotes(consultation, notes);
                      setNotes('');
                    }}
                    className="mt-2 px-3 py-1.5 bg-gray-600 text-white rounded-lg text-sm hover:bg-gray-700 transition-colors"
                  >
                    Save Notes
                  </button>
                )}
              </div>

              {/* Actions */}
              {!consultation.confirmedByTalent ? (
                <button
                  onClick={() => {
                    setConsultationToAccept(consultation);
                    setShowAcceptModal(true);
                  }}
                  className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors font-medium"
                >
                  <CheckCircle className="w-5 h-5" />
                  Confirm Attendance
                </button>
              ) : (
                <div className="space-y-3">
                  {/* Info о emergency */}
                  <div className="bg-orange-50 border border-orange-200 rounded-lg p-3">
                    <p className="text-xs text-gray-700">
                      W razie nagłej sytuacji użyj przycisków poniżej
                    </p>
                  </div>
                  
                  {/* Emergency and Reschedule buttons */}
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      onClick={() => {
                        setActionConsultation(consultation);
                        setShowRescheduleModal(true);
                      }}
                      className="flex items-center justify-center gap-2 px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors text-sm"
                    >
                      <Calendar className="w-4 h-4" />
                      Request Reschedule
                    </button>
                    <button
                      onClick={() => {
                        setActionConsultation(consultation);
                        setShowEmergencyModal(true);
                      }}
                      className="flex items-center justify-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-sm"
                    >
                      <AlertTriangle className="w-4 h-4" />
                      Emergency
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Past Consultations */}
      {pastConsultations.length > 0 && (
        <div className="space-y-4">
          <h4 className="text-sm font-medium text-gray-700 uppercase tracking-wide">Past Consultations</h4>
          {pastConsultations.map((consultation) => (
            <div
              key={`${consultation.brandId}-${consultation.scheduledDate}`}
              className="bg-gray-50 rounded-xl border border-gray-200 p-4 opacity-60"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-medium text-gray-900">{consultation.brandName}</h4>
                  <p className="text-sm text-gray-600">{consultation.scheduledDate} • {consultation.scheduledTime}</p>
                </div>
                <div className="text-xs text-gray-600">
                  {consultation.isCompleted ? '✓ Completed' : '✗ No-show'}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Accept Consultation Modal */}
      {showAcceptModal && consultationToAccept && (
        <AcceptConsultationModal
          consultation={consultationToAccept}
          onConfirm={() => {
            onConfirmConsultation(consultationToAccept);
            setShowAcceptModal(false);
            setConsultationToAccept(null);
          }}
          onCancel={() => {
            setShowAcceptModal(false);
            setConsultationToAccept(null);
          }}
        />
      )}

      {/* Emergency Request Modal */}
      {showEmergencyModal && actionConsultation && (
        <EmergencyRequestModal
          consultation={actionConsultation}
          onSubmit={handleEmergencyRequest}
          onCancel={() => {
            setShowEmergencyModal(false);
            setActionConsultation(null);
          }}
        />
      )}

      {/* Reschedule Request Modal */}
      {showRescheduleModal && actionConsultation && (
        <RescheduleRequestModal
          consultation={actionConsultation}
          onSubmit={handleRescheduleRequest}
          onCancel={() => {
            setShowRescheduleModal(false);
            setActionConsultation(null);
          }}
        />
      )}
    </div>
  );
}
