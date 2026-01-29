/**
 * WITHDRAW FROM PROJECT MODAL - Prośba o wycofanie z projektu
 * 
 * Umożliwia talentowi zgłoszenie prośby o wycofanie z projektu
 * w wyjątkowych sytuacjach (choroba, wypadek, zdarzenie losowe).
 * 
 * ZASADY:
 * - Tylko dla statusu ACCEPTED (talent już przyjął odpowiedzialność)
 * - Wymagany WAŻNY powód (choroba, losowe zdarzenie)
 * - Decyzja należy do PM (może zatwierdzić lub odrzucić)
 * - Ton: serio, ale fair – rozumiemy że życie bywa nieprzewidywalne
 */

import { useState } from 'react';
import { TalentProjectAssignment, TalentWithdrawReason } from '../../types/core';
import { Button } from '../ui/button';
import {
  AlertCircle,
  CheckCircle,
  Clock,
  Info,
  XCircle,
} from 'lucide-react';
import { motion } from 'motion/react';
import { toast } from 'sonner';

type WithdrawFromProjectModalProps = {
  isOpen: boolean;
  assignment: TalentProjectAssignment;
  onClose: () => void;
  onWithdraw: (assignmentId: string, reason: TalentWithdrawReason, reasonText: string) => Promise<void>;
};

export function WithdrawFromProjectModal({
  isOpen,
  assignment,
  onClose,
  onWithdraw,
}: WithdrawFromProjectModalProps) {
  const [selectedReason, setSelectedReason] = useState<TalentWithdrawReason | null>(null);
  const [reasonText, setReasonText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async () => {
    if (!selectedReason) {
      toast.error('Wybierz powód', {
        description: 'Musisz wybrać powód wycofania z projektu.'
      });
      return;
    }

    if (reasonText.trim().length < 20) {
      toast.error('Opisz sytuację', {
        description: 'Proszę podać szczegółowy opis sytuacji (minimum 20 znaków).'
      });
      return;
    }

    setIsSubmitting(true);
    try {
      await onWithdraw(assignment.id, selectedReason, reasonText);
      
      toast.success('Prośba wysłana do kierownika produkcji', {
        description: 'Kierownik produkcji rozpatrzy Twoją prośbę i podejmie decyzję.',
        duration: 6000,
      });
      
      onClose();
    } catch (error) {
      console.error('Error requesting withdrawal:', error);
      toast.error('Błąd', {
        description: 'Nie udało się wysłać prośby. Spróbuj ponownie.'
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Only serious reasons for withdrawal after acceptance
  const reasons: { value: TalentWithdrawReason; label: string; description: string }[] = [
    {
      value: 'ILLNESS_HOSPITALIZATION',
      label: '🏥 Nagła choroba / hospitalizacja',
      description: 'Poważne problemy zdrowotne wymagające leczenia',
    },
    {
      value: 'EMERGENCY',
      label: '🚨 Poważne zdarzenie losowe',
      description: 'Wypadek, nagła sytuacja rodzinna lub inne poważne zdarzenie',
    },
    {
      value: 'OTHER',
      label: 'Inne (opisz szczegółowo)',
      description: 'Inna poważna sytuacja uniemożliwiająca kontynuację',
    },
  ];

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl"
      >
        <div className="p-6">
          {/* Header */}
          <div className="flex items-start gap-4 mb-6">
            <div className="w-12 h-12 bg-orange-500 rounded-full flex items-center justify-center flex-shrink-0">
              <AlertCircle className="w-6 h-6 text-white" />
            </div>
            <div className="flex-1">
              <h3 className="text-2xl font-bold text-gray-900 mb-2">
                Zgłoś, że nie możesz dokończyć projektu
              </h3>
              <p className="text-gray-600">
                Projekt: <strong>{assignment.projectName}</strong> • Rola: <strong>{assignment.role}</strong>
              </p>
            </div>
          </div>

          {/* Warning box */}
          <div className="bg-orange-50 border-2 border-orange-300 rounded-xl p-5 mb-6">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-6 h-6 text-orange-700 flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="font-bold text-orange-900 mb-2">Ważne informacje</h4>
                <ul className="text-sm text-orange-800 space-y-1.5">
                  <li className="flex items-start gap-2">
                    <span className="text-orange-700 font-bold">•</span>
                    <span>
                      Wycofanie się z projektu oznacza <strong>przekazanie odpowiedzialności innemu talentowi</strong>.
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-orange-700 font-bold">•</span>
                    <span>
                      Używaj tej opcji <strong>TYLKO w wyjątkowych sytuacjach</strong> (choroba, wypadek, poważne zdarzenie losowe).
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-orange-700 font-bold">•</span>
                    <span>
                      Kierownik produkcji rozpatrzy Twoją prośbę i może ją <strong>zatwierdzić lub odrzucić</strong> w zależności od sytuacji projektu.
                    </span>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          {/* Reason selection */}
          <div className="space-y-3 mb-6">
            <label className="block font-medium text-gray-900 mb-3">
              Dlaczego nie możesz dokończyć projektu? *
            </label>
            {reasons.map((reason) => (
              <button
                key={reason.value}
                onClick={() => setSelectedReason(reason.value)}
                className={`
                  w-full text-left p-4 rounded-lg border-2 transition-all
                  ${selectedReason === reason.value
                    ? 'border-orange-500 bg-orange-50'
                    : 'border-gray-200 hover:border-gray-300 bg-white'
                  }
                `}
              >
                <div className="flex items-start gap-3">
                  <div
                    className={`
                      w-5 h-5 rounded-full border-2 flex items-center justify-center mt-0.5 flex-shrink-0
                      ${selectedReason === reason.value
                        ? 'border-orange-500 bg-orange-500'
                        : 'border-gray-300'
                      }
                    `}
                  >
                    {selectedReason === reason.value && (
                      <div className="w-2.5 h-2.5 bg-white rounded-full" />
                    )}
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-gray-900 mb-1">{reason.label}</p>
                    <p className="text-sm text-gray-600">{reason.description}</p>
                  </div>
                </div>
              </button>
            ))}
          </div>

          {/* Detailed description - REQUIRED */}
          <div className="mb-6">
            <label className="block font-medium text-gray-900 mb-2">
              Szczegółowy opis sytuacji <span className="text-red-500">*</span>
            </label>
            <textarea
              value={reasonText}
              onChange={(e) => setReasonText(e.target.value)}
              placeholder="Opisz dokładnie, co się stało i dlaczego nie możesz kontynuować pracy nad projektem. Im więcej szczegółów, tym łatwiej będzie kierownikowi produkcji podjąć decyzję..."
              rows={6}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 resize-none"
            />
            <div className="flex items-center justify-between mt-2">
              <p className={`text-sm ${reasonText.trim().length < 20 ? 'text-red-600' : 'text-green-600'}`}>
                {reasonText.trim().length < 20 
                  ? `Wymagane minimum 20 znaków (masz: ${reasonText.trim().length})`
                  : `✓ Opis wystarczająco szczegółowy (${reasonText.trim().length} znaków)`
                }
              </p>
            </div>
          </div>

          {/* Project status info */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
            <div className="flex items-start gap-2">
              <Info className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
              <div className="text-sm text-blue-900">
                <p className="font-medium mb-2">Twoje zadania w projekcie:</p>
                <div className="space-y-1">
                  <p>• Przypisanych zadań: <strong>{assignment.assignedTaskIds.length}</strong></p>
                  {assignment.completedTasksCount !== undefined && assignment.totalTasksCount !== undefined && (
                    <p>
                      • Ukończonych: <strong>{assignment.completedTasksCount} z {assignment.totalTasksCount}</strong>
                      {' '}
                      ({Math.round((assignment.completedTasksCount / assignment.totalTasksCount) * 100)}%)
                    </p>
                  )}
                  {assignment.hasOverdueTasks && (
                    <p className="text-red-700 font-medium">• ⚠️ Zadania po terminie: {assignment.overdueTasksCount}</p>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* What happens next */}
          <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 mb-6">
            <h4 className="font-medium text-gray-900 mb-2">Co się stanie po wysłaniu prośby?</h4>
            <ol className="text-sm text-gray-700 space-y-2">
              <li className="flex items-start gap-2">
                <span className="font-bold text-indigo-600">1.</span>
                <span>Kierownik produkcji otrzyma powiadomienie i rozpatrzy Twoją prośbę.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="font-bold text-indigo-600">2.</span>
                <span>PM może zatwierdzić wycofanie (i przypisać zastępstwo) lub odrzucić prośbę z uzasadnieniem.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="font-bold text-indigo-600">3.</span>
                <span>Otrzymasz powiadomienie o decyzji. W przypadku odrzucenia, PM zaproponuje wsparcie lub alternatywne rozwiązanie.</span>
              </li>
            </ol>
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
              disabled={isSubmitting || !selectedReason || reasonText.trim().length < 20}
              className="flex-1 bg-orange-600 hover:bg-orange-700 text-white"
            >
              {isSubmitting ? (
                <>
                  <Clock className="w-5 h-5 mr-2 animate-spin" />
                  Wysyłanie...
                </>
              ) : (
                <>
                  <AlertCircle className="w-5 h-5 mr-2" />
                  Wyślij prośbę do kierownika produkcji
                </>
              )}
            </Button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
