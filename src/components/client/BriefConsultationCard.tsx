/**
 * BRIEF CONSULTATION CARD - Multi-state component
 * 
 * Displays different UI states based on:
 * - Consultation status (SCHEDULED, COMPLETED, MISSED, CANCELLED)
 * - Time (before/during/after consultation)
 * - Brief completeness & approval status
 * 
 * States:
 * A - BEFORE consultation (now < scheduledStart, status = SCHEDULED)
 * B - DURING consultation (scheduledStart <= now <= scheduledEnd, status = SCHEDULED)
 * C - AFTER consultation - completed (status = COMPLETED, now > scheduledEnd)
 * D - AFTER deadline - not completed (status = MISSED or SCHEDULED past deadline)
 * E - Cancelled (status = CANCELLED)
 * F - Brief approved - card disappears, shows green banner instead
 * G - No consultation - simple card with CTAs
 */

import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { 
  Calendar, 
  Clock, 
  CheckCircle, 
  XCircle, 
  AlertCircle, 
  FileText,
  Video,
  Download,
  Info,
  X
} from 'lucide-react';
import { Order, BriefConsultation } from '../../App';
import { useState } from 'react';
import { motion } from 'motion/react';
import { BriefConsultationWizard } from '../modals/BriefConsultationWizard';

type BriefConsultationCardProps = {
  order: Order;
  onEditBrief: () => void;
  onScheduleConsultation?: () => void;
  onJoinMeeting?: () => void;
  onRescheduleConsultation?: (consultationId: string, newStart: string, newEnd: string) => void; // NEW
};

export function BriefConsultationCard({
  order,
  onEditBrief,
  onScheduleConsultation,
  onJoinMeeting,
  onRescheduleConsultation, // NEW
}: BriefConsultationCardProps) {
  const [showNotes, setShowNotes] = useState(false);
  const [showRescheduleModal, setShowRescheduleModal] = useState(false); // NEW
  
  // Load dismissed state from localStorage
  const getDismissedKey = () => `hitro_dismissed_brief_notification_${order.id}`;
  const [isDismissed, setIsDismissed] = useState(() => {
    const saved = localStorage.getItem(getDismissedKey());
    return saved === 'true';
  });

  // Save to localStorage when dismissed
  const handleDismiss = () => {
    setIsDismissed(true);
    localStorage.setItem(getDismissedKey(), 'true');
  };

  const brief = order.brief;
  const consultation = order.consultation;
  const briefCompleteness = brief?.completenessScore || 0;
  const briefStatus = brief?.briefStatus || 'DRAFT';

  // THRESHOLD for approved brief
  const COMPLETENESS_THRESHOLD = 90;

  // STATE F: Brief approved and complete - don't show card, show green banner
  if (briefStatus === 'APPROVED' && briefCompleteness >= COMPLETENESS_THRESHOLD) {
    return (
      <Card className="p-4 bg-gradient-to-br from-green-50 to-emerald-50 border-green-200">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
            <CheckCircle className="w-5 h-5 text-green-600" />
          </div>
          <div className="flex-1">
            <h4 className="text-gray-900 mb-1">Brief projektu został uzupełniony i zatwierdzony ✅</h4>
            <p className="text-gray-700 text-sm">
              Jeśli coś się zmieni, poinformuj swojego opiekuna produkcji w czacie projektu – ewentualne zmiany mogą wymagać dodatkowych kosztów lub przesunięcia terminu.
            </p>
          </div>
        </div>
      </Card>
    );
  }

  // Helper to get current time and check consultation timing
  const now = new Date();
  const scheduledStart = consultation?.scheduledStart ? new Date(consultation.scheduledStart) : null;
  const scheduledEnd = consultation?.scheduledEnd ? new Date(consultation.scheduledEnd) : null;

  // Auto-convert SCHEDULED to MISSED if past deadline
  const consultationStatus = consultation?.status || null;
  const isOverdue = scheduledEnd && now > scheduledEnd && consultationStatus === 'SCHEDULED';
  const effectiveStatus = isOverdue ? 'MISSED' : consultationStatus;

  // Determine which state to render
  if (!consultation) {
    // STATE G: No consultation - simple card
    return renderNoConsultationState();
  }

  switch (effectiveStatus) {
    case 'SCHEDULED':
      if (scheduledStart && scheduledEnd) {
        if (now < scheduledStart) {
          // STATE A: BEFORE consultation
          return renderBeforeConsultationState();
        } else if (now >= scheduledStart && now <= scheduledEnd) {
          // STATE B: DURING consultation
          return renderDuringConsultationState();
        }
      }
      // Fallback
      return renderBeforeConsultationState();

    case 'COMPLETED':
      // STATE C: AFTER consultation - completed
      return renderAfterConsultationState();

    case 'MISSED':
      // STATE D: AFTER deadline - not completed
      return renderMissedConsultationState();
    
    case 'NO_SHOW':
      // STATE H: NO_SHOW - paid but client didn't show up
      return renderNoShowConsultationState();
    
    case 'RESCHEDULED':
      // STATE I: RESCHEDULED - new time selected after NO_SHOW
      if (scheduledStart && scheduledEnd) {
        if (now < scheduledStart) {
          // Show as upcoming rescheduled consultation
          return renderRescheduledConsultationState();
        }
      }
      // Fallback to before state
      return renderBeforeConsultationState();

    case 'CANCELLED':
      // STATE E: Cancelled
      return renderCancelledConsultationState();

    default:
      return renderNoConsultationState();
  }

  // ============================================================================
  // STATE G: No consultation
  // ============================================================================
  function renderNoConsultationState() {
    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <Card className="border-l-4 border-l-red-500 bg-red-50">
          <div className="p-6">
            {/* Header */}
            <div className="flex items-start gap-3 mb-4">
              <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center flex-shrink-0">
                <AlertCircle className="w-5 h-5 text-red-600" />
              </div>
              <div className="flex-1">
                <h3 className="text-lg text-gray-900 mb-2">Brief projektu wymaga uzupełnienia</h3>
                <p className="text-sm text-gray-700 mb-1">
                  <span className="font-mono font-semibold">Zamówienie #{order.orderNumber || order.id}</span>
                  {' '}&bull;{' '}
                  <span className="font-medium">{order.packageName}</span>
                </p>
                <p className="text-sm text-gray-700 mb-3">
                  Twój brief jest bardzo niepełny ({briefCompleteness}%). 
                  Zespół potrzebuje więcej informacji o celu projektu, grupie docelowej i kluczowych komunikatach, 
                  aby zaprojektować odpowiedni film.
                </p>

                {/* Completeness bar */}
                <div className="mb-4">
                  <div className="flex items-center justify-between text-sm mb-2">
                    <span className="text-gray-600">Kompletność briefu</span>
                    <span className="text-gray-900 font-medium">{briefCompleteness}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-red-600 h-2 rounded-full transition-all duration-500"
                      style={{ width: `${briefCompleteness}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row gap-3">
              <Button 
                className="flex-1 bg-red-600 hover:bg-red-700"
                onClick={onEditBrief}
              >
                <FileText className="w-4 h-4 mr-2" />
                Uzupełnij brief samodzielnie
              </Button>
              {onScheduleConsultation && (
                <Button 
                  variant="outline" 
                  className="flex-1"
                  onClick={onScheduleConsultation}
                >
                  <Calendar className="w-4 h-4 mr-2" />
                  Umów konsultację briefu
                </Button>
              )}
            </div>

            {/* Tooltip */}
            <div className="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
              <div className="flex items-start gap-2">
                <Info className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
                <p className="text-sm text-blue-900">
                  Im pełniejszy brief, tym lepiej dopasowany będzie film do Twoich potrzeb i tym szybciej rozpoczniemy produkcję.
                </p>
              </div>
            </div>
          </div>
        </Card>
      </motion.div>
    );
  }

  // ============================================================================
  // STATE A: BEFORE consultation
  // ============================================================================
  function renderBeforeConsultationState() {
    if (!consultation || !scheduledStart) return null;

    const formattedDate = new Intl.DateTimeFormat('pl-PL', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(scheduledStart);

    const formattedTime = new Intl.DateTimeFormat('pl-PL', {
      hour: '2-digit',
      minute: '2-digit',
    }).format(scheduledStart);

    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <Card className="border-l-4 border-l-orange-500 bg-orange-50">
          <div className="p-6">
            {/* Header */}
            <div className="flex items-start gap-3 mb-4">
              <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center flex-shrink-0">
                <AlertCircle className="w-5 h-5 text-orange-600" />
              </div>
              <div className="flex-1">
                <h3 className="text-lg text-gray-900 mb-2">Brief projektu wymaga uzupełnienia</h3>
                <p className="text-sm text-gray-700 mb-1">
                  <span className="font-mono font-semibold">Zamówienie #{order.orderNumber || order.id}</span>
                  {' '}&bull;{' '}
                  <span className="font-medium">{order.packageName}</span>
                </p>
                <p className="text-sm text-gray-700 mb-3">
                  Twój brief jest bardzo niepełny ({briefCompleteness}%). 
                  Zespół potrzebuje więcej informacji o celu projektu, grupie docelowej i kluczowych komunikatach, 
                  aby zaprojektować odpowiedni film.
                </p>

                {/* Completeness bar */}
                <div className="mb-4">
                  <div className="flex items-center justify-between text-sm mb-2">
                    <span className="text-gray-600">Kompletność briefu</span>
                    <span className="text-gray-900 font-medium">{briefCompleteness}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-orange-600 h-2 rounded-full transition-all duration-500"
                      style={{ width: `${briefCompleteness}%` }}
                    />
                  </div>
                </div>

                {/* Purple box - consultation info */}
                <div className="p-4 bg-purple-100 rounded-lg border border-purple-300 mb-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Calendar className="w-5 h-5 text-purple-700" />
                    <h4 className="text-purple-900 font-medium">
                      Masz umówioną konsultację briefu na {formattedDate} {formattedTime}
                    </h4>
                  </div>
                  <p className="text-sm text-purple-800">
                    Możesz już teraz częściowo uzupełnić brief samodzielnie – konsultacja będzie bardziej efektywna!
                  </p>
                </div>
              </div>
            </div>

            {/* CTA */}
            <Button 
              className="w-full bg-red-600 hover:bg-red-700"
              onClick={onEditBrief}
            >
              <FileText className="w-4 h-4 mr-2" />
              Uzupełnij brief samodzielnie
            </Button>

            {/* Tooltip */}
            <div className="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
              <div className="flex items-start gap-2">
                <Info className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
                <p className="text-sm text-blue-900">
                  Im pełniejszy brief, tym lepiej dopasowany będzie film do Twoich potrzeb i tym szybciej rozpoczniemy produkcję.
                </p>
              </div>
            </div>
          </div>
        </Card>
      </motion.div>
    );
  }

  // ============================================================================
  // STATE B: DURING consultation
  // ============================================================================
  function renderDuringConsultationState() {
    if (!consultation || !scheduledStart) return null;

    const formattedDate = new Intl.DateTimeFormat('pl-PL', {
      day: 'numeric',
      month: 'long',
    }).format(scheduledStart);

    const formattedTime = new Intl.DateTimeFormat('pl-PL', {
      hour: '2-digit',
      minute: '2-digit',
    }).format(scheduledStart);

    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <Card className="border-l-4 border-l-indigo-500 bg-indigo-50">
          <div className="p-6">
            {/* Header */}
            <div className="flex items-start gap-3 mb-4">
              <div className="w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center flex-shrink-0">
                <Video className="w-5 h-5 text-indigo-600" />
              </div>
              <div className="flex-1">
                <h3 className="text-lg text-gray-900 mb-2">Brief projektu wymaga uzupełnienia</h3>
                <p className="text-sm text-gray-700 mb-3">
                  <span className="font-mono font-semibold">Zamówienie #{order.orderNumber || order.id}</span>
                  {' '}&bull;{' '}
                  <span className="font-medium">{order.packageName}</span>
                </p>
                
                {/* Purple box - consultation in progress */}
                <div className="p-4 bg-purple-100 rounded-lg border border-purple-300 mb-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Clock className="w-5 h-5 text-purple-700 animate-pulse" />
                    <h4 className="text-purple-900 font-medium">
                      Konsultacja briefu właśnie trwa
                    </h4>
                  </div>
                  <p className="text-sm text-purple-800">
                    Twój opiekun produkcji pomaga doprecyzować brief. Po spotkaniu będziesz mógł/mogła jeszcze nanieść poprawki.
                  </p>
                </div>
              </div>
            </div>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row gap-3">
              {consultation.meetingLink && onJoinMeeting && (
                <Button 
                  className="flex-1 bg-indigo-600 hover:bg-indigo-700"
                  onClick={onJoinMeeting}
                >
                  <Video className="w-4 h-4 mr-2" />
                  Dołącz do spotkania
                </Button>
              )}
              <Button 
                variant="outline" 
                className="flex-1"
                onClick={onEditBrief}
              >
                <FileText className="w-4 h-4 mr-2" />
                Uzupełnij brief samodzielnie
              </Button>
            </div>
          </div>
        </Card>
      </motion.div>
    );
  }

  // ============================================================================
  // STATE C: AFTER consultation - completed
  // ============================================================================
  function renderAfterConsultationState() {
    if (!consultation || !scheduledStart) return null;

    const formattedDate = new Intl.DateTimeFormat('pl-PL', {
      day: 'numeric',
      month: 'long',
    }).format(scheduledStart);

    const formattedTime = new Intl.DateTimeFormat('pl-PL', {
      hour: '2-digit',
      minute: '2-digit',
    }).format(scheduledStart);

    const hasNotes = !!consultation.notesFromProducer;

    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <Card className="border-l-4 border-l-blue-500 bg-blue-50">
          <div className="p-6">
            {/* Header */}
            <div className="flex items-start gap-3 mb-4">
              <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                <CheckCircle className="w-5 h-5 text-blue-600" />
              </div>
              <div className="flex-1">
                <h3 className="text-lg text-gray-900 mb-2">Konsultacja briefu zakończona</h3>
                <p className="text-sm text-gray-700 mb-1">
                  <span className="font-mono font-semibold">Zamówienie #{order.orderNumber || order.id}</span>
                  {' '}&bull;{' '}
                  <span className="font-medium">{order.packageName}</span>
                </p>
                <p className="text-sm text-gray-700 mb-3">
                  Konsultacja briefu odbyła się {formattedDate} o {formattedTime}. 
                  Teraz potrzebujemy dokończyć i zatwierdzić brief, aby ruszyć z produkcją.
                </p>

                {/* Completeness bar */}
                <div className="mb-4">
                  <div className="flex items-center justify-between text-sm mb-2">
                    <span className="text-gray-600">Kompletność briefu</span>
                    <span className="text-gray-900 font-medium">{briefCompleteness}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full transition-all duration-500 ${
                        briefCompleteness >= COMPLETENESS_THRESHOLD ? 'bg-green-600' : 'bg-blue-600'
                      }`}
                      style={{ width: `${briefCompleteness}%` }}
                    />
                  </div>
                </div>

                {/* Notes from producer */}
                {hasNotes && (
                  <div className="mb-4">
                    <button
                      onClick={() => setShowNotes(!showNotes)}
                      className="text-sm text-blue-700 hover:text-blue-900 underline flex items-center gap-1"
                    >
                      <Info className="w-4 h-4" />
                      {showNotes ? 'Ukryj notatki z konsultacji' : 'Zobacz notatki z konsultacji'}
                    </button>
                    {showNotes && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        className="mt-2 p-3 bg-white rounded-lg border border-blue-200"
                      >
                        <p className="text-sm text-gray-700 whitespace-pre-wrap">
                          {consultation.notesFromProducer}
                        </p>
                      </motion.div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* CTA */}
            <Button 
              className="w-full bg-blue-600 hover:bg-blue-700"
              onClick={onEditBrief}
            >
              <FileText className="w-4 h-4 mr-2" />
              Dokończ brief po konsultacji
            </Button>
          </div>
        </Card>
      </motion.div>
    );
  }

  // ============================================================================
  // STATE D: MISSED consultation
  // ============================================================================
  function renderMissedConsultationState() {
    if (!consultation || !scheduledStart) return null;

    const formattedDate = new Intl.DateTimeFormat('pl-PL', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(scheduledStart);

    const formattedTime = new Intl.DateTimeFormat('pl-PL', {
      hour: '2-digit',
      minute: '2-digit',
    }).format(scheduledStart);

    const isPaid = consultation.paymentStatus === 'PAID';
    const canReschedule = isPaid && (consultation.usedMinutes === 0 || consultation.usedMinutes === undefined);

    return (
      <>
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Card className="border-l-4 border-l-orange-500 bg-orange-50">
            <div className="p-6">
              {/* Header */}
              <div className="flex items-start gap-3 mb-4">
                <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <XCircle className="w-5 h-5 text-orange-600" />
                </div>
                <div className="flex-1">
                  <h3 className="text-lg text-gray-900 mb-2">Konsultacja briefu nie odbyła się</h3>
                  <p className="text-sm text-gray-700 mb-1">
                    <span className="font-mono font-semibold">Zamówienie #{order.orderNumber || order.id}</span>
                    {' '}&bull;{' '}
                    <span className="font-medium">{order.packageName}</span>
                  </p>
                  <p className="text-sm text-gray-700 mb-4">
                    Spotkanie zaplanowane na {formattedDate} {formattedTime} nie zostało zrealizowane. 
                    Produkcja może się opóźnić, dopóki brief nie zostanie dopracowany.
                  </p>
                </div>
              </div>

              {/* CTAs */}
              <div className="flex flex-col sm:flex-row gap-3">
                {canReschedule && (
                  <Button 
                    className="flex-1 bg-orange-600 hover:bg-orange-700"
                    onClick={() => setShowRescheduleModal(true)}
                  >
                    <Calendar className="w-4 h-4 mr-2" />
                    Umów nowy termin konsultacji
                  </Button>
                )}
                {!canReschedule && onScheduleConsultation && (
                  <Button 
                    className="flex-1 bg-orange-600 hover:bg-orange-700"
                    onClick={onScheduleConsultation}
                  >
                    <Calendar className="w-4 h-4 mr-2" />
                    Umów nowy termin konsultacji
                  </Button>
                )}
                <Button 
                  variant="outline" 
                  className="flex-1"
                  onClick={onEditBrief}
                >
                  <FileText className="w-4 h-4 mr-2" />
                  Uzupełnij brief samodzielnie
                </Button>
              </div>
            </div>
          </Card>
        </motion.div>

        {/* Reschedule Modal */}
        {consultation && canReschedule && showRescheduleModal && (
          <BriefConsultationWizard
            order={order}
            existingConsultation={consultation}
            onClose={() => setShowRescheduleModal(false)}
            onComplete={(newConsultation) => {
              // Handle reschedule completion
              if (onRescheduleConsultation) {
                onRescheduleConsultation(
                  consultation.id, 
                  newConsultation.scheduledStart, 
                  newConsultation.scheduledEnd
                );
              }
              setShowRescheduleModal(false);
            }}
          />
        )}
      </>
    );
  }

  // ============================================================================
  // STATE H: NO_SHOW consultation
  // ============================================================================
  function renderNoShowConsultationState() {
    if (!consultation || !scheduledStart) return null;

    const formattedDate = new Intl.DateTimeFormat('pl-PL', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(scheduledStart);

    const formattedTime = new Intl.DateTimeFormat('pl-PL', {
      hour: '2-digit',
      minute: '2-digit',
    }).format(scheduledStart);

    const isPaid = consultation.paymentStatus === 'PAID';
    const canReschedule = isPaid && (consultation.usedMinutes === 0 || consultation.usedMinutes === undefined);
    const paidPrice = consultation.price;
    const paidDuration = consultation.duration;
    const currency = order.currency || 'PLN';

    return (
      <>
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Card className="border-l-4 border-l-orange-500 bg-orange-50">
            <div className="p-6">
              {/* Header */}
              <div className="flex items-start gap-3 mb-4">
                <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <XCircle className="w-5 h-5 text-orange-600" />
                </div>
                <div className="flex-1">
                  <h3 className="text-lg text-gray-900 mb-2">Konsultacja briefu była opłacona, ale spotkanie się nie odbyło</h3>
                  <p className="text-sm text-gray-700 mb-1">
                    <span className="font-mono font-semibold">Zamówienie #{order.orderNumber || order.id}</span>
                    {' '}&bull;{' '}
                    <span className="font-medium">{order.packageName}</span>
                  </p>
                  <p className="text-sm text-gray-700 mb-4">
                    Twoja konsultacja briefu ({paidDuration} min / {paidPrice} {currency}) była opłacona i umówiona na {formattedDate} {formattedTime}, ale spotkanie się nie odbyło (no-show).
                  </p>
                  
                  {/* Green box - PAID info */}
                  {canReschedule && (
                    <div className="p-4 bg-green-100 rounded-lg border border-green-300 mb-4">
                      <div className="flex items-start gap-2">
                        <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                        <div>
                          <h4 className="text-green-900 font-medium mb-1">
                            Konsultacja została opłacona ✅
                          </h4>
                          <p className="text-sm text-green-800">
                            Możesz bez dodatkowych kosztów umówić nowy termin konsultacji w tej samej długości ({paidDuration} min). 
                            Rozumiemy, że mogły pojawić się nieprzewidziane okoliczności.
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* CTAs */}
              <div className="flex flex-col sm:flex-row gap-3">
                {canReschedule && (
                  <Button 
                    className="flex-1 bg-orange-600 hover:bg-orange-700"
                    onClick={() => setShowRescheduleModal(true)}
                  >
                    <Calendar className="w-4 h-4 mr-2" />
                    Umów nowy termin konsultacji
                  </Button>
                )}
                <Button 
                  variant="outline" 
                  className="flex-1"
                  onClick={onEditBrief}
                >
                  <FileText className="w-4 h-4 mr-2" />
                  Uzupełnij brief samodzielnie
                </Button>
              </div>
            </div>
          </Card>
        </motion.div>

        {/* Reschedule Modal */}
        {consultation && canReschedule && showRescheduleModal && (
          <BriefConsultationWizard
            order={order}
            existingConsultation={consultation}
            onClose={() => setShowRescheduleModal(false)}
            onComplete={(newConsultation) => {
              // Handle reschedule completion
              if (onRescheduleConsultation) {
                onRescheduleConsultation(
                  consultation.id, 
                  newConsultation.scheduledStart, 
                  newConsultation.scheduledEnd
                );
              }
              setShowRescheduleModal(false);
            }}
          />
        )}
      </>
    );
  }

  // ============================================================================
  // STATE I: RESCHEDULED consultation
  // ============================================================================
  function renderRescheduledConsultationState() {
    if (!consultation || !scheduledStart) return null;

    const formattedDate = new Intl.DateTimeFormat('pl-PL', {
      day: 'numeric',
      month: 'long',
    }).format(scheduledStart);

    const formattedTime = new Intl.DateTimeFormat('pl-PL', {
      hour: '2-digit',
      minute: '2-digit',
    }).format(scheduledStart);

    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <Card className="border-l-4 border-l-indigo-500 bg-indigo-50">
          <div className="p-6">
            {/* Header */}
            <div className="flex items-start gap-3 mb-4">
              <div className="w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center flex-shrink-0">
                <Video className="w-5 h-5 text-indigo-600" />
              </div>
              <div className="flex-1">
                <h3 className="text-lg text-gray-900 mb-2">Brief projektu wymaga uzupełnienia</h3>
                <p className="text-sm text-gray-700 mb-3">
                  <span className="font-mono font-semibold">Zamówienie #{order.orderNumber || order.id}</span>
                  {' '}&bull;{' '}
                  <span className="font-medium">{order.packageName}</span>
                </p>
                
                {/* Purple box - consultation in progress */}
                <div className="p-4 bg-purple-100 rounded-lg border border-purple-300 mb-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Clock className="w-5 h-5 text-purple-700 animate-pulse" />
                    <h4 className="text-purple-900 font-medium">
                      Konsultacja briefu właśnie trwa
                    </h4>
                  </div>
                  <p className="text-sm text-purple-800">
                    Twój opiekun produkcji pomaga doprecyzować brief. Po spotkaniu będziesz mógł/mogła jeszcze nanieść poprawki.
                  </p>
                </div>
              </div>
            </div>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row gap-3">
              {consultation.meetingLink && onJoinMeeting && (
                <Button 
                  className="flex-1 bg-indigo-600 hover:bg-indigo-700"
                  onClick={onJoinMeeting}
                >
                  <Video className="w-4 h-4 mr-2" />
                  Dołącz do spotkania
                </Button>
              )}
              <Button 
                variant="outline" 
                className="flex-1"
                onClick={onEditBrief}
              >
                <FileText className="w-4 h-4 mr-2" />
                Uzupełnij brief samodzielnie
              </Button>
            </div>
          </div>
        </Card>
      </motion.div>
    );
  }

  // ============================================================================
  // STATE E: Cancelled consultation
  // ============================================================================
  function renderCancelledConsultationState() {
    // Don't show if dismissed
    if (isDismissed) return null;
    
    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }}
      >
        <Card className="border-l-4 border-l-gray-500 bg-gray-50">
          <div className="p-6">
            {/* Header */}
            <div className="flex items-start gap-3 mb-4">
              <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center flex-shrink-0">
                <XCircle className="w-5 h-5 text-gray-600" />
              </div>
              <div className="flex-1">
                <h3 className="text-lg text-gray-900 mb-2">Konsultacja briefu została anulowana</h3>
                <p className="text-sm text-gray-700 mb-1">
                  <span className="font-mono font-semibold">Zamówienie #{order.orderNumber || order.id}</span>
                  {' '}&bull;{' '}
                  <span className="font-medium">{order.packageName}</span>
                </p>
                <p className="text-sm text-gray-700 mb-4">
                  Umówione spotkanie konsultacyjne zostało anulowane. Aby dopracować brief, umów nowy termin lub uzupełnij go samodzielnie.
                </p>
              </div>
              
              {/* Close button */}
              <button
                onClick={handleDismiss}
                className="p-1 hover:bg-gray-200 rounded transition-colors"
                title="Zamknij powiadomienie"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row gap-3">
              {onScheduleConsultation && (
                <Button 
                  className="flex-1"
                  onClick={onScheduleConsultation}
                >
                  <Calendar className="w-4 h-4 mr-2" />
                  Umów nową konsultację briefu
                </Button>
              )}
              <Button 
                variant="outline" 
                className="flex-1"
                onClick={onEditBrief}
              >
                <FileText className="w-4 h-4 mr-2" />
                Uzupełnij brief samodzielnie
              </Button>
            </div>
          </div>
        </Card>
      </motion.div>
    );
  }
}