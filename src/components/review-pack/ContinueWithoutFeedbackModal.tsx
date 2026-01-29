/**
 * CONTINUE WITHOUT FEEDBACK MODAL - PM Decision
 * 
 * Pozwala PM podjąć decyzję o kontynuacji mimo braku pełnego feedbacku:
 * A) Czekamy (pokazuje nową ETA)
 * B) Idziemy dalej na bazie obecnych uwag
 * C) Idziemy dalej w trybie Assumptions (PM wpisuje założenia)
 */

import { useState } from 'react';
import { ReviewPack, User } from '../../types/core';
import { X, AlertTriangle, CheckCircle, FileText, Clock } from 'lucide-react';
import { Button } from '../ui/button';
import { continueWithoutFullFeedback } from '../../services/reviewPackService';
import { toast } from 'sonner';

type ContinueWithoutFeedbackModalProps = {
  reviewPack: ReviewPack;
  currentUser: User;
  onClose: () => void;
  onDecision: (updatedPack: ReviewPack, decision: 'WAIT' | 'WITH_CURRENT' | 'WITH_ASSUMPTIONS') => void;
};

export function ContinueWithoutFeedbackModal({
  reviewPack,
  currentUser,
  onClose,
  onDecision
}: ContinueWithoutFeedbackModalProps) {
  const [selectedOption, setSelectedOption] = useState<'WAIT' | 'WITH_CURRENT' | 'WITH_ASSUMPTIONS' | null>(null);
  const [assumptions, setAssumptions] = useState('');
  const [waitDays, setWaitDays] = useState(2);

  const handleDecision = () => {
    if (!selectedOption) return;

    if (selectedOption === 'WAIT') {
      toast.info('⏱️ Czekamy na feedback', {
        description: `Nowa ETA: ${new Date(Date.now() + waitDays * 24 * 60 * 60 * 1000).toLocaleDateString('pl-PL')}`,
      });
      onDecision(reviewPack, 'WAIT');
      onClose();
      return;
    }

    if (selectedOption === 'WITH_ASSUMPTIONS' && !assumptions.trim()) {
      toast.error('Wpisz założenia przed kontynuacją');
      return;
    }

    const mode = selectedOption === 'WITH_CURRENT' ? 'WITH_CURRENT_FEEDBACK' : 'WITH_ASSUMPTIONS';
    const updated = continueWithoutFullFeedback(
      reviewPack,
      currentUser.id,
      currentUser.name,
      mode,
      selectedOption === 'WITH_ASSUMPTIONS' ? assumptions : undefined
    );

    onDecision(updated, selectedOption);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="p-6 border-b border-gray-200 bg-orange-50">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-3 flex-1">
              <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center flex-shrink-0">
                <AlertTriangle className="w-6 h-6 text-orange-600" />
              </div>
              <div>
                <h2 className="text-xl text-gray-900 mb-1">
                  Kontynuować mimo braku pełnego feedbacku?
                </h2>
                <p className="text-sm text-gray-600">
                  Review Pack: "{reviewPack.title}"
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-orange-100 rounded-lg transition-colors"
            >
              <X className="w-6 h-6 text-gray-600" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          <div className="mb-6">
            <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
              <p className="text-sm text-yellow-900">
                <strong>Sytuacja:</strong> Klient nie odpowiedział w wyznaczonym terminie. 
                Projekt jest obecnie opóźniony. Musisz podjąć decyzję.
              </p>
            </div>
          </div>

          <div className="space-y-4">
            {/* Option A: Wait */}
            <div
              onClick={() => setSelectedOption('WAIT')}
              className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${
                selectedOption === 'WAIT'
                  ? 'border-blue-500 bg-blue-50'
                  : 'border-gray-200 hover:border-blue-300'
              }`}
            >
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0 mt-1">
                  <Clock className="w-5 h-5 text-blue-600" />
                </div>
                <div className="flex-1">
                  <h3 className="font-medium text-gray-900 mb-1">
                    A) Czekamy dalej
                  </h3>
                  <p className="text-sm text-gray-600 mb-3">
                    Dajemy klientowi więcej czasu. Projekt będzie dalej opóźniony.
                  </p>
                  
                  {selectedOption === 'WAIT' && (
                    <div className="mt-3 p-3 bg-white rounded border border-blue-200">
                      <label className="text-sm font-medium text-gray-900 block mb-2">
                        Ile dni dodatkowego czasu?
                      </label>
                      <input
                        type="number"
                        value={waitDays}
                        onChange={(e) => setWaitDays(Number(e.target.value))}
                        min={1}
                        max={7}
                        className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      />
                      <p className="text-xs text-gray-500 mt-2">
                        Nowa ETA: {new Date(Date.now() + waitDays * 24 * 60 * 60 * 1000).toLocaleDateString('pl-PL')}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Option B: With Current Feedback */}
            <div
              onClick={() => setSelectedOption('WITH_CURRENT')}
              className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${
                selectedOption === 'WITH_CURRENT'
                  ? 'border-green-500 bg-green-50'
                  : 'border-gray-200 hover:border-green-300'
              }`}
            >
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0 mt-1">
                  <CheckCircle className="w-5 h-5 text-green-600" />
                </div>
                <div className="flex-1">
                  <h3 className="font-medium text-gray-900 mb-1">
                    B) Idziemy dalej z obecnymi uwagami
                  </h3>
                  <p className="text-sm text-gray-600 mb-3">
                    Kontynuujemy na bazie feedbacku który już mamy. 
                    Jeśli klient później zgłosi dodatkowe uwagi, będą traktowane jako scope change.
                  </p>
                  
                  {reviewPack.comments.length > 0 && (
                    <div className="mt-3 p-3 bg-white rounded border border-green-200">
                      <p className="text-xs font-medium text-gray-900 mb-2">
                        Otrzymane komentarze ({reviewPack.comments.length}):
                      </p>
                      <div className="space-y-1 max-h-32 overflow-y-auto">
                        {reviewPack.comments.map((comment) => (
                          <p key={comment.id} className="text-xs text-gray-600">
                            • {comment.text}
                          </p>
                        ))}
                      </div>
                    </div>
                  )}
                  
                  {reviewPack.comments.length === 0 && selectedOption === 'WITH_CURRENT' && (
                    <div className="mt-3 p-3 bg-yellow-50 rounded border border-yellow-200">
                      <p className="text-xs text-yellow-800">
                        ⚠️ Uwaga: Nie ma żadnych komentarzy. Rozważ opcję C (z założeniami PM).
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Option C: With Assumptions */}
            <div
              onClick={() => setSelectedOption('WITH_ASSUMPTIONS')}
              className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${
                selectedOption === 'WITH_ASSUMPTIONS'
                  ? 'border-purple-500 bg-purple-50'
                  : 'border-gray-200 hover:border-purple-300'
              }`}
            >
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-purple-100 flex items-center justify-center flex-shrink-0 mt-1">
                  <FileText className="w-5 h-5 text-purple-600" />
                </div>
                <div className="flex-1">
                  <h3 className="font-medium text-gray-900 mb-1">
                    C) Idziemy dalej z założeniami PM
                  </h3>
                  <p className="text-sm text-gray-600 mb-3">
                    PM definiuje założenia i decyzje które zostaną podjęte w imieniu klienta. 
                    Wszystko będzie zapisane w audit trail.
                  </p>
                  
                  {selectedOption === 'WITH_ASSUMPTIONS' && (
                    <div className="mt-3 space-y-3">
                      <div>
                        <label className="text-sm font-medium text-gray-900 block mb-2">
                          Wpisz założenia (będzie widoczne w audit trail):
                        </label>
                        <textarea
                          value={assumptions}
                          onChange={(e) => setAssumptions(e.target.value)}
                          placeholder="Np: &#10;- Ton wideo: profesjonalny, ale z lekkim humorem&#10;- Kolorystyka: zgodna z brand guideline klienta&#10;- Długość: trzymamy się 90 sekund&#10;- Call to action: używamy propozycji z briefu"
                          className="w-full p-3 border border-purple-300 rounded-lg text-sm resize-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                          rows={6}
                        />
                      </div>
                      <div className="p-3 bg-white rounded border border-purple-200">
                        <p className="text-xs text-purple-900 font-medium mb-1">
                          📝 Co się stanie:
                        </p>
                        <ul className="text-xs text-purple-800 space-y-1">
                          <li>• Założenia będą zapisane w historii decyzji</li>
                          <li>• Klient otrzyma powiadomienie o decyzji</li>
                          <li>• Późniejsze zmiany = scope change (dodatkowe koszty)</li>
                          <li>• Audit trail zachowuje transparentność</li>
                        </ul>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-gray-200 bg-gray-50">
          <div className="flex items-center justify-between gap-4">
            <p className="text-sm text-gray-600">
              {selectedOption ? '✓ Wybrano opcję' : 'Wybierz jedną z opcji powyżej'}
            </p>
            <div className="flex items-center gap-3">
              <Button
                variant="outline"
                onClick={onClose}
              >
                Anuluj
              </Button>
              <Button
                onClick={handleDecision}
                disabled={!selectedOption || (selectedOption === 'WITH_ASSUMPTIONS' && !assumptions.trim())}
                className="bg-purple-600 hover:bg-purple-700"
              >
                Potwierdź decyzję
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
