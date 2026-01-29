import { FileText, Play, Trash2, List, X, Clock, Shield, Info } from 'lucide-react';
import { DraftRecoveryBannerData } from '../../types/order-wizard-draft';
import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { toast } from 'sonner';

interface DraftRecoveryBannerProps {
  data: DraftRecoveryBannerData;
  onResume: (draftId: string) => void;
  onDelete: (draftId: string) => void;
  onViewAll: () => void;
  onDismiss: () => void;
  onExtendTimer?: (draftId: string) => boolean; // Returns true if successfully extended
  position?: 'TOP' | 'BOTTOM' | 'FLOATING';
  totalDraftsCount?: number; // Total number of unfinished drafts
}

export function DraftRecoveryBanner({
  data,
  onResume,
  onDelete,
  onViewAll,
  onDismiss,
  onExtendTimer,
  position = 'TOP',
  totalDraftsCount
}: DraftRecoveryBannerProps) {
  if (!data.show) return null;

  const { draft, message, details, timeAgo, expiresIn } = data;
  
  // Booking Timer State
  const [bookingTime, setBookingTime] = useState('');
  const [remainingMs, setRemainingMs] = useState(0);
  const warningShownRef = useRef(false);
  const extensionModalShownRef = useRef(false);
  const [showExtensionModal, setShowExtensionModal] = useState(false);
  const [isManualExtension, setIsManualExtension] = useState(false); // Track if user clicked manual extend
  const [showTimerInfo, setShowTimerInfo] = useState(false);
  const [tooltipPosition, setTooltipPosition] = useState({ top: 0, right: 0 });
  const infoButtonRef = useRef<HTMLButtonElement>(null);
  const hasBookings = !!draft.bookingsExpiresAt;
  const extensionsUsed = draft.bookingExtensionsUsed || 0;
  const canExtend = extensionsUsed < 2 && onExtendTimer;

  // Update booking timer
  useEffect(() => {
    if (!draft.bookingsExpiresAt) return;
    
    const updateTimer = () => {
      const now = new Date();
      const expiresAt = new Date(draft.bookingsExpiresAt!);
      const remaining = expiresAt.getTime() - now.getTime();
      
      if (remaining > 0) {
        const formatted = formatRemainingTime(remaining);
        setBookingTime(formatted);
        setRemainingMs(remaining);
        
        // Show warning at 3 minutes (once)
        if (remaining < 3 * 60 * 1000 && remaining > 2 * 60 * 1000 && !warningShownRef.current) {
          toast.warning('⚠️ Zostało tylko 3 minuty!', {
            description: 'Twoje bookings wygasną za 3 minuty - wróć do procesu!',
            duration: 8000
          });
          warningShownRef.current = true;
        }
        
        // Show extension modal at 1 minute (once) if can extend
        if (remaining < 60 * 1000 && remaining > 50 * 1000 && !extensionModalShownRef.current && canExtend) {
          setShowExtensionModal(true);
          extensionModalShownRef.current = true;
        }
      } else {
        setBookingTime('0m 0s');
        setRemainingMs(0);
      }
    };
    
    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    
    return () => clearInterval(interval);
  }, [draft.bookingsExpiresAt, canExtend]);
  
  // Reset warning refs when bookingsExpiresAt changes (e.g., after extension)
  useEffect(() => {
    if (draft.bookingsExpiresAt) {
      // Reset refs so warnings/modals can trigger again for the new timer
      warningShownRef.current = false;
      extensionModalShownRef.current = false;
    }
  }, [draft.bookingsExpiresAt]);
  
  // Determine urgency level for bookings
  const isUrgent = remainingMs > 0 && remainingMs < 5 * 60 * 1000; // Less than 5 minutes
  const isExpired = remainingMs <= 0;

  const getProgressColor = () => {
    if (draft.progressPercentage >= 75) return 'bg-green-500';
    if (draft.progressPercentage >= 50) return 'bg-yellow-500';
    return 'bg-blue-500';
  };
  
  const handleExtendTimer = () => {
    if (!onExtendTimer) return;
    
    const success = onExtendTimer(draft.id);
    if (success) {
      toast.success('✅ Timer przedłużony o 30 minut!', {
        description: `Możesz przedłużyć jeszcze ${2 - (extensionsUsed + 1)} ${2 - (extensionsUsed + 1) === 1 ? 'raz' : 'razy'}.`
      });
      setShowExtensionModal(false);
    } else {
      toast.error('❌ Nie udało się przedłużyć timera', {
        description: 'Osiągnięto maksymalną liczbę przedłużeń (2).'
      });
      setShowExtensionModal(false);
    }
  };

  return (
    <>
      {/* Extension Modal */}
      {showExtensionModal && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[100] flex items-center justify-center p-4"
          onClick={() => setShowExtensionModal(false)}
        >
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden"
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-orange-500 to-red-500 p-6 text-white">
              <div className="flex items-center gap-3 mb-2">
                <Clock className="size-8" />
                <h3 className="text-2xl">{isManualExtension ? 'Przedłużyć timer?' : 'Została 1 minuta!'}</h3>
              </div>
              <p className="text-white/90 text-sm">
                {isManualExtension 
                  ? 'Dodaj kolejne 30 minut do obecnego czasu' 
                  : 'Czy wciąż jesteś w procesie zamawiania?'
                }
              </p>
            </div>

            {/* Content */}
            <div className="p-6 space-y-4">
              {isManualExtension ? (
                /* Manual Extension Copy */
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <p className="text-gray-700 text-sm leading-relaxed">
                    <strong>💡 Przedłużenie manualne</strong><br />
                    Dodasz +30 minut do obecnego czasu. Czas zostanie automatycznie przedłużony przy ostatniej minucie – czy chcesz <strong>manualnie</strong> dodać kolejne 30 minut teraz?
                  </p>
                  <p className="text-gray-600 text-xs mt-2">
                    Przykład: Masz {bookingTime} → Po przedłużeniu: {(() => {
                      const minutes = Math.floor(remainingMs / (1000 * 60));
                      const newMinutes = minutes + 30;
                      return `${newMinutes}m 0s`;
                    })()}
                  </p>
                </div>
              ) : (
                /* Automatic Extension Copy (< 60s) */
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <p className="text-gray-700 text-sm leading-relaxed">
                    System wykrył, że wciąż jesteś poza procesem zamawiania. 
                    Jeśli potrzebujesz więcej czasu, możesz przedłużyć timer o kolejne <strong>30 minut</strong>.
                  </p>
                </div>
              )}
              
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <p className="text-sm text-gray-700">
                  <strong>Możesz przedłużyć maksymalnie 2 razy.</strong><br />
                  Użyłeś już: <span className="font-mono bg-yellow-100 px-2 py-0.5 rounded">{extensionsUsed}/2</span>
                </p>
              </div>

              {/* Actions */}
              <div className="flex flex-col gap-3">
                <button
                  onClick={handleExtendTimer}
                  className="w-full bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-700 hover:to-red-700 text-white px-6 py-3 rounded-lg font-semibold transition-all shadow-lg flex items-center justify-center gap-2"
                >
                  <Clock className="size-5" />
                  Tak, przedłuż o 30 min ({2 - extensionsUsed} pozostało)
                </button>
                
                <button
                  onClick={() => {
                    setShowExtensionModal(false);
                    setIsManualExtension(false);
                  }}
                  className="w-full bg-gray-100 hover:bg-gray-200 text-gray-700 px-6 py-3 rounded-lg font-medium transition-all"
                >
                  Nie, zamknij
                </button>
              </div>

              <p className="text-xs text-gray-500 text-center">
                {isManualExtension 
                  ? `Obecny czas: ${bookingTime}` 
                  : `Jeśli nie przedłużysz, bookings wygasną za ${bookingTime}`
                }
              </p>
            </div>
          </motion.div>
        </motion.div>
      )}
    
      <div className={`${
        position === 'TOP' ? 'mb-6' :
        position === 'BOTTOM' ? 'mt-6' :
        'fixed bottom-6 right-6 z-50 max-w-md'
      }`}>
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border-2 border-blue-200 rounded-xl shadow-lg">
          {/* Header */}
          <div className="bg-white/50 px-6 py-3 border-b border-blue-200 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-blue-500 p-2 rounded-lg">
                <FileText className="size-5 text-white" />
              </div>
              <div>
                <h3 className="font-bold text-gray-900">
                  Masz niezakończone zamówienie
                </h3>
                <p className="text-sm text-gray-600">
                  {message}
                </p>
              </div>
            </div>
            <button
              onClick={onDismiss}
              className="text-gray-400 hover:text-gray-600 transition-colors"
              title="Dismiss"
            >
              <X className="size-5" />
            </button>
          </div>

          {/* Content */}
          <div className="p-6">
            {/* Booking Timer (if active) - Apple-style minimalist */}
            {hasBookings && (
              <motion.div 
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`mb-4 rounded-xl px-4 py-2.5 border relative ${
                  isExpired 
                    ? 'bg-gray-50/50 border-gray-200' 
                    : isUrgent 
                      ? 'bg-red-50/30 border-red-200/40'
                      : 'bg-orange-50/30 border-orange-200/40'
                } backdrop-blur-sm`}
              >
                <div className="flex items-center justify-between gap-4">
                  {/* Left: Timer with icon */}
                  <div className="flex items-center gap-2.5">
                    <div className={`flex items-center justify-center w-7 h-7 rounded-full ${
                      isExpired 
                        ? 'bg-gray-100' 
                        : isUrgent 
                          ? 'bg-red-100'
                          : 'bg-orange-100'
                    }`}>
                      <Clock className={`size-3.5 ${
                        isExpired ? 'text-gray-600' : isUrgent ? 'text-red-600' : 'text-orange-600'
                      }`} />
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`text-lg tabular-nums tracking-tight ${
                        isExpired ? 'text-gray-500' : isUrgent ? 'text-red-700' : 'text-orange-700'
                      }`}>
                        {bookingTime}
                      </span>
                      {!isExpired && (
                        <div className="flex items-center gap-1">
                          <div className={`w-1.5 h-1.5 rounded-full animate-pulse ${
                            isUrgent ? 'bg-red-600' : 'bg-red-500'
                          }`} />
                          <span className={`text-[9px] uppercase tracking-wide ${
                            isUrgent ? 'text-red-600' : 'text-gray-400'
                          }`}>
                            {isUrgent ? 'urgent' : 'live'}
                          </span>
                        </div>
                      )}
                    </div>
                    
                    {/* Manual Extend Button - tylko gdy timer > 0 i można przedłużyć */}
                    {!isExpired && canExtend && (
                      <button
                        onClick={() => {
                          setIsManualExtension(true);
                          setShowExtensionModal(true);
                        }}
                        className="ml-2 px-2.5 py-1 bg-blue-100 hover:bg-blue-200 text-blue-700 text-[10px] rounded-md transition-colors font-medium flex items-center gap-1"
                        title="Przedłuż timer o 30 minut"
                      >
                        <Clock className="size-3" />
                        Przedłuż
                      </button>
                    )}
                  </div>

                  {/* Right: Explanation message */}
                  <div className="flex items-start gap-2 text-right">
                    {!isExpired ? (
                      <>
                        <div className="flex flex-col items-end gap-1.5">
                          <div className="flex items-start gap-2">
                            <Shield className="size-3.5 text-orange-500 opacity-60 flex-shrink-0 mt-0.5" />
                            <p className="text-[11px] text-gray-600 leading-tight">
                              Skrócony czas (10 min) – wyszedłeś z procesu.<br />
                              Wróć by przedłużyć do 30 min.
                            </p>
                          </div>
                          {canExtend && (
                            <div className="flex items-center gap-1.5">
                              <span className="text-[11px] text-blue-600 leading-tight">
                                💡 Możesz przedłużyć {2 - extensionsUsed} {2 - extensionsUsed === 1 ? 'raz' : 'razy'} (x30 min).
                              </span>
                              <div className="relative inline-flex">
                                <button
                                  ref={infoButtonRef}
                                  onMouseEnter={() => setShowTimerInfo(true)}
                                  onMouseLeave={() => setShowTimerInfo(false)}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setShowTimerInfo(!showTimerInfo);
                                  }}
                                  className="inline-flex items-center justify-center w-3.5 h-3.5 rounded-full bg-blue-100 hover:bg-blue-200 text-blue-600 transition-colors flex-shrink-0"
                                  aria-label="Jak działa przedłużanie timera?"
                                >
                                  <Info className="size-2.5" />
                                </button>
                                
                                <AnimatePresence>
                                  {showTimerInfo && (
                                    <motion.div
                                      initial={{ opacity: 0, scale: 0.95, y: -5 }}
                                      animate={{ opacity: 1, scale: 1, y: 0 }}
                                      exit={{ opacity: 0, scale: 0.95, y: -5 }}
                                      transition={{ duration: 0.15 }}
                                      className="absolute top-full right-0 mt-3 w-[calc(100vw-2rem)] sm:w-[360px] max-w-[360px] z-[60]"
                                      onClick={(e) => e.stopPropagation()}
                                    >
                                      <div className="bg-white rounded-xl shadow-2xl border border-gray-200 p-5 text-left">
                                        <div className="flex items-start gap-2.5 mb-4">
                                          <div className="w-7 h-7 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                                            <Clock className="size-4 text-blue-600" />
                                          </div>
                                          <div className="flex-1">
                                            <h4 className="font-semibold text-gray-900 mb-1.5 text-left">
                                              Jak działa przedłużanie?
                                            </h4>
                                            <p className="text-xs text-gray-600 leading-relaxed text-left">
                                              System automatycznie wykryje, że wciąż jesteś poza procesem zamawiania.
                                            </p>
                                          </div>
                                        </div>
                                        
                                        <div className="space-y-3 mb-4">
                                          <div className="flex items-start gap-2.5">
                                            <div className="w-2 h-2 rounded-full bg-blue-500 flex-shrink-0 mt-1" />
                                            <p className="text-xs text-gray-700 leading-relaxed text-left flex-1">
                                              <strong className="text-gray-900">Początkowy czas:</strong> 10 minut (krótki hold)
                                            </p>
                                          </div>
                                          <div className="flex items-start gap-2.5">
                                            <div className="w-2 h-2 rounded-full bg-orange-500 flex-shrink-0 mt-1" />
                                            <p className="text-xs text-gray-700 leading-relaxed text-left flex-1">
                                              <strong className="text-gray-900">W ostatniej minucie:</strong> Zobaczysz pytanie o przedłużenie
                                            </p>
                                          </div>
                                          <div className="flex items-start gap-2.5">
                                            <div className="w-2 h-2 rounded-full bg-green-500 flex-shrink-0 mt-1" />
                                            <p className="text-xs text-gray-700 leading-relaxed text-left flex-1">
                                              <strong className="text-gray-900">Każde przedłużenie:</strong> +30 minut dodatkowego czasu
                                            </p>
                                          </div>
                                          <div className="flex items-start gap-2.5">
                                            <div className="w-2 h-2 rounded-full bg-red-500 flex-shrink-0 mt-1" />
                                            <p className="text-xs text-gray-700 leading-relaxed text-left flex-1">
                                              <strong className="text-gray-900">Maksymalnie:</strong> 2 przedłużenia <br />
                                              (10 + 30 + 30 = 70 min)
                                            </p>
                                          </div>
                                        </div>
                                        
                                        <div className="bg-blue-50 rounded-lg p-3 border border-blue-100">
                                          <p className="text-xs text-blue-900 leading-relaxed text-left">
                                            💡 <strong>Dlaczego limit?</strong> Aby być fair wobec talentów – nie możemy blokować ich na zbyt długo dla innych klientów.
                                          </p>
                                        </div>
                                        
                                        {/* Arrow pointing up */}
                                        <div className="absolute -top-2 right-6 w-4 h-4 bg-white border-l border-t border-gray-200 transform rotate-45" />
                                      </div>
                                    </motion.div>
                                  )}
                                </AnimatePresence>
                              </div>
                            </div>
                          )}
                        </div>
                      </>
                    ) : (
                      <div className="flex flex-col items-end gap-1">
                        <p className="text-[11px] text-gray-600 leading-tight font-medium">
                          ❌ Talenty zwolnione
                        </p>
                        <p className="text-[10px] text-gray-500 leading-tight">
                          Wróć do procesu → Wybierz talenty ponownie
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            )}
            
            {/* Package info */}
            <div className="mb-4">
              <div className="flex items-start justify-between mb-2">
                <div>
                  <h4 className="font-semibold text-gray-900 text-lg">
                    {draft.preview.packageName}
                  </h4>
                  <p className="text-sm text-gray-600">
                    {details}
                  </p>
                </div>
                <div className="text-right text-sm text-gray-600">
                  <div>📅 {draft.preview.deliveryDate || 'Not set'}</div>
                  {draft.preview.budget && (
                    <div className="font-semibold text-gray-900">
                      {draft.preview.budget} {draft.preview.currency}
                    </div>
                  )}
                </div>
              </div>

              {/* Progress bar */}
              <div className="space-y-1">
                <div className="flex justify-between text-xs text-gray-600">
                  <span>{draft.currentStep}/{draft.totalSteps} kroków</span>
                  <span>{draft.progressPercentage}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className={`h-2 rounded-full transition-all ${getProgressColor()}`}
                    style={{ width: `${draft.progressPercentage}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Meta info */}
            <div className="flex items-center gap-4 text-xs text-gray-600 mb-4">
              <div className="flex items-center gap-1">
                <span>⏰</span>
                <span>Ostatnia edycja: {timeAgo}</span>
              </div>
              <div className="flex items-center gap-1">
                <span>🗓️</span>
                <span>Wygasa: {expiresIn}</span>
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-3">
              {isExpired ? (
                /* EXPIRED STATE - Show Re-book button */
                <button
                  onClick={() => onResume(draft.id)}
                  className="flex-1 bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-700 hover:to-red-700 text-white px-4 py-3 rounded-lg font-semibold transition-all flex items-center justify-center gap-2 shadow-lg animate-pulse"
                >
                  <Clock className="size-4" />
                  🔄 Zrebookuj talenty
                </button>
              ) : (
                /* NORMAL STATE - Show Resume button */
                <button
                  onClick={() => onResume(draft.id)}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white px-4 py-3 rounded-lg font-semibold transition-all flex items-center justify-center gap-2 shadow-sm"
                >
                  <Play className="size-4" />
                  Wróć do procesu
                </button>
              )}
              <button
                onClick={onViewAll}
                className="px-4 py-3 bg-white hover:bg-gray-50 border-2 border-gray-200 text-gray-700 rounded-lg font-medium transition-all flex items-center gap-2 relative"
                title="View all drafts"
              >
                <List className="size-4" />
                {/* Badge with count */}
                {totalDraftsCount && totalDraftsCount > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                    {totalDraftsCount}
                  </span>
                )}
              </button>
              <button
                onClick={() => onDelete(draft.id)}
                className="px-4 py-3 bg-white hover:bg-red-50 border-2 border-gray-200 hover:border-red-300 text-gray-600 hover:text-red-600 rounded-lg transition-all flex items-center gap-2"
                title="Delete draft"
              >
                <Trash2 className="size-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

function formatRemainingTime(ms: number): string {
  const minutes = Math.floor(ms / (1000 * 60));
  const seconds = Math.floor((ms % (1000 * 60)) / 1000);
  return `${minutes}m ${seconds}s`;
}