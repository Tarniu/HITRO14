/**
 * WITHDRAW REQUEST REVIEW MODAL - Rozpatrywanie prośby o wycofanie
 * 
 * Umożliwia Production Managerowi zatwierdzenie lub odrzucenie
 * prośby talenta o wycofanie się z projektu.
 * 
 * ZASADY:
 * - PM widzi szczegóły prośby (powód, opis, zadania)
 * - Może zatwierdzić (z przypisaniem zastępstwa) lub odrzucić (z uzasadnieniem)
 * - Ton: fair, wspierający, ale chroniący projekt
 */

import { useState } from 'react';
import { TalentProjectAssignment, TalentWithdrawReason } from '../../types/core';
import { Order } from '../../App';
import { Button } from '../ui/button';
import {
  AlertCircle,
  CheckCircle,
  Clock,
  Info,
  ListTodo,
  XCircle,
  UserPlus,
} from 'lucide-react';
import { motion } from 'motion/react';
import { toast } from 'sonner';

type WithdrawRequestReviewModalProps = {
  isOpen: boolean;
  assignment: TalentProjectAssignment;
  order: Order;
  onClose: () => void;
  onApprove: (assignmentId: string, replacementNotes: string) => Promise<void>;
  onReject: (assignmentId: string, rejectionReason: string) => Promise<void>;
};

export function WithdrawRequestReviewModal({
  isOpen,
  assignment,
  order,
  onClose,
  onApprove,
  onReject,
}: WithdrawRequestReviewModalProps) {
  const [decision, setDecision] = useState<'approve' | 'reject' | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [replacementNotes, setReplacementNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen || assignment.status !== 'WITHDRAW_REQUESTED') return null;

  const handleSubmit = async () => {
    if (decision === 'reject' && rejectionReason.trim().length < 20) {
      toast.error('Opisz powód odrzucenia', {
        description: 'Podaj szczegółowe uzasadnienie (minimum 20 znaków).'
      });
      return;
    }

    if (decision === 'approve' && replacementNotes.trim().length < 10) {
      toast.error('Opisz plan zastępstwa', {
        description: 'Podaj plan znalezienia zastępstwa (minimum 10 znaków).'
      });
      return;
    }

    setIsSubmitting(true);
    try {
      if (decision === 'approve') {
        await onApprove(assignment.id, replacementNotes);
        toast.success('Wycofanie zatwierdzone', {
          description: `Talent ${assignment.talentName} został zwolniony z projektu. Przypisz teraz zastępstwo.`,
          duration: 6000,
        });
      } else if (decision === 'reject') {
        await onReject(assignment.id, rejectionReason);
        toast.success('Prośba odrzucona', {
          description: `${assignment.talentName} otrzymał powiadomienie z uzasadnieniem.`,
          duration: 6000,
        });
      }
      onClose();
    } catch (error) {
      console.error('Error processing withdrawal request:', error);
      toast.error('Błąd', {
        description: 'Nie udało się przetworzyć prośby. Spróbuj ponownie.'
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const reasonLabels: Record<TalentWithdrawReason, string> = {
    ILLNESS_HOSPITALIZATION: '🏥 Nagła choroba / hospitalizacja',
    EMERGENCY: '🚨 Poważne zdarzenie losowe',
    SCHEDULE_CONFLICT: '📅 Konflikt terminów',
    LACK_COMPETENCE: '🎓 Brak kompetencji',
    OTHER: '💬 Inny powód',
  };

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white rounded-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl"
      >
        <div className="p-6">
          {/* Header */}
          <div className="flex items-start gap-4 mb-6">
            <div className="w-12 h-12 bg-orange-500 rounded-full flex items-center justify-center flex-shrink-0">
              <AlertCircle className="w-6 h-6 text-white" />
            </div>
            <div className="flex-1">
              <h3 className="text-2xl font-bold text-gray-900 mb-2">
                Prośba o wycofanie z projektu
              </h3>
              <p className="text-gray-600">
                <strong>{assignment.talentName}</strong> prosi o wycofanie z roli <strong>{assignment.role}</strong>
                {' '}w projekcie <strong>{assignment.projectName}</strong>
              </p>
            </div>
          </div>

          {/* Request details */}
          <div className="bg-orange-50 border border-orange-200 rounded-xl p-5 mb-6">
            <h4 className="font-bold text-orange-900 mb-3">Szczegóły prośby:</h4>
            
            <div className="space-y-3">
              <div>
                <p className="text-sm text-orange-700 font-medium mb-1">Powód:</p>
                <p className="text-orange-900">
                  {assignment.withdrawReason && reasonLabels[assignment.withdrawReason]}
                </p>
              </div>

              <div>
                <p className="text-sm text-orange-700 font-medium mb-1">Opis sytuacji:</p>
                <div className="bg-white rounded-lg p-4 border border-orange-200">
                  <p className="text-gray-900 whitespace-pre-wrap">
                    {assignment.withdrawReasonText || 'Brak dodatkowego opisu'}
                  </p>
                </div>
              </div>

              <div>
                <p className="text-sm text-orange-700 font-medium mb-1">Data zgłoszenia:</p>
                <p className="text-orange-900">
                  {assignment.withdrawRequestedAt && new Date(assignment.withdrawRequestedAt).toLocaleString('pl-PL', {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </p>
              </div>
            </div>
          </div>

          {/* Project impact */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-5 mb-6">
            <div className="flex items-start gap-2 mb-3">
              <Info className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
              <h4 className="font-bold text-blue-900">Wpływ na projekt:</h4>
            </div>
            
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-blue-700 font-medium mb-1">Zadania do przekazania:</p>
                <p className="text-2xl font-bold text-blue-900">{assignment.assignedTaskIds.length}</p>
                {assignment.completedTasksCount !== undefined && assignment.totalTasksCount !== undefined && (
                  <p className="text-sm text-blue-700 mt-1">
                    Ukończonych: {assignment.completedTasksCount} / {assignment.totalTasksCount}
                    {' '}
                    ({Math.round((assignment.completedTasksCount / assignment.totalTasksCount) * 100)}%)
                  </p>
                )}
              </div>

              <div>
                <p className="text-sm text-blue-700 font-medium mb-1">Zadania po terminie:</p>
                <p className={`text-2xl font-bold ${assignment.hasOverdueTasks ? 'text-red-600' : 'text-green-600'}`}>
                  {assignment.overdueTasksCount || 0}
                </p>
                {assignment.hasOverdueTasks && (
                  <p className="text-sm text-red-700 mt-1">⚠️ Wymaga natychmiastowej uwagi</p>
                )}
              </div>
            </div>
          </div>

          {/* Decision section */}
          {!decision && (
            <div className="mb-6">
              <h4 className="font-bold text-gray-900 mb-4">Wybierz decyzję:</h4>
              <div className="grid md:grid-cols-2 gap-4">
                {/* Approve option */}
                <button
                  onClick={() => setDecision('approve')}
                  className="p-5 border-2 border-green-300 bg-green-50 rounded-xl hover:bg-green-100 transition-all text-left"
                >
                  <div className="flex items-start gap-3">
                    <CheckCircle className="w-6 h-6 text-green-600 flex-shrink-0" />
                    <div>
                      <p className="font-bold text-green-900 mb-1">Zatwierdź wycofanie</p>
                      <p className="text-sm text-green-700">
                        Zwolnij talenta z projektu i przypisz zastępstwo
                      </p>
                    </div>
                  </div>
                </button>

                {/* Reject option */}
                <button
                  onClick={() => setDecision('reject')}
                  className="p-5 border-2 border-red-300 bg-red-50 rounded-xl hover:bg-red-100 transition-all text-left"
                >
                  <div className="flex items-start gap-3">
                    <XCircle className="w-6 h-6 text-red-600 flex-shrink-0" />
                    <div>
                      <p className="font-bold text-red-900 mb-1">Odrzuć prośbę</p>
                      <p className="text-sm text-red-700">
                        Talent musi dokończyć projekt (z możliwym wsparciem)
                      </p>
                    </div>
                  </div>
                </button>
              </div>
            </div>
          )}

          {/* Approval form */}
          {decision === 'approve' && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-green-50 border border-green-200 rounded-xl p-5 mb-6"
            >
              <h4 className="font-bold text-green-900 mb-3 flex items-center gap-2">
                <UserPlus className="w-5 h-5" />
                Plan zastępstwa:
              </h4>
              <textarea
                value={replacementNotes}
                onChange={(e) => setReplacementNotes(e.target.value)}
                placeholder="Opisz plan znalezienia zastępstwa (np. 'Przypisać Kowalskiego z dostępnością od przyszłego tygodnia' lub 'Rozpocząć automatyczne wyszukiwanie zastępstwa')..."
                rows={4}
                className="w-full px-4 py-3 border border-green-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 resize-none"
              />
              <p className={`text-sm mt-2 ${replacementNotes.trim().length < 10 ? 'text-red-600' : 'text-green-600'}`}>
                {replacementNotes.trim().length < 10 
                  ? `Wymagane minimum 10 znaków (masz: ${replacementNotes.trim().length})`
                  : `✓ Plan opisany (${replacementNotes.trim().length} znaków)`
                }
              </p>
            </motion.div>
          )}

          {/* Rejection form */}
          {decision === 'reject' && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-red-50 border border-red-200 rounded-xl p-5 mb-6"
            >
              <h4 className="font-bold text-red-900 mb-3">
                Uzasadnienie odrzucenia <span className="text-red-600">*</span>
              </h4>
              <p className="text-sm text-red-700 mb-3">
                Talent otrzyma to wyjaśnienie. Bądź konkretny i fair – wyjaśnij dlaczego projekt potrzebuje jego udziału
                i jakie możliwe jest wsparcie.
              </p>
              <textarea
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                placeholder="Np. 'Projekt jest w krytycznej fazie montażu i znalezienie zastępstwa spowodowałoby 2-tygodniowe opóźnienie. Czy możemy zorganizować wsparcie dodatkowego montażysty do pomocy?'..."
                rows={5}
                className="w-full px-4 py-3 border border-red-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 resize-none"
              />
              <p className={`text-sm mt-2 ${rejectionReason.trim().length < 20 ? 'text-red-600' : 'text-green-600'}`}>
                {rejectionReason.trim().length < 20 
                  ? `Wymagane minimum 20 znaków (masz: ${rejectionReason.trim().length})`
                  : `✓ Uzasadnienie wystarczające (${rejectionReason.trim().length} znaków)`
                }
              </p>
            </motion.div>
          )}

          {/* Action buttons */}
          <div className="flex gap-3">
            <Button
              onClick={() => {
                setDecision(null);
                setRejectionReason('');
                setReplacementNotes('');
                onClose();
              }}
              disabled={isSubmitting}
              variant="outline"
              className="flex-1"
            >
              Anuluj
            </Button>

            {decision && (
              <Button
                onClick={handleSubmit}
                disabled={
                  isSubmitting || 
                  (decision === 'reject' && rejectionReason.trim().length < 20) ||
                  (decision === 'approve' && replacementNotes.trim().length < 10)
                }
                className={`flex-1 ${
                  decision === 'approve' 
                    ? 'bg-green-600 hover:bg-green-700' 
                    : 'bg-red-600 hover:bg-red-700'
                } text-white`}
              >
                {isSubmitting ? (
                  <>
                    <Clock className="w-5 h-5 mr-2 animate-spin" />
                    Zapisywanie...
                  </>
                ) : decision === 'approve' ? (
                  <>
                    <CheckCircle className="w-5 h-5 mr-2" />
                    Zatwierdź wycofanie
                  </>
                ) : (
                  <>
                    <XCircle className="w-5 h-5 mr-2" />
                    Odrzuć prośbę
                  </>
                )}
              </Button>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
