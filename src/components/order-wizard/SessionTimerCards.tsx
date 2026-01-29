import { Clock, Shield } from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import { toast } from 'sonner';

type SessionTimerCardsProps = {
  draftCreatedAt?: string; // ISO timestamp
  lastSavedAt?: string; // ISO timestamp
  bookingDurationMinutes?: number; // How long the draft is "reserved" (default 30 min)
  hasBookings?: boolean; // Show booking card only if bookings exist
  bookingsExpiresAt?: string; // ISO timestamp when bookings expire
};

export function SessionTimerCards({ 
  draftCreatedAt, 
  lastSavedAt,
  bookingDurationMinutes = 30,
  hasBookings = false,
  bookingsExpiresAt
}: SessionTimerCardsProps) {
  const [bookingTime, setBookingTime] = useState('');
  const [bookingStatus, setBookingStatus] = useState('');
  const [remainingMs, setRemainingMs] = useState(0);
  const warningShownRef = useRef(false);
  
  useEffect(() => {
    const updateTimers = () => {
      const now = new Date();
      
      // Booking Timer (countdown until expiration)
      // Priority: use bookingsExpiresAt if available, otherwise calculate from lastSavedAt
      if (bookingsExpiresAt) {
        const expiresAt = new Date(bookingsExpiresAt);
        const remaining = expiresAt.getTime() - now.getTime();
        
        if (remaining > 0) {
          const formatted = formatRemainingTime(remaining);
          setBookingTime(formatted);
          setRemainingMs(remaining);
          setBookingStatus('Aktywna rezerwacja');
          
          // Show warning at 5 minutes (once)
          if (remaining < 5 * 60 * 1000 && remaining > 4 * 60 * 1000 && !warningShownRef.current) {
            toast.warning('⚠️ Zostało tylko 5 minut!', {
              description: 'Bookings wygasną za 5 minut - dokończ zamówienie!',
              duration: 8000
            });
            warningShownRef.current = true;
          }
        } else {
          setBookingTime('0m 0s');
          setRemainingMs(0);
          setBookingStatus('Wygasła rezerwacja');
        }
      } else if (lastSavedAt && hasBookings) {
        const saved = new Date(lastSavedAt);
        const expiresAt = new Date(saved.getTime() + bookingDurationMinutes * 60 * 1000);
        const remaining = expiresAt.getTime() - now.getTime();
        
        if (remaining > 0) {
          const formatted = formatRemainingTime(remaining);
          setBookingTime(formatted);
          setRemainingMs(remaining);
          setBookingStatus('Aktywna rezerwacja');
          
          // Show warning at 5 minutes (once)
          if (remaining < 5 * 60 * 1000 && remaining > 4 * 60 * 1000 && !warningShownRef.current) {
            toast.warning('⚠️ Zostało tylko 5 minut!', {
              description: 'Bookings wygasną za 5 minut - dokończ zamówienie!',
              duration: 8000
            });
            warningShownRef.current = true;
          }
        } else {
          setBookingTime('0m 0s');
          setRemainingMs(0);
          setBookingStatus('Wygasła rezerwacja');
        }
      } else {
        setBookingTime('0m 0s');
        setRemainingMs(0);
        setBookingStatus('Brak rezerwacji');
      }
    };
    
    // Update immediately
    updateTimers();
    
    // Update every second
    const interval = setInterval(updateTimers, 1000);
    
    return () => clearInterval(interval);
  }, [lastSavedAt, bookingDurationMinutes, hasBookings, bookingsExpiresAt]);
  
  // Determine urgency level
  const isUrgent = remainingMs > 0 && remainingMs < 5 * 60 * 1000; // Less than 5 minutes
  const isExpired = remainingMs <= 0;
  
  // Don't show anything if no bookings
  if (!hasBookings) {
    return null;
  }
  
  return (
    <div className="mb-3">
      {/* Booking Timer Card - Apple-style minimalist design */}
      <motion.div 
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className={`w-full rounded-xl px-4 py-2.5 border ${
          isExpired 
            ? 'bg-gray-50/50 border-gray-200' 
            : isUrgent 
              ? 'bg-red-50/30 border-red-200/40'
              : 'bg-blue-50/30 border-blue-200/40'
        } backdrop-blur-sm`}
      >
        {/* Main horizontal layout */}
        <div className="flex items-center justify-between gap-4">
          {/* Left: Timer with icon */}
          <div className="flex items-center gap-2.5">
            <div className={`flex items-center justify-center w-7 h-7 rounded-full ${
              isExpired 
                ? 'bg-gray-100' 
                : isUrgent 
                  ? 'bg-red-100'
                  : 'bg-blue-100'
            }`}>
              <Clock className={`size-3.5 ${
                isExpired ? 'text-gray-600' : isUrgent ? 'text-red-600' : 'text-blue-600'
              }`} />
            </div>
            <div className="flex items-center gap-2">
              <span className={`text-lg tabular-nums tracking-tight ${
                isExpired ? 'text-gray-500' : isUrgent ? 'text-red-700' : 'text-blue-700'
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
          </div>

          {/* Right: Reassuring message */}
          <div className="flex items-center gap-2 text-right">
            {!isExpired ? (
              <>
                <Shield className="size-3.5 text-green-500 opacity-60 flex-shrink-0" />
                <p className="text-[11px] text-gray-600 leading-tight max-w-md">
                  Najlepsi specjaliści zabezpieczeni. Anuluj w każdej chwili bez zobowiązań.
                </p>
              </>
            ) : (
              <p className="text-[11px] text-gray-500 leading-tight">
                Talenty zwolnione – zapisz aby zabookować ponownie
              </p>
            )}
          </div>
        </div>

        {/* Bottom: Auto-save indicator (subtle) */}
        {!isExpired && (
          <div className="mt-1.5 flex items-center justify-end">
            <span className="text-[9px] text-gray-400 uppercase tracking-wide">
              Zapisywane automatycznie
            </span>
          </div>
        )}
      </motion.div>
    </div>
  );
}

// Format remaining time (countdown)
function formatRemainingTime(ms: number): string {
  const seconds = Math.floor(ms / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  
  if (hours > 0) {
    return `${hours}h ${minutes % 60}m`;
  } else if (minutes > 0) {
    return `${minutes}m ${seconds % 60}s`;
  } else {
    return `${seconds}s`;
  }
}