/**
 * Gear Rental Request Types
 * 
 * System wynajmu sprzętu bez przypisywania talentu do projektu.
 * Admin może utworzyć request z profilu talentu i wysłać do akceptacji.
 */

export type GearRentalRequestStatus = 
  | 'DRAFT'              // Admin tworzy request
  | 'SENT_TO_TALENT'     // Wysłano do talentu do akceptacji
  | 'ACCEPTED'           // Talent zaakceptował
  | 'REJECTED'           // Talent odrzucił
  | 'CANCELLED'          // Anulowano przez admina
  | 'COMPLETED';         // Wynajem zakończony

export type TransportMethod = 
  | 'PICKUP'             // Odbiór własny
  | 'DELIVERY_BY_TALENT' // Dowóz przez talentu
  | 'COURIER';           // Kurier

export interface GearRentalItem {
  gearId: string;                    // ID sprzętu z profilu talentu
  name: string;                      // Nazwa sprzętu
  category: 'camera' | 'lens' | 'lighting' | 'audio' | 'accessories';
  quantity: number;                  // Ilość (jeśli talent ma kilka sztuk)
  dailyRate: number;                 // Stawka dzienna
  description?: string;              // Opis sprzętu
}

export interface GearRentalRequest {
  id: string;
  
  // Strony zaangażowane
  talentId: string;                  // ID talentu (właściciel sprzętu)
  talentName: string;                // Nazwa talentu
  requestedBy: string;               // ID admina, który stworzył request
  requestedByName: string;           // Nazwa admina
  
  // Sprzęt
  gearItems: GearRentalItem[];       // Lista sprzętu do wynajęcia
  
  // Terminy
  proposedDates: {
    from: string;                    // Data rozpoczęcia (ISO string)
    to: string;                      // Data zakończenia (ISO string)
  };
  
  // Projekt / klient
  projectId?: string;                // ID projektu (jeśli przypisano)
  projectName?: string;              // Nazwa projektu
  clientId?: string;                 // ID klienta
  clientName?: string;               // Nazwa klienta
  
  // Transport
  transportMethod: TransportMethod;
  deliveryAddress?: string;          // Adres dostawy (jeśli courier/delivery)
  
  // Status i komunikacja
  status: GearRentalRequestStatus;
  talentNotes?: string;              // Notatki talentu (np. warunki, uwagi)
  adminNotes?: string;               // Notatki wewnętrzne admina
  rejectionReason?: string;          // Powód odrzucenia (jeśli REJECTED)
  
  // Finansowe
  totalCost: number;                 // Całkowity koszt wynajmu
  currency: 'PLN' | 'EUR' | 'USD';
  depositRequired?: number;          // Kaucja (jeśli wymagana)
  
  // Timestamps
  createdAt: string;                 // Data utworzenia
  sentToTalentAt?: string;           // Data wysłania do talentu
  respondedAt?: string;              // Data odpowiedzi talentu
  completedAt?: string;              // Data zakończenia wynajmu
}

export interface GearRentalFormData {
  talentId: string;
  gearItems: Array<{
    gearId: string;
    quantity: number;
  }>;
  proposedDates: {
    from: string;
    to: string;
  };
  projectId?: string;
  clientId?: string;
  transportMethod: TransportMethod;
  deliveryAddress?: string;
  adminNotes?: string;
}

// Helper functions
export function calculateGearRentalCost(
  gearItems: GearRentalItem[], 
  daysCount: number
): number {
  return gearItems.reduce((total, item) => {
    return total + (item.dailyRate * item.quantity * daysCount);
  }, 0);
}

export function getGearRentalStatusLabel(status: GearRentalRequestStatus): {
  pl: string;
  en: string;
  color: string;
} {
  const labels = {
    DRAFT: {
      pl: 'Wersja robocza',
      en: 'Draft',
      color: 'bg-gray-100 text-gray-700',
    },
    SENT_TO_TALENT: {
      pl: 'Oczekuje na odpowiedź',
      en: 'Awaiting response',
      color: 'bg-blue-100 text-blue-700',
    },
    ACCEPTED: {
      pl: 'Zaakceptowane',
      en: 'Accepted',
      color: 'bg-green-100 text-green-700',
    },
    REJECTED: {
      pl: 'Odrzucone',
      en: 'Rejected',
      color: 'bg-red-100 text-red-700',
    },
    CANCELLED: {
      pl: 'Anulowane',
      en: 'Cancelled',
      color: 'bg-orange-100 text-orange-700',
    },
    COMPLETED: {
      pl: 'Zakończone',
      en: 'Completed',
      color: 'bg-purple-100 text-purple-700',
    },
  };

  return labels[status];
}
