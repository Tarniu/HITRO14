/**
 * SERVICES INDEX
 * 
 * Exports all services for easy importing.
 */

// Payment
export { 
  paymentService, 
  usePayment, 
  useInvoice 
} from './payment.service';
export type { 
  PaymentProvider, 
  PaymentStatus, 
  PaymentIntent, 
  CreatePaymentRequest,
  PaymentResult,
  InvoiceRequest,
  Invoice,
} from './payment.service';

// Calendar Availability
export { 
  calendarAvailabilityService, 
  useCalendarAvailability 
} from './calendar-availability.service';
export type { 
  ResourceType, 
  AvailabilityStatus, 
  TimeSlot,
  Resource,
  ResourceAvailability,
  AvailabilityCheck,
  AvailabilityResult,
  ConflictInfo,
  ScheduleSuggestion,
} from './calendar-availability.service';

// PWA / Offline
export { 
  pwaService, 
  offlineDataManager, 
  networkStatusManager,
  usePWA,
  useOnlineStatus,
  useOfflineData,
  useOfflineSync,
} from './pwa.service';
export type { SWRegistration, OfflineData } from './pwa.service';
