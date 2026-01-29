import { useState, useEffect } from 'react';
import { X, Play, Trash2, Clock, Calendar, Package, AlertCircle, CheckCircle2, AlertTriangle } from 'lucide-react';
import { OrderWizardDraft } from '../../types/order-wizard-draft';
import { motion, AnimatePresence } from 'motion/react';

interface DraftManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
  userId: string;
  onResumeDraft: (draftId: string) => void;
  onDeleteDraft: (draftId: string) => void;
}

interface DraftWithTimer extends OrderWizardDraft {
  timeRemaining: number; // seconds
  bookingTimeRemaining: number; // seconds
  isExpiringSoon: boolean;
  isBookingExpiringSoon: boolean;
}

export function DraftManagerModal({
  isOpen,
  onClose,
  userId,
  onResumeDraft,
  onDeleteDraft
}: DraftManagerModalProps) {
  const [drafts, setDrafts] = useState<DraftWithTimer[]>([]);
  const [now, setNow] = useState(Date.now());
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<'single' | 'all'>('single');
  const [draftToDelete, setDraftToDelete] = useState<string | null>(null);

  // Load drafts from localStorage
  const loadDrafts = () => {
    const storageKey = `hitro_order_wizard_drafts_${userId}`;
    const stored = localStorage.getItem(storageKey);
    if (!stored) {
      setDrafts([]);
      return;
    }

    const parsedDrafts: OrderWizardDraft[] = JSON.parse(stored);
    
    // Calculate time remaining and add booking info
    const draftsWithTimers: DraftWithTimer[] = parsedDrafts.map(draft => {
      const expiresAt = new Date(draft.expiresAt).getTime();
      const timeRemaining = Math.max(0, Math.floor((expiresAt - now) / 1000));
      
      // Booking expires 10 minutes after last save (when user exits)
      const lastSaved = new Date(draft.lastSavedAt).getTime();
      const bookingExpiresAt = lastSaved + (10 * 60 * 1000); // 10 minutes
      const bookingTimeRemaining = Math.max(0, Math.floor((bookingExpiresAt - now) / 1000));
      
      return {
        ...draft,
        timeRemaining,
        bookingTimeRemaining,
        isExpiringSoon: timeRemaining < 24 * 60 * 60, // Less than 24 hours
        isBookingExpiringSoon: bookingTimeRemaining < 5 * 60 // Less than 5 minutes
      };
    });

    // Sort by last saved (newest first)
    draftsWithTimers.sort((a, b) => 
      new Date(b.lastSavedAt).getTime() - new Date(a.lastSavedAt).getTime()
    );

    setDrafts(draftsWithTimers);
  };

  // Update every second
  useEffect(() => {
    if (!isOpen) return;

    loadDrafts();
    const interval = setInterval(() => {
      setNow(Date.now());
      loadDrafts();
    }, 1000);

    return () => clearInterval(interval);
  }, [isOpen, userId, now]);

  // Format time remaining
  const formatTimeRemaining = (seconds: number) => {
    if (seconds <= 0) return 'Wygasło';
    
    const days = Math.floor(seconds / (24 * 60 * 60));
    const hours = Math.floor((seconds % (24 * 60 * 60)) / (60 * 60));
    const minutes = Math.floor((seconds % (60 * 60)) / 60);
    const secs = seconds % 60;

    if (days > 0) return `${days}d ${hours}h`;
    if (hours > 0) return `${hours}h ${minutes}m`;
    if (minutes > 0) return `${minutes}m ${secs}s`;
    return `${secs}s`;
  };

  const formatLastSaved = (isoDate: string) => {
    const date = new Date(isoDate);
    const diffMs = now - date.getTime();
    const diffMins = Math.floor(diffMs / (60 * 1000));
    const diffHours = Math.floor(diffMs / (60 * 60 * 1000));
    const diffDays = Math.floor(diffMs / (24 * 60 * 60 * 1000));

    if (diffMins < 1) return 'Przed chwilą';
    if (diffMins < 60) return `${diffMins} min temu`;
    if (diffHours < 24) return `${diffHours}h temu`;
    return `${diffDays} dni temu`;
  };

  const handleResume = (draftId: string) => {
    onResumeDraft(draftId);
    onClose();
  };

  const handleDelete = (draftId: string) => {
    setDeleteTarget('single');
    setDraftToDelete(draftId);
    setShowDeleteConfirm(true);
  };

  const handleDeleteAll = () => {
    if (drafts.length === 0) return;
    setDeleteTarget('all');
    setShowDeleteConfirm(true);
  };

  const confirmDelete = () => {
    if (deleteTarget === 'single' && draftToDelete) {
      onDeleteDraft(draftToDelete);
      loadDrafts();
    } else if (deleteTarget === 'all') {
      // Delete all drafts
      drafts.forEach(draft => {
        onDeleteDraft(draft.id);
      });
      loadDrafts();
      onClose();
    }
    setShowDeleteConfirm(false);
    setDraftToDelete(null);
  };

  const getProgressColor = (percentage: number) => {
    if (percentage >= 75) return 'bg-green-500';
    if (percentage >= 50) return 'bg-yellow-500';
    return 'bg-blue-500';
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-4 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-white">
              Niezakończone zamówienia
            </h2>
            <p className="text-sm text-blue-100">
              {drafts.length} {drafts.length === 1 ? 'zamówienie' : 'zamówienia'}
            </p>
          </div>
          <div className="flex items-center gap-2">
            {drafts.length > 0 && (
              <button
                onClick={handleDeleteAll}
                className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg transition-all flex items-center gap-2 text-sm font-medium"
                title="Usuń wszystkie zamówienia"
              >
                <Trash2 className="size-4" />
                Usuń wszystkie
              </button>
            )}
            <button
              onClick={onClose}
              className="text-white hover:bg-white/20 p-2 rounded-lg transition-colors"
            >
              <X className="size-6" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {drafts.length === 0 ? (
            <div className="text-center py-12">
              <Package className="size-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">Brak niezakończonych zamówień</p>
            </div>
          ) : (
            <div className="space-y-4">
              {drafts.map((draft) => (
                <div
                  key={draft.id}
                  className={`border-2 rounded-xl overflow-hidden transition-all ${
                    draft.isExpiringSoon || draft.isBookingExpiringSoon
                      ? 'border-orange-300 bg-orange-50'
                      : 'border-gray-200 bg-white hover:border-blue-300'
                  }`}
                >
                  {/* Draft Header */}
                  <div className="p-4 bg-gray-50 border-b border-gray-200">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <h3 className="font-bold text-gray-900 text-lg">
                          {draft.preview.packageName}
                        </h3>
                        <p className="text-sm text-gray-600">
                          Krok {draft.currentStep}/{draft.totalSteps}: {draft.preview.stepLabel}
                        </p>
                      </div>
                      <div className="text-right text-sm">
                        {draft.preview.deliveryDate && (
                          <div className="flex items-center gap-1 text-gray-600">
                            <Calendar className="size-4" />
                            <span>{draft.preview.deliveryDate}</span>
                          </div>
                        )}
                        {draft.preview.budget && (
                          <div className="font-semibold text-gray-900 mt-1">
                            {draft.preview.budget} {draft.preview.currency}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Progress Bar */}
                    <div className="space-y-1">
                      <div className="flex justify-between text-xs text-gray-600">
                        <span>Postęp</span>
                        <span>{draft.progressPercentage}%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className={`h-2 rounded-full transition-all ${getProgressColor(draft.progressPercentage)}`}
                          style={{ width: `${draft.progressPercentage}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Draft Details */}
                  <div className="p-4">
                    <div className="grid grid-cols-2 gap-4 mb-4">
                      {/* Session Timer */}
                      <div className={`p-3 rounded-lg border-2 ${
                        draft.isExpiringSoon 
                          ? 'bg-orange-50 border-orange-300' 
                          : 'bg-blue-50 border-blue-200'
                      }`}>
                        <div className="flex items-center gap-2 mb-1">
                          <Clock className={`size-4 ${
                            draft.isExpiringSoon ? 'text-orange-600' : 'text-blue-600'
                          }`} />
                          <span className="text-xs font-medium text-gray-700">
                            Czas sesji
                          </span>
                        </div>
                        <div className={`font-bold text-lg ${
                          draft.isExpiringSoon ? 'text-orange-700' : 'text-blue-700'
                        }`}>
                          {formatTimeRemaining(draft.timeRemaining)}
                        </div>
                        <div className="text-xs text-gray-600">
                          Ostatnia edycja: {formatLastSaved(draft.lastSavedAt)}
                        </div>
                      </div>

                      {/* Booking Timer */}
                      <div className={`p-3 rounded-lg border-2 ${
                        draft.bookingTimeRemaining <= 0
                          ? 'bg-gray-50 border-gray-200'
                          : draft.isBookingExpiringSoon
                          ? 'bg-red-50 border-red-300'
                          : 'bg-green-50 border-green-200'
                      }`}>
                        <div className="flex items-center gap-2 mb-1">
                          {draft.bookingTimeRemaining > 0 ? (
                            <CheckCircle2 className={`size-4 ${
                              draft.isBookingExpiringSoon ? 'text-red-600' : 'text-green-600'
                            }`} />
                          ) : (
                            <AlertCircle className="size-4 text-gray-400" />
                          )}
                          <span className="text-xs font-medium text-gray-700">
                            Booking
                          </span>
                        </div>
                        <div className={`font-bold text-lg ${
                          draft.bookingTimeRemaining <= 0
                            ? 'text-gray-400'
                            : draft.isBookingExpiringSoon
                            ? 'text-red-700'
                            : 'text-green-700'
                        }`}>
                          {draft.bookingTimeRemaining > 0 
                            ? formatTimeRemaining(draft.bookingTimeRemaining)
                            : 'Zwolniony'
                          }
                        </div>
                        <div className="text-xs text-gray-600">
                          {draft.bookingTimeRemaining > 0 
                            ? 'Aktywna rezerwacja'
                            : 'Brak rezerwacji'
                          }
                        </div>
                      </div>
                    </div>

                    {/* Warning Messages */}
                    {draft.isBookingExpiringSoon && draft.bookingTimeRemaining > 0 && (
                      <div className="mb-4 p-3 bg-red-50 border-2 border-red-200 rounded-lg flex items-start gap-2">
                        <AlertCircle className="size-5 text-red-600 flex-shrink-0 mt-0.5" />
                        <div>
                          <p className="text-sm font-medium text-red-900">
                            Rezerwacja wkrótce wygaśnie!
                          </p>
                          <p className="text-xs text-red-700">
                            Wróć do zamówienia, aby zachować booking lub zostanie zwolniony.
                          </p>
                        </div>
                      </div>
                    )}

                    {draft.bookingTimeRemaining <= 0 && (
                      <div className="mb-4 p-3 bg-gray-50 border-2 border-gray-200 rounded-lg flex items-start gap-2">
                        <AlertCircle className="size-5 text-gray-400 flex-shrink-0 mt-0.5" />
                        <div>
                          <p className="text-sm font-medium text-gray-700">
                            Rezerwacja została zwolniona
                          </p>
                          <p className="text-xs text-gray-600">
                            Booking był nieaktywny przez 10 minut i został udostępniony innym.
                          </p>
                        </div>
                      </div>
                    )}

                    {/* Actions */}
                    <div className="flex gap-3">
                      <button
                        onClick={() => handleResume(draft.id)}
                        className="flex-1 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-lg font-semibold transition-all flex items-center justify-center gap-2"
                      >
                        <Play className="size-4" />
                        Kontynuuj
                      </button>
                      <button
                        onClick={() => handleDelete(draft.id)}
                        className="px-4 py-2.5 bg-white hover:bg-red-50 border-2 border-gray-200 hover:border-red-300 text-gray-600 hover:text-red-600 rounded-lg transition-all flex items-center gap-2"
                      >
                        <Trash2 className="size-4" />
                        Usuń
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="bg-gray-50 px-6 py-4 border-t border-gray-200">
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <AlertCircle className="size-4" />
            <span>
              Bookings są automatycznie zwalniane po 10 minutach nieaktywności.
              Zamówienia wygasają po 30 dniach.
            </span>
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {showDeleteConfirm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[60] flex items-center justify-center p-4"
            onClick={() => setShowDeleteConfirm(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden"
            >
              {/* Header */}
              <div className="bg-gradient-to-r from-red-500 to-red-600 p-6 text-white">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
                    <AlertTriangle className="size-7" />
                  </div>
                  <h3 className="text-2xl">
                    {deleteTarget === 'all' ? 'Usuń wszystkie?' : 'Usuń zamówienie?'}
                  </h3>
                </div>
                <p className="text-red-100 text-sm">
                  {deleteTarget === 'all' 
                    ? `Zamierzasz usunąć ${drafts.length} ${drafts.length === 1 ? 'zamówienie' : drafts.length < 5 ? 'zamówienia' : 'zamówień'}`
                    : 'To działanie jest nieodwracalne'
                  }
                </p>
              </div>

              {/* Content */}
              <div className="p-6 space-y-4">
                <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                  <p className="text-gray-700 text-sm leading-relaxed">
                    <strong>⚠️ To działanie:</strong>
                  </p>
                  <ul className="mt-2 space-y-1 text-sm text-gray-600">
                    <li className="flex items-start gap-2">
                      <span className="text-red-500">•</span>
                      <span>Usunie {deleteTarget === 'all' ? 'wszystkie niezakończone zamówienia' : 'niezakończone zamówienie'}</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-red-500">•</span>
                      <span>Zwolni {deleteTarget === 'all' ? 'wszystkie zarezerwowane' : 'zarezerwowane'} bookings</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-red-500">•</span>
                      <span><strong>NIE MOŻE</strong> być cofnięte</span>
                    </li>
                  </ul>
                </div>

                <p className="text-sm text-gray-500 text-center">
                  Czy na pewno chcesz kontynuować?
                </p>

                {/* Actions */}
                <div className="flex gap-3">
                  <button
                    onClick={() => setShowDeleteConfirm(false)}
                    className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 px-6 py-3 rounded-lg font-medium transition-all"
                  >
                    Anuluj
                  </button>
                  
                  <button
                    onClick={confirmDelete}
                    className="flex-1 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white px-6 py-3 rounded-lg font-semibold transition-all shadow-lg flex items-center justify-center gap-2"
                  >
                    <Trash2 className="size-5" />
                    {deleteTarget === 'all' ? `Usuń ${drafts.length}` : 'Usuń'}
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}