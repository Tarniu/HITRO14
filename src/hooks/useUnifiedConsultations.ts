import { useState, useEffect } from 'react';
import { User } from '../types/core';
import { getUserCallRequests, ScheduleCallRequest } from '../services/scheduleCallService';
import { ConsultationStatus } from '../types/userProfile';

export type UnifiedConsultation = {
  id: string;
  type: 'BRAND_CONSULTATION' | 'PRODUCER_CALL' | 'BRIEF_CONSULTATION';
  scheduledDateTime: string; // ISO datetime
  duration: number; // minutes
  status: 'AWAITING' | 'CONFIRMED' | 'COMPLETED' | 'NO_SHOW' | 'CANCELLED' | 'RESCHEDULED';
  relatedTo: {
    type: 'brand' | 'order' | 'project';
    id: string;
    name: string;
  } | null;
  clientName: string;
  specialistName?: string;
  specialistRole?: string; // "Brand Specialist", "Producer", "Creative Director"
  meetingLink?: string;
  callType?: 'video' | 'phone' | 'in-person';
  phoneNumber?: string;
  location?: string;
  topics?: string[];
  notes?: string;
  createdAt: string;
  confirmedAt?: string;
  completedAt?: string;
  cancelledAt?: string;
};

export type EmptyReason = 
  | 'TRUE_EMPTY'              // Faktycznie brak konsultacji
  | 'PAST_ONLY'               // Są, ale wszystkie w przeszłości
  | 'STATUS_MISMATCH'         // Są, ale status "AWAITING" nie liczony
  | 'OWNERSHIP_MISMATCH'      // Są w systemie, ale nie przypięte do userId
  | 'SYNC_ERROR';             // Błąd pobierania danych

export function useUnifiedConsultations(user: User) {
  const [consultations, setConsultations] = useState<UnifiedConsultation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [emptyReason, setEmptyReason] = useState<EmptyReason>('TRUE_EMPTY');
  
  useEffect(() => {
    loadAllConsultations();
  }, [user.id]);
  
  const loadAllConsultations = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const unified: UnifiedConsultation[] = [];
      
      // 1. Brand Consultations from user profile
      const myBrands = user.profile?.myBrands || [];
      console.log('🔍 Checking brands:', myBrands.length);
      
      for (const brand of myBrands) {
        // Check if consultation is booked
        if (brand.consultationStatus?.isBooked) {
          console.log('✅ Brand has consultation booked:', brand.name, {
            scheduledDate: brand.consultationStatus.scheduledDate,
            scheduledTime: brand.consultationStatus.scheduledTime,
            scheduledDateTime: brand.consultationStatus.scheduledDateTime
          });
          
          // Try to get or construct scheduledDateTime
          let scheduledDateTime = brand.consultationStatus.scheduledDateTime;
          
          // If scheduledDateTime is missing, try to construct from scheduledDate + scheduledTime
          if (!scheduledDateTime && brand.consultationStatus.scheduledDate) {
            scheduledDateTime = constructDateTimeISO(
              brand.consultationStatus.scheduledDate,
              brand.consultationStatus.scheduledTime || '10:00'
            );
            console.log('🔧 Constructed scheduledDateTime:', scheduledDateTime);
          }
          
          // Only add if we have a valid date
          if (scheduledDateTime) {
            unified.push(mapBrandConsultation(
              { ...brand.consultationStatus, scheduledDateTime },
              brand.id,
              brand.name,
              user.name
            ));
            console.log('✅ Added brand consultation to unified list');
          } else {
            console.warn('⚠️ Could not determine scheduledDateTime for brand:', brand.name);
          }
        }
      }
      
      console.log('🎨 Brand Consultations found:', unified.length);
      
      // 2. Producer Calls from Order Wizard
      const producerCalls = await getUserCallRequests(user.id);
      for (const call of producerCalls) {
        unified.push(mapProducerCall(call));
      }
      
      console.log('🎬 Producer Calls found:', producerCalls.length);
      
      // 3. Brief Consultations (future - from orders)
      // TODO: Add when implemented in orders system
      
      // Sort by date (soonest first)
      unified.sort((a, b) => 
        new Date(a.scheduledDateTime).getTime() - new Date(b.scheduledDateTime).getTime()
      );
      
      console.log('📞 Total unified consultations:', unified.length);
      console.log('🕐 Current time:', new Date().toISOString());
      console.log('📋 Consultations:', unified.map(c => ({
        type: c.type,
        scheduledDateTime: c.scheduledDateTime,
        status: c.status,
        isUpcoming: isUpcoming(c)
      })));
      
      setConsultations(unified);
      
      // Determine empty reason
      if (unified.length === 0) {
        // Check if there are brand consultations at all (even without scheduled date)
        const hasUnscheduledBrands = myBrands.some(b => 
          b.consultationStatus?.isBooked && !b.consultationStatus?.scheduledDateTime && !b.consultationStatus?.scheduledDate
        );
        if (hasUnscheduledBrands) {
          setEmptyReason('OWNERSHIP_MISMATCH');
        } else {
          setEmptyReason('TRUE_EMPTY');
        }
      } else {
        const now = new Date();
        const upcomingCount = unified.filter(c => isUpcoming(c)).length;
        
        if (upcomingCount === 0) {
          setEmptyReason('PAST_ONLY');
        } else {
          setEmptyReason('TRUE_EMPTY'); // Has upcoming, so not truly empty
        }
      }
      
    } catch (err) {
      console.error('❌ Error loading consultations:', err);
      setError('Failed to load consultations');
      setEmptyReason('SYNC_ERROR');
    } finally {
      setLoading(false);
    }
  };
  
  const upcoming = consultations.filter(c => isUpcoming(c));
  const past = consultations.filter(c => !isUpcoming(c));
  
  return {
    consultations,
    upcoming,
    past,
    loading,
    error,
    emptyReason,
    reload: loadAllConsultations
  };
}

function mapBrandConsultation(
  consultation: ConsultationStatus,
  brandId: string,
  brandName: string,
  clientName: string
): UnifiedConsultation {
  return {
    id: `brand-${brandId}-${consultation.scheduledDateTime}`,
    type: 'BRAND_CONSULTATION',
    scheduledDateTime: consultation.scheduledDateTime || '',
    duration: consultation.type === 'full' ? 540 : 90, // 9h or 1.5h
    status: consultation.isCompleted 
      ? 'COMPLETED' 
      : consultation.wasNoShow 
        ? 'NO_SHOW'
        : consultation.confirmedByTalent
          ? 'CONFIRMED'
          : 'AWAITING',
    relatedTo: {
      type: 'brand',
      id: brandId,
      name: brandName
    },
    clientName,
    specialistName: consultation.talentName,
    specialistRole: 'Brand Specialist',
    meetingLink: consultation.meetingLink,
    callType: 'video',
    topics: [],
    notes: '',
    createdAt: consultation.scheduledDateTime || '',
    confirmedAt: consultation.confirmedByTalent ? consultation.scheduledDateTime : undefined,
    completedAt: consultation.isCompleted ? consultation.scheduledDateTime : undefined,
  };
}

function mapProducerCall(call: ScheduleCallRequest): UnifiedConsultation {
  return {
    id: call.id,
    type: 'PRODUCER_CALL',
    scheduledDateTime: call.callPreferences.preferredDate,
    duration: 30,
    status: call.status === 'pending' 
      ? 'AWAITING' 
      : call.status === 'confirmed'
        ? 'CONFIRMED'
        : call.status === 'completed'
          ? 'COMPLETED'
          : 'CANCELLED',
    relatedTo: {
      type: 'project',
      id: call.projectData.packageId,
      name: call.projectData.packageName
    },
    clientName: call.userName,
    specialistRole: 'Producer',
    meetingLink: undefined,
    callType: call.callPreferences.callType,
    phoneNumber: call.callPreferences.phoneNumber,
    topics: call.callPreferences.topicsToDiscuss,
    notes: call.callPreferences.additionalNotes,
    createdAt: call.createdAt,
    confirmedAt: call.confirmedAt,
    completedAt: call.completedAt,
  };
}

export function isUpcoming(consultation: UnifiedConsultation): boolean {
  const now = new Date();
  const scheduledDate = new Date(consultation.scheduledDateTime);
  
  // 15-min grace period - konsultacja która zaczęła się < 15 min temu jest nadal "upcoming"
  const gracePeriodMs = 15 * 60 * 1000; // 15 minut
  const effectiveNow = new Date(now.getTime() - gracePeriodMs);
  
  // Debug info
  const diffMs = scheduledDate.getTime() - now.getTime();
  const diffDays = Math.round(diffMs / (1000 * 60 * 60 * 24));
  const diffHours = Math.round(diffMs / (1000 * 60 * 60));
  
  console.log('⏰ isUpcoming check:', {
    id: consultation.id,
    type: consultation.type,
    status: consultation.status,
    scheduledDateTime: consultation.scheduledDateTime,
    scheduledDate_parsed: scheduledDate.toISOString(),
    now_client: now.toISOString(),
    now_effective: effectiveNow.toISOString(),
    timezone_offset: now.getTimezoneOffset(),
    diff_ms: diffMs,
    diff_readable: diffDays > 0 ? `+${diffDays}d` : diffHours > 0 ? `+${diffHours}h` : `${diffHours}h`,
    result: scheduledDate >= effectiveNow && 
            consultation.status !== 'CANCELLED' &&
            consultation.status !== 'COMPLETED' &&
            consultation.status !== 'NO_SHOW'
  });
  
  return (
    scheduledDate >= effectiveNow && // Używamy effectiveNow z grace period
    consultation.status !== 'CANCELLED' &&
    consultation.status !== 'COMPLETED' &&
    consultation.status !== 'NO_SHOW'
    // AWAITING jest OK - nie wykluczamy!
  );
}

export function isPastButNeedsUpdate(consultation: UnifiedConsultation): boolean {
  const now = new Date();
  const scheduledDate = new Date(consultation.scheduledDateTime);
  
  return (
    scheduledDate < now &&
    consultation.status === 'AWAITING' // Still awaiting but date passed
  );
}

/**
 * Detect year mismatch - konsultacja wygląda na zapisaną w złym roku
 * Przykład: Dziś 4 stycznia 2025, konsultacja "6 stycznia 2025" ale minęła
 * = prawdopodobnie powinna być "6 stycznia 2026"
 */
export function hasYearMismatch(consultation: UnifiedConsultation): boolean {
  const now = new Date();
  const scheduledDate = new Date(consultation.scheduledDateTime);
  
  // Jeśli konsultacja jest w przyszłości, nie ma problemu
  if (scheduledDate >= now) {
    return false;
  }
  
  // Sprawdź czy data minęła NIEDAWNO (< 30 dni temu)
  const daysSincePassed = Math.floor((now.getTime() - scheduledDate.getTime()) / (1000 * 60 * 60 * 24));
  
  // Jeśli minęło więcej niż 30 dni, to prawdopodobnie to stara konsultacja
  if (daysSincePassed > 30) {
    return false;
  }
  
  // YEAR MISMATCH: Data minęła niedawno + status nadal AWAITING/CONFIRMED
  // = prawdopodobnie zapisano zły rok
  return (
    scheduledDate < now &&
    daysSincePassed <= 30 &&
    (consultation.status === 'AWAITING' || consultation.status === 'CONFIRMED')
  );
}

/**
 * Get suggested corrected date (add 1 year)
 */
export function getSuggestedDate(consultation: UnifiedConsultation): string {
  const scheduledDate = new Date(consultation.scheduledDateTime);
  const correctedDate = new Date(scheduledDate);
  correctedDate.setFullYear(correctedDate.getFullYear() + 1);
  return correctedDate.toISOString();
}

/**
 * Construct ISO datetime from human-readable date string + time
 * Handles formats like:
 * - "poniedziałek, 6 stycznia 2025" + "10:00" → ISO (local timezone)
 * - "2025-01-06" + "10:00" → ISO (local timezone)
 */
function constructDateTimeISO(dateStr: string, timeStr: string): string {
  try {
    // Map Polish month names to numbers
    const polishMonths: Record<string, string> = {
      'stycznia': '01',
      'lutego': '02',
      'marca': '03',
      'kwietnia': '04',
      'maja': '05',
      'czerwca': '06',
      'lipca': '07',
      'sierpnia': '08',
      'września': '09',
      'października': '10',
      'listopada': '11',
      'grudnia': '12',
    };
    
    // Try to parse Polish format: "poniedziałek, 6 stycznia 2025"
    const polishMatch = dateStr.match(/(\d+)\s+(\w+)\s+(\d{4})/);
    if (polishMatch) {
      const day = polishMatch[1].padStart(2, '0');
      const monthName = polishMatch[2].toLowerCase();
      const year = polishMatch[3];
      const month = polishMonths[monthName] || '01';
      
      const [hours, minutes] = timeStr.split(':');
      
      // Create date in LOCAL timezone, not UTC
      const date = new Date(`${year}-${month}-${day}T${hours.padStart(2, '0')}:${minutes.padStart(2, '0')}:00`);
      return date.toISOString();
    }
    
    // Try to parse ISO format: "2025-01-06"
    const isoMatch = dateStr.match(/(\d{4})-(\d{2})-(\d{2})/);
    if (isoMatch) {
      const [hours, minutes] = timeStr.split(':');
      const date = new Date(`${dateStr}T${hours.padStart(2, '0')}:${minutes.padStart(2, '0')}:00`);
      return date.toISOString();
    }
    
    // Fallback: try to parse with Date constructor
    const [hours, minutes] = timeStr.split(':');
    const date = new Date(dateStr);
    date.setHours(parseInt(hours), parseInt(minutes), 0, 0);
    return date.toISOString();
  } catch (error) {
    console.error('Failed to parse date:', dateStr, timeStr, error);
    // Return a far future date as fallback
    return new Date('2099-12-31T23:59:59.000Z').toISOString();
  }
}