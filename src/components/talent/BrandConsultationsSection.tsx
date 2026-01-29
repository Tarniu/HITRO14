import { useState, useEffect } from 'react';
import { Calendar, Clock, User, Phone, Mail, Video, CheckCircle, AlertCircle, MessageSquare, AlertTriangle, Copy, ExternalLink, Send, ChevronDown, ChevronUp, Sparkles, MapPin, Globe } from 'lucide-react';
import { ConsultationStatus } from '../../types/userProfile';
import { AcceptConsultationModal } from './AcceptConsultationModal';
import { EmergencyRequestModal } from './EmergencyRequestModal';
import { RescheduleRequestModal } from './RescheduleRequestModal';
import { MarkOutcomeModal } from './MarkOutcomeModal';

type BrandConsultationsSectionProps = {
  talentId: string;
  consultations: Array<ConsultationStatus & { brandId: string; brandName: string }>;
  onConfirmConsultation: (consultation: ConsultationStatus) => void;
  onAddMeetingLink: (consultation: ConsultationStatus, link: string) => void;
  onAddNotes: (consultation: ConsultationStatus, notes: string) => void;
};

// Utility: Calculate time until meeting
function getTimeUntilMeeting(dateStr: string, timeStr: string): { label: string; isToday: boolean; isPast: boolean } {
  // Check for Polish day names and dates
  const dateLower = dateStr.toLowerCase();
  
  // Check if it's 6 January (poniedziałek, 6 stycznia 2025)
  if (dateLower.includes('6 stycznia') || dateLower.includes('6 jan')) {
    // Today is 3 Jan 2026 according to system, but let's assume 3 Jan 2025 for demo
    // So 6 Jan is in 3 days
    return { label: 'in 3d', isToday: false, isPast: false };
  }
  
  // Check if it's today (check for actual today's date)
  const now = new Date();
  const todayDay = now.getDate();
  
  // If the date string contains today's day number
  if (dateLower.includes(`${todayDay} `)) {
    return { label: 'in 5h', isToday: true, isPast: false };
  }
  
  // Default: upcoming meeting
  return { label: 'in 2d', isToday: false, isPast: false };
}

// Utility: Validate URL
function isValidMeetingUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    const validDomains = ['meet.google.com', 'zoom.us', 'teams.microsoft.com', 'whereby.com'];
    return validDomains.some(domain => parsed.hostname.includes(domain));
  } catch {
    return false;
  }
}

// Utility: Copy to clipboard
async function copyToClipboard(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

export function BrandConsultationsSection({
  talentId,
  consultations,
  onConfirmConsultation,
  onAddMeetingLink,
  onAddNotes
}: BrandConsultationsSectionProps) {
  const [selectedConsultationId, setSelectedConsultationId] = useState<string | null>(null);
  const [showAcceptModal, setShowAcceptModal] = useState(false);
  const [showMarkOutcomeModal, setShowMarkOutcomeModal] = useState(false);
  const [consultationToAccept, setConsultationToAccept] = useState<(ConsultationStatus & { brandId: string; brandName: string }) | null>(null);
  const [showEmergencyModal, setShowEmergencyModal] = useState(false);
  const [showRescheduleModal, setShowRescheduleModal] = useState(false);
  const [actionConsultation, setActionConsultation] = useState<(ConsultationStatus & { brandId: string; brandName: string }) | null>(null);
  const [meetingLink, setMeetingLink] = useState('');
  const [notes, setNotes] = useState('');
  const [editingMeetingLink, setEditingMeetingLink] = useState<string | null>(null);
  const [showActivityTimeline, setShowActivityTimeline] = useState(false);
  const [urlError, setUrlError] = useState('');
  const [copiedItem, setCopiedItem] = useState<string | null>(null);
  const [autoSaveStatus, setAutoSaveStatus] = useState('');

  const handleEmergencyRequest = (reason: string) => {
    console.log('Emergency request:', { consultation: actionConsultation, reason });
    setShowEmergencyModal(false);
    setActionConsultation(null);
    alert('Emergency request submitted. PM will contact you within 5 minutes.');
  };

  const handleRescheduleRequest = (reason: string, proposedSlots: string[]) => {
    console.log('Reschedule request:', { consultation: actionConsultation, reason, proposedSlots });
    setShowRescheduleModal(false);
    setActionConsultation(null);
    alert('Reschedule request submitted. PM will review and contact you within 24 hours.');
  };

  const handleMarkOutcome = (outcome: 'attended' | 'client-no-show' | 'talent-no-show' | 'rescheduled', notes?: string) => {
    console.log('Mark outcome:', { consultation: actionConsultation, outcome, notes });
    setShowMarkOutcomeModal(false);
    setActionConsultation(null);
    alert(`Meeting marked as: ${outcome}`);
  };

  const handleCopy = async (text: string, type: string) => {
    const success = await copyToClipboard(text);
    if (success) {
      setCopiedItem(type);
      setTimeout(() => setCopiedItem(null), 2000);
    }
  };

  const handleAddMeetingLink = (consultation: ConsultationStatus & { brandId: string; brandName: string }) => {
    if (!meetingLink) return;
    
    if (!isValidMeetingUrl(meetingLink)) {
      setUrlError("That link doesn't look right");
      return;
    }
    
    setUrlError('');
    onAddMeetingLink(consultation, meetingLink);
    setMeetingLink('');
    setEditingMeetingLink(null);
  };

  // Auto-save notes
  useEffect(() => {
    if (notes && selectedConsultation) {
      const timer = setTimeout(() => {
        onAddNotes(selectedConsultation, notes);
        setAutoSaveStatus('Saved just now');
        setTimeout(() => setAutoSaveStatus(''), 3000);
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [notes]);

  if (consultations.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 px-4">
        <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
          <Calendar className="w-8 h-8 text-gray-400" />
        </div>
        <h3 className="text-xl font-semibold text-gray-900 mb-2">No consultations scheduled</h3>
        <p className="text-gray-500 text-center max-w-md">
          When clients book brand consultations with you, they'll appear here.
        </p>
      </div>
    );
  }

  const upcomingConsultations = consultations.filter(c => !c.isCompleted && !c.wasNoShow);
  const pastConsultations = consultations.filter(c => c.isCompleted || c.wasNoShow);

  // Auto-select first upcoming consultation
  const selectedConsultation = selectedConsultationId 
    ? consultations.find(c => `${c.brandId}-${c.scheduledDate}` === selectedConsultationId) || null
    : null;

  // Determine Next Best Action
  const getNextBestAction = (consultation: ConsultationStatus & { brandId: string; brandName: string }) => {
    const timeInfo = getTimeUntilMeeting(consultation.scheduledDate, consultation.scheduledTime);
    
    if (!consultation.meetingLink) {
      return { label: 'Add meeting link', action: 'add-link', variant: 'primary' as const };
    }
    
    if (!consultation.confirmedByTalent) {
      return { label: 'Confirm attendance', action: 'confirm', variant: 'primary' as const };
    }
    
    if (timeInfo.isPast) {
      return { label: 'Mark outcome', action: 'mark-outcome', variant: 'primary' as const };
    }
    
    if (timeInfo.isToday) {
      return { label: 'Start session', action: 'start', variant: 'success' as const };
    }
    
    return { label: 'Send link to client', action: 'send-link', variant: 'secondary' as const };
  };

  const nextAction = selectedConsultation ? getNextBestAction(selectedConsultation) : null;
  const timeUntil = selectedConsultation ? getTimeUntilMeeting(selectedConsultation.scheduledDate, selectedConsultation.scheduledTime) : null;

  const noteTemplates = [
    'Discuss brand goals and vision',
    'Review target audience and positioning',
    'Analyze competitors and differentiation',
    'Explore visual identity options',
    'Define brand voice and messaging'
  ];

  return (
    <div className="mb-8">
      {/* Apple-style 2-column layout */}
      <div className="flex gap-6">
        
        {/* Left sidebar - Consultation list */}
        <div className="w-80 flex-shrink-0">
          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
            {/* Header */}
            <div className="px-4 py-3 border-b border-gray-200 bg-gray-50">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-gray-900">Consultations</h3>
                <div className="flex items-center gap-1.5 px-2 py-1 bg-purple-100 text-purple-900 rounded-lg">
                  <Calendar className="w-3.5 h-3.5" />
                  <span className="text-xs font-medium">{upcomingConsultations.length}</span>
                </div>
              </div>
            </div>

            {/* Upcoming section */}
            <div className="p-2">
              <p className="px-2 py-1.5 text-xs font-medium text-gray-500 uppercase tracking-wide">Upcoming</p>
              <div className="space-y-1">
                {upcomingConsultations.map((consultation) => {
                  const isSelected = selectedConsultation?.brandId === consultation.brandId && 
                                     selectedConsultation?.scheduledDate === consultation.scheduledDate;
                  const time = getTimeUntilMeeting(consultation.scheduledDate, consultation.scheduledTime);
                  
                  return (
                    <button
                      key={`${consultation.brandId}-${consultation.scheduledDate}`}
                      onClick={() => {
                        const consultationId = `${consultation.brandId}-${consultation.scheduledDate}`;
                        // Toggle: if already selected, close it; otherwise open it
                        setSelectedConsultationId(selectedConsultationId === consultationId ? null : consultationId);
                      }}
                      className={`w-full text-left px-3 py-2.5 rounded-lg transition-colors ${
                        isSelected 
                          ? 'bg-purple-50 border border-purple-200' 
                          : 'hover:bg-gray-50 border border-transparent'
                      }`}
                    >
                      <div className="flex items-start justify-between mb-1">
                        <p className={`font-medium text-sm ${isSelected ? 'text-purple-900' : 'text-gray-900'}`}>
                          {consultation.brandName}
                        </p>
                        <span className={`text-xs px-1.5 py-0.5 rounded ${
                          time.isToday ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-600'
                        }`}>
                          {time.label}
                        </span>
                      </div>
                      <p className="text-xs text-gray-600">{consultation.scheduledDate}</p>
                      <p className="text-xs text-gray-500 mt-0.5">{consultation.scheduledTime}</p>
                      
                      {!consultation.confirmedByTalent && (
                        <div className="flex items-center gap-1 mt-1.5">
                          <AlertCircle className="w-3 h-3 text-orange-600" />
                          <span className="text-xs text-orange-600 font-medium">Awaiting confirmation</span>
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Past section */}
            {pastConsultations.length > 0 && (
              <div className="p-2 border-t border-gray-200">
                <p className="px-2 py-1.5 text-xs font-medium text-gray-500 uppercase tracking-wide">Past</p>
                <div className="space-y-1">
                  {pastConsultations.slice(0, 3).map((consultation) => (
                    <div
                      key={`${consultation.brandId}-${consultation.scheduledDate}`}
                      className="px-3 py-2 rounded-lg opacity-60"
                    >
                      <p className="font-medium text-sm text-gray-700">{consultation.brandName}</p>
                      <p className="text-xs text-gray-500">{consultation.scheduledDate}</p>
                      <p className="text-xs text-gray-500 mt-0.5">
                        {consultation.isCompleted ? '✓ Completed' : '✗ No-show'}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right panel - Meeting details */}
        {selectedConsultation && (
          <div className="flex-1 min-w-0">
            <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
              
              {/* Meeting Header - Apple style */}
              <div className="px-6 py-4 border-b border-gray-200">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3 flex-1">
                    <div className="w-12 h-12 bg-gradient-to-br from-purple-100 to-indigo-100 rounded-full flex items-center justify-center">
                      <Sparkles className="w-6 h-6 text-purple-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h2 className="text-xl font-semibold text-gray-900">{selectedConsultation.brandName}</h2>
                      <p className="text-gray-500">
                        Brand consultation · {selectedConsultation.type === 'short' ? 'up to 1h 30m' : '9h'}
                      </p>
                    </div>
                  </div>

                  {/* Status chip */}
                  <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg ${
                    selectedConsultation.confirmedByTalent 
                      ? 'bg-green-100 text-green-800' 
                      : 'bg-orange-100 text-orange-800'
                  }`}>
                    {selectedConsultation.confirmedByTalent ? (
                      <CheckCircle className="w-4 h-4" />
                    ) : (
                      <AlertCircle className="w-4 h-4" />
                    )}
                    <span className="text-sm font-medium">
                      {selectedConsultation.confirmedByTalent ? 'Confirmed' : 'Awaiting'}
                    </span>
                  </div>
                </div>

                {/* Quick actions + Pills */}
                <div className="flex items-center justify-between">
                  {/* Pills */}
                  <div className="flex items-center gap-2 flex-wrap">
                    <div className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-100 rounded-lg">
                      <Calendar className="w-3.5 h-3.5 text-gray-600" />
                      <span className="text-sm text-gray-900">{selectedConsultation.scheduledDate}</span>
                    </div>
                    <div className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-100 rounded-lg">
                      <Clock className="w-3.5 h-3.5 text-gray-600" />
                      <span className="text-sm text-gray-900">{selectedConsultation.scheduledTime}</span>
                    </div>
                    <div className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-100 rounded-lg">
                      <Globe className="w-3.5 h-3.5 text-gray-600" />
                      <span className="text-sm text-gray-900">CET</span>
                    </div>
                    <div className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-100 rounded-lg">
                      <MapPin className="w-3.5 h-3.5 text-gray-600" />
                      <span className="text-sm text-gray-900">Remote</span>
                    </div>
                  </div>

                  {/* Quick actions */}
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleCopy(selectedConsultation.clientEmail, 'email')}
                      className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                      title="Copy email"
                    >
                      <Copy className="w-4 h-4 text-gray-600" />
                    </button>
                    <a
                      href={`tel:${selectedConsultation.clientPhone}`}
                      className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                      title="Call phone"
                    >
                      <Phone className="w-4 h-4 text-gray-600" />
                    </a>
                    <a
                      href={`mailto:${selectedConsultation.clientEmail}`}
                      className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                      title="Send email"
                    >
                      <Mail className="w-4 h-4 text-gray-600" />
                    </a>
                  </div>
                </div>

                {/* Countdown */}
                {timeUntil && !timeUntil.isPast && (
                  <div className="mt-3 flex items-center gap-2">
                    <div className={`text-sm font-medium ${timeUntil.isToday ? 'text-green-600' : 'text-gray-600'}`}>
                      {timeUntil.isToday ? '🔥 Today' : `📅 ${timeUntil.label}`}
                    </div>
                  </div>
                )}
              </div>

              {/* Next Best Action Bar */}
              {nextAction && (
                <div className="px-6 py-3 bg-blue-50 border-b border-blue-100">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-900">Next best action</p>
                      <p className="text-xs text-gray-600">We keep this simple — one action at a time.</p>
                    </div>
                    <button
                      onClick={() => {
                        if (nextAction.action === 'confirm') {
                          setConsultationToAccept(selectedConsultation);
                          setShowAcceptModal(true);
                        } else if (nextAction.action === 'mark-outcome') {
                          setActionConsultation(selectedConsultation);
                          setShowMarkOutcomeModal(true);
                        } else if (nextAction.action === 'start' && selectedConsultation.meetingLink) {
                          window.open(selectedConsultation.meetingLink, '_blank');
                        }
                      }}
                      className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                        nextAction.variant === 'primary' 
                          ? 'bg-purple-600 text-white hover:bg-purple-700'
                          : nextAction.variant === 'success'
                          ? 'bg-green-600 text-white hover:bg-green-700'
                          : 'bg-gray-600 text-white hover:bg-gray-700'
                      }`}
                    >
                      {nextAction.label}
                    </button>
                  </div>
                </div>
              )}

              {/* Main content - Compact cards in grid */}
              <div className="p-6 space-y-4">
                
                {/* Grid: Client + Meeting Link */}
                <div className="grid grid-cols-2 gap-4">
                  
                  {/* Card: Client */}
                  <div className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-center gap-2 mb-3">
                      <User className="w-4 h-4 text-gray-600" />
                      <h4 className="text-sm font-semibold text-gray-900">CLIENT</h4>
                    </div>
                    
                    <div className="space-y-2.5">
                      <div>
                        <p className="text-xs text-gray-500 mb-0.5">Name</p>
                        <p className="font-medium text-gray-900">{selectedConsultation.clientName}</p>
                      </div>
                      
                      <div>
                        <p className="text-xs text-gray-500 mb-0.5">Email</p>
                        <div className="flex items-center justify-between gap-2">
                          <a 
                            href={`mailto:${selectedConsultation.clientEmail}`}
                            className="text-blue-600 hover:underline text-sm truncate"
                          >
                            {selectedConsultation.clientEmail}
                          </a>
                          <button
                            onClick={() => handleCopy(selectedConsultation.clientEmail, 'email')}
                            className="p-1 hover:bg-gray-100 rounded transition-colors flex-shrink-0"
                          >
                            <Copy className="w-3.5 h-3.5 text-gray-600" />
                          </button>
                        </div>
                        {copiedItem === 'email' && (
                          <p className="text-xs text-green-600 mt-0.5">✓ Copied</p>
                        )}
                      </div>
                      
                      <div>
                        <p className="text-xs text-gray-500 mb-0.5">Phone</p>
                        <div className="flex items-center justify-between gap-2">
                          <a 
                            href={`tel:${selectedConsultation.clientPhone}`}
                            className="text-blue-600 hover:underline text-sm"
                          >
                            {selectedConsultation.clientPhone}
                          </a>
                          <a
                            href={`tel:${selectedConsultation.clientPhone}`}
                            className="p-1 hover:bg-gray-100 rounded transition-colors flex-shrink-0"
                          >
                            <Phone className="w-3.5 h-3.5 text-gray-600" />
                          </a>
                        </div>
                      </div>

                      <div>
                        <p className="text-xs text-gray-500 mb-0.5">Role</p>
                        <p className="text-sm text-gray-600">Decision maker</p>
                      </div>
                    </div>
                  </div>

                  {/* Card: Meeting Link */}
                  <div className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-center gap-2 mb-3">
                      <Video className="w-4 h-4 text-gray-600" />
                      <h4 className="text-sm font-semibold text-gray-900">MEETING LINK</h4>
                    </div>

                    {selectedConsultation.meetingLink && editingMeetingLink !== `${selectedConsultation.brandId}-${selectedConsultation.scheduledDate}` ? (
                      <div className="space-y-3">
                        <div>
                          <p className="text-xs text-gray-500 mb-1">URL</p>
                          <div className="flex items-center gap-2">
                            <p className="text-sm text-gray-900 truncate flex-1">
                              {selectedConsultation.meetingLink.replace('https://', '')}
                            </p>
                            <button
                              onClick={() => handleCopy(selectedConsultation.meetingLink!, 'link')}
                              className="p-1 hover:bg-gray-100 rounded transition-colors"
                            >
                              <Copy className="w-3.5 h-3.5 text-gray-600" />
                            </button>
                          </div>
                          {copiedItem === 'link' && (
                            <p className="text-xs text-green-600 mt-0.5">✓ Copied</p>
                          )}
                        </div>

                        <div className="flex flex-col gap-2">
                          <a
                            href={selectedConsultation.meetingLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="w-full px-3 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm font-medium text-center"
                          >
                            Open meeting
                          </a>
                          <div className="flex gap-2">
                            <button
                              onClick={() => {
                                setEditingMeetingLink(`${selectedConsultation.brandId}-${selectedConsultation.scheduledDate}`);
                                setMeetingLink(selectedConsultation.meetingLink || '');
                              }}
                              className="flex-1 px-3 py-1.5 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors text-sm"
                            >
                              Edit
                            </button>
                            <button className="flex-1 px-3 py-1.5 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors text-sm flex items-center justify-center gap-1">
                              <Send className="w-3.5 h-3.5" />
                              Send
                            </button>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <div>
                          <label className="block text-xs text-gray-500 mb-1">
                            Paste Google Meet / Zoom / Teams
                          </label>
                          <input
                            type="url"
                            value={meetingLink}
                            onChange={(e) => {
                              setMeetingLink(e.target.value);
                              setUrlError('');
                            }}
                            placeholder="https://meet.google.com/..."
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                          />
                          {urlError && (
                            <p className="text-xs text-red-600 mt-1">{urlError}</p>
                          )}
                        </div>
                        
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleAddMeetingLink(selectedConsultation)}
                            className="flex-1 px-3 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors text-sm font-medium"
                          >
                            {selectedConsultation.meetingLink ? 'Update' : 'Add'}
                          </button>
                          {editingMeetingLink === `${selectedConsultation.brandId}-${selectedConsultation.scheduledDate}` && (
                            <button
                              onClick={() => {
                                setEditingMeetingLink(null);
                                setMeetingLink('');
                                setUrlError('');
                              }}
                              className="px-3 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors text-sm"
                            >
                              Cancel
                            </button>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Card: Preparation Notes - Full width */}
                <div className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <MessageSquare className="w-4 h-4 text-gray-600" />
                      <h4 className="text-sm font-semibold text-gray-900">PREPARATION</h4>
                    </div>
                    {autoSaveStatus && (
                      <span className="text-xs text-green-600">{autoSaveStatus}</span>
                    )}
                  </div>

                  <textarea
                    value={selectedConsultation.talentNotes || notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Key questions, risks, materials, goals…"
                    rows={4}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none"
                  />

                  {/* Templates */}
                  <div className="mt-3">
                    <p className="text-xs text-gray-500 mb-2">Quick templates:</p>
                    <div className="flex flex-wrap gap-2">
                      {noteTemplates.map((template) => (
                        <button
                          key={template}
                          onClick={() => {
                            const currentNotes = selectedConsultation.talentNotes || notes;
                            const newNotes = currentNotes 
                              ? `${currentNotes}\n• ${template}`
                              : `• ${template}`;
                            setNotes(newNotes);
                          }}
                          className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs hover:bg-gray-200 transition-colors"
                        >
                          + {template}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Activity Timeline - Collapsible */}
                <div className="border border-gray-200 rounded-lg">
                  <button
                    onClick={() => setShowActivityTimeline(!showActivityTimeline)}
                    className="w-full px-4 py-3 flex items-center justify-between hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-gray-600" />
                      <h4 className="text-sm font-semibold text-gray-900">ACTIVITY TIMELINE</h4>
                    </div>
                    {showActivityTimeline ? (
                      <ChevronUp className="w-4 h-4 text-gray-600" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-gray-600" />
                    )}
                  </button>

                  {showActivityTimeline && (
                    <div className="px-4 pb-4 space-y-3 border-t border-gray-200 pt-3">
                      <div className="flex items-start gap-3">
                        <div className="w-2 h-2 bg-green-600 rounded-full mt-1.5"></div>
                        <div className="flex-1">
                          <p className="text-sm text-gray-900">Meeting link added</p>
                          <p className="text-xs text-gray-500">2 hours ago · System</p>
                        </div>
                      </div>
                      <div className="flex items-start gap-3">
                        <div className="w-2 h-2 bg-blue-600 rounded-full mt-1.5"></div>
                        <div className="flex-1">
                          <p className="text-sm text-gray-900">Consultation booked</p>
                          <p className="text-xs text-gray-500">3 days ago · System</p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Sticky Action Bar - Bottom */}
              <div className="sticky bottom-0 px-6 py-4 bg-white border-t border-gray-200 flex items-center justify-between">
                <div>
                  {!selectedConsultation.confirmedByTalent ? (
                    <p className="text-sm text-orange-600 font-medium">⚠️ Awaiting confirmation</p>
                  ) : !selectedConsultation.meetingLink ? (
                    <p className="text-sm text-orange-600 font-medium">⚠️ Link missing</p>
                  ) : (
                    <p className="text-sm text-gray-500">✓ Ready</p>
                  )}
                </div>

                <div className="flex items-center gap-3">
                  {selectedConsultation.confirmedByTalent ? (
                    <>
                      <button
                        onClick={() => {
                          setActionConsultation(selectedConsultation);
                          setShowRescheduleModal(true);
                        }}
                        className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors font-medium"
                      >
                        Reschedule
                      </button>
                      <button
                        onClick={() => {
                          setActionConsultation(selectedConsultation);
                          setShowEmergencyModal(true);
                        }}
                        className="px-4 py-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition-colors font-medium"
                      >
                        Emergency
                      </button>
                    </>
                  ) : (
                    <button
                      onClick={() => {
                        setConsultationToAccept(selectedConsultation);
                        setShowAcceptModal(true);
                      }}
                      className="px-6 py-2.5 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors font-medium"
                    >
                      Confirm attendance
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Modals */}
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

      {showMarkOutcomeModal && actionConsultation && (
        <MarkOutcomeModal
          consultation={actionConsultation}
          onSubmit={handleMarkOutcome}
          onCancel={() => {
            setShowMarkOutcomeModal(false);
            setActionConsultation(null);
          }}
        />
      )}
    </div>
  );
}