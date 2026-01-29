/**
 * PROJECT ACCEPTANCE CARD - Propozycja udziału w projekcie
 * 
 * Pokazuje talentowi nową propozycję udziału w projekcie.
 * Wymaga jasnej akceptacji lub odrzucenia z podaniem powodu.
 * 
 * KLUCZOWE ZASADY:
 * - Jasny komunikat o odpowiedzialności
 * - Szczegóły projektu i roli
 * - Estymowany zakres czasowy
 * - Zobowiązanie do dowiezienia projektu do końca (łącznie z poprawkami)
 */

import { useState } from 'react';
import { TalentProjectAssignment, TalentWithdrawReason } from '../../types/core';
import { Order } from '../../App';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import {
  AlertCircle,
  Calendar,
  CheckCircle,
  Clock,
  Info,
  ListTodo,
  XCircle,
} from 'lucide-react';
import { motion } from 'motion/react';
import { toast } from 'sonner';

type ProjectAcceptanceCardProps = {
  assignment: TalentProjectAssignment;
  order: Order;
  onAccept: (assignmentId: string) => Promise<void>;
  onDecline: (assignmentId: string, reason: TalentWithdrawReason, reasonText: string) => Promise<void>;
};

export function ProjectAcceptanceCard({
  assignment,
  order,
  onAccept,
  onDecline,
}: ProjectAcceptanceCardProps) {
  const [isExpanded, setIsExpanded] = useState(true);
  const [showDeclineModal, setShowDeclineModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Only show for PENDING_TALENT_ACCEPT status
  if (assignment.status !== 'PENDING_TALENT_ACCEPT') {
    return null;
  }

  const handleAccept = async () => {
    setIsSubmitting(true);
    try {
      await onAccept(assignment.id);
      
      toast.success('Projekt zaakceptowany! 🎬', {
        description: `Przyjąłeś odpowiedzialność za rolę ${assignment.role} w projekcie ${assignment.projectName}`,
        duration: 6000,
      });
    } catch (error) {
      console.error('Error accepting project:', error);
      toast.error('Błąd', {
        description: 'Nie udało się zaakceptować projektu. Spróbuj ponownie.'
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6"
      >
        <Card className="border-l-4 border-l-indigo-500 bg-gradient-to-br from-indigo-50 to-blue-50">
          <div className="p-6">
            {/* Header */}
            <div className="flex items-start gap-4 mb-6">
              <div className="w-14 h-14 bg-indigo-500 rounded-full flex items-center justify-center flex-shrink-0">
                <AlertCircle className="w-8 h-8 text-white" />
              </div>
              <div className="flex-1">
                <h2 className="text-2xl font-bold text-gray-900 mb-2">
                  🎬 Nowa propozycja udziału w projekcie
                </h2>
                <p className="text-gray-700">
                  Zostałeś wybrany do udziału w projekcie. Zapoznaj się z szczegółami i zdecyduj, czy możesz przyjąć odpowiedzialność za tę rolę.
                </p>
              </div>
            </div>

            {/* Project Details */}
            <div className="bg-white rounded-xl p-6 mb-6 border border-indigo-200">
              <div className="grid md:grid-cols-2 gap-6">
                {/* Left column */}
                <div className="space-y-4">
                  <div>
                    <p className="text-sm text-gray-500 mb-1">Projekt:</p>
                    <p className="text-lg font-bold text-gray-900">{assignment.projectName}</p>
                    <p className="text-sm text-gray-600 font-mono">#{assignment.orderNumber}</p>
                  </div>

                  <div>
                    <p className="text-sm text-gray-500 mb-1">Twoja rola:</p>
                    <div className="flex items-center gap-2">
                      <p className="text-lg font-bold text-indigo-700">{assignment.role}</p>
                    </div>
                    {assignment.roleDescription && (
                      <p className="text-sm text-gray-700 mt-1">{assignment.roleDescription}</p>
                    )}
                  </div>

                  <div>
                    <p className="text-sm text-gray-500 mb-1">Zakres odpowiedzialności:</p>
                    <div className="flex items-center gap-2 text-gray-700">
                      <ListTodo className="w-4 h-4" />
                      <p className="font-medium">{assignment.assignedTaskIds.length} zadań przypisanych</p>
                    </div>
                  </div>
                </div>

                {/* Right column */}
                <div className="space-y-4">
                  <div>
                    <p className="text-sm text-gray-500 mb-1">Estymowany czas:</p>
                    {assignment.estimatedStartDate && assignment.estimatedEndDate ? (
                      <div className="flex items-center gap-2 text-gray-700">
                        <Calendar className="w-4 h-4" />
                        <p>
                          {new Date(assignment.estimatedStartDate).toLocaleDateString('pl-PL', {
                            day: 'numeric',
                            month: 'long',
                          })}
                          {' '} - {' '}
                          {new Date(assignment.estimatedEndDate).toLocaleDateString('pl-PL', {
                            day: 'numeric',
                            month: 'long',
                            year: 'numeric',
                          })}
                        </p>
                      </div>
                    ) : (
                      <p className="text-gray-500 text-sm">Do ustalenia z kierownikiem produkcji</p>
                    )}
                  </div>

                  {assignment.estimatedHours && (
                    <div>
                      <p className="text-sm text-gray-500 mb-1">Estymowany nakład pracy:</p>
                      <div className="flex items-center gap-2 text-gray-700">
                        <Clock className="w-4 h-4" />
                        <p className="font-medium">{assignment.estimatedHours} godzin</p>
                      </div>
                    </div>
                  )}

                  <div>
                    <p className="text-sm text-gray-500 mb-1">Klient:</p>
                    <p className="text-gray-700">{order.clientName}</p>
                  </div>

                  <div>
                    <p className="text-sm text-gray-500 mb-1">Pakiet:</p>
                    <p className="text-gray-700">{order.packageName}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Responsibility Notice - VERY IMPORTANT */}
            <div className="bg-yellow-50 border-2 border-yellow-300 rounded-xl p-5 mb-6">
              <div className="flex items-start gap-3">
                <Info className="w-6 h-6 text-yellow-700 flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-yellow-900 mb-2">Co oznacza akceptacja projektu?</h4>
                  <ul className="text-sm text-yellow-800 space-y-1.5">
                    <li className="flex items-start gap-2">
                      <CheckCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                      <span>
                        <strong>Zobowiązujesz się dowieźć wszystkie przypisane zadania</strong> w tej roli do końca projektu (łącznie z poprawkami i wersjami dodatkowymi).
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                      <span>
                        <strong>Starsze projekty mają priorytet nad nowymi.</strong> Jeśli masz już aktywne projekty, te będą miały pierwszeństwo w harmonogramie.
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                      <span>
                        <strong>Wycofanie możliwe tylko w wyjątkowych sytuacjach</strong> (choroba, nagłe zdarzenie losowe) za zgodą kierownika produkcji.
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                      <span>
                        <strong>Współpraca z kierownikiem produkcji</strong> – harmonogram i priorytety ustalacie wspólnie, ale odpowiedzialność za dowiezienie zadań jest po Twojej stronie.
                      </span>
                    </li>
                  </ul>
                </div>
              </div>
            </div>

            {/* Action buttons */}
            <div className="flex flex-col sm:flex-row gap-4">
              <Button
                onClick={handleAccept}
                disabled={isSubmitting}
                className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white py-4 text-lg"
              >
                {isSubmitting ? (
                  <>
                    <Clock className="w-5 h-5 mr-2 animate-spin" />
                    Zapisywanie...
                  </>
                ) : (
                  <>
                    <CheckCircle className="w-5 h-5 mr-2" />
                    Akceptuję udział i biorę odpowiedzialność
                  </>
                )}
              </Button>

              <Button
                onClick={() => setShowDeclineModal(true)}
                disabled={isSubmitting}
                variant="outline"
                className="flex-1 border-gray-300 py-4 text-lg"
              >
                <XCircle className="w-5 h-5 mr-2" />
                Odrzucam udział
              </Button>
            </div>

            {/* Additional info */}
            <div className="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
              <div className="flex items-start gap-2">
                <Info className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
                <p className="text-sm text-blue-900">
                  Masz pytania dotyczące projektu lub harmonogramu? Skontaktuj się z kierownikiem produkcji przed podjęciem decyzji.
                </p>
              </div>
            </div>
          </div>
        </Card>
      </motion.div>

      {/* Decline Modal */}
      {showDeclineModal && (
        <DeclineProjectModal
          assignment={assignment}
          onClose={() => setShowDeclineModal(false)}
          onDecline={async (reason, reasonText) => {
            setIsSubmitting(true);
            try {
              await onDecline(assignment.id, reason, reasonText);
              setShowDeclineModal(false);
              
              toast.success('Projekt odrzucony', {
                description: 'Kierownik produkcji został powiadomiony o Twojej decyzji.',
                duration: 4000,
              });
            } catch (error) {
              console.error('Error declining project:', error);
              toast.error('Błąd', {
                description: 'Nie udało się odrzucić projektu. Spróbuj ponownie.'
              });
            } finally {
              setIsSubmitting(false);
            }
          }}
        />
      )}
    </>
  );
}

// ============================================================================
// DECLINE PROJECT MODAL
// ============================================================================

type DeclineProjectModalProps = {
  assignment: TalentProjectAssignment;
  onClose: () => void;
  onDecline: (reason: TalentWithdrawReason, reasonText: string) => Promise<void>;
};

function DeclineProjectModal({
  assignment,
  onClose,
  onDecline,
}: DeclineProjectModalProps) {
  const [selectedReason, setSelectedReason] = useState<TalentWithdrawReason | null>(null);
  const [reasonText, setReasonText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!selectedReason) {
      toast.error('Wybierz powód', {
        description: 'Musisz wybrać powód odrzucenia projektu.'
      });
      return;
    }

    if (selectedReason === 'OTHER' && reasonText.trim().length < 10) {
      toast.error('Opisz powód', {
        description: 'Proszę podać szczegółowy opis (minimum 10 znaków).'
      });
      return;
    }

    setIsSubmitting(true);
    await onDecline(selectedReason, reasonText);
    setIsSubmitting(false);
  };

  const reasons: { value: TalentWithdrawReason; label: string; description: string }[] = [
    {
      value: 'SCHEDULE_CONFLICT',
      label: 'Konflikt terminów',
      description: 'Mam już inne zobowiązania w tym czasie',
    },
    {
      value: 'LACK_COMPETENCE',
      label: 'Brak kompetencji',
      description: 'To nie moja specjalizacja lub nie czuję się kompetentny',
    },
    {
      value: 'ILLNESS_HOSPITALIZATION',
      label: 'Choroba / hospitalizacja',
      description: 'Problemy zdrowotne uniemożliwiające udział',
    },
    {
      value: 'EMERGENCY',
      label: 'Nagłe zdarzenie losowe',
      description: 'Nieprzewidziane okoliczności',
    },
    {
      value: 'OTHER',
      label: 'Inny powód',
      description: 'Opisz poniżej',
    },
  ];

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
      >
        <div className="p-6">
          <h3 className="text-2xl font-bold text-gray-900 mb-2">
            Odrzuć udział w projekcie
          </h3>
          <p className="text-gray-600 mb-6">
            Projekt: <strong>{assignment.projectName}</strong> • Rola: <strong>{assignment.role}</strong>
          </p>

          {/* Reason selection */}
          <div className="space-y-3 mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Dlaczego odrzucasz udział w projekcie? *
            </label>
            {reasons.map((reason) => (
              <button
                key={reason.value}
                onClick={() => setSelectedReason(reason.value)}
                className={`
                  w-full text-left p-4 rounded-lg border-2 transition-all
                  ${selectedReason === reason.value
                    ? 'border-indigo-500 bg-indigo-50'
                    : 'border-gray-200 hover:border-gray-300 bg-white'
                  }
                `}
              >
                <div className="flex items-start gap-3">
                  <div
                    className={`
                      w-5 h-5 rounded-full border-2 flex items-center justify-center mt-0.5 flex-shrink-0
                      ${selectedReason === reason.value
                        ? 'border-indigo-500 bg-indigo-500'
                        : 'border-gray-300'
                      }
                    `}
                  >
                    {selectedReason === reason.value && (
                      <CheckCircle className="w-3 h-3 text-white" />
                    )}
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-gray-900">{reason.label}</p>
                    <p className="text-sm text-gray-600">{reason.description}</p>
                  </div>
                </div>
              </button>
            ))}
          </div>

          {/* Additional notes */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Dodatkowe informacje {selectedReason === 'OTHER' && <span className="text-red-500">*</span>}
            </label>
            <textarea
              value={reasonText}
              onChange={(e) => setReasonText(e.target.value)}
              placeholder="Opisz sytuację (opcjonalnie)..."
              rows={4}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            {selectedReason === 'OTHER' && reasonText.trim().length < 10 && (
              <p className="text-sm text-red-600 mt-1">
                Wymagany szczegółowy opis (minimum 10 znaków)
              </p>
            )}
          </div>

          {/* Info */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
            <div className="flex items-start gap-2">
              <Info className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
              <div className="text-sm text-blue-900">
                <p className="font-medium mb-1">Co się stanie po odrzuceniu?</p>
                <p>
                  Kierownik produkcji zostanie powiadomiony o Twojej decyzji i przyczynie. 
                  System automatycznie wyszuka innego talenta do tej roli.
                </p>
              </div>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex gap-3">
            <Button
              onClick={onClose}
              disabled={isSubmitting}
              variant="outline"
              className="flex-1"
            >
              Anuluj
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={isSubmitting || !selectedReason}
              className="flex-1 bg-red-600 hover:bg-red-700 text-white"
            >
              {isSubmitting ? (
                <>
                  <Clock className="w-5 h-5 mr-2 animate-spin" />
                  Zapisywanie...
                </>
              ) : (
                <>
                  <XCircle className="w-5 h-5 mr-2" />
                  Potwierdź odrzucenie
                </>
              )}
            </Button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
