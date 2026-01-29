/**
 * PRODUCTION MANAGER ASSIGNMENT SERVICE
 * 
 * Automatyczne przypisywanie opiekuna produkcji (Production Manager) do projektów
 * zgodnie z zasadą: każdy projekt MUSI mieć opiekuna zanim może wejść w fazę planowania
 */

import { Order, TalentProfile } from '../App';
import { ProductionManagerAssignmentStatus, PMCompensation, PMAssignmentEvent } from '../types/core';
import { calculatePMOfferDeadline, createPMAssignmentEvent } from '../utils/pmSLAUtils';

// Mock default admin producer (fallback)
const DEFAULT_ADMIN_PRODUCER = {
  id: 'admin1',
  name: 'Default Producer',
  avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=DefaultProducer',
  role: 'Opiekun produkcji (Admin)',
};

/**
 * Sprawdza czy talent jest dostępny w kluczowych datach projektu
 * Kluczowe daty:
 * - Data rozpoczęcia preprodukcji (order.createdAt)
 * - Dzień zdjęciowy (z tasków typu 'shoot')
 * - Start postprodukcji (z tasków typu 'edit')
 */
function checkAvailability(
  talent: TalentProfile,
  order: Order
): {
  available: boolean;
  conflicts?: string[];
} {
  // Jeśli talent nie ma zdefiniowanej dostępności, zakładamy że jest dostępny
  // (backward compatibility)
  if (!talent.availabilityCalendar) {
    return { available: true };
  }

  try {
    const availability = JSON.parse(talent.availabilityCalendar);
    const conflicts: string[] = [];

    // Kluczowe daty do sprawdzenia
    const keyDates: { date: Date; description: string }[] = [];

    // 1) Data rozpoczęcia projektu (preprodukcja)
    if (order.createdAt) {
      keyDates.push({
        date: new Date(order.createdAt),
        description: 'Preprodukcja',
      });
    }

    // 2) Dni zdjęciowe
    if (order.tasks) {
      const shootTasks = order.tasks.filter((t) => t.type === 'shoot');
      shootTasks.forEach((task) => {
        if (task.scheduledStart) {
          keyDates.push({
            date: new Date(task.scheduledStart),
            description: `Zdjęcia - ${task.name}`,
          });
        }
      });
    }

    // 3) Start postprodukcji
    if (order.tasks) {
      const editTasks = order.tasks.filter((t) => t.type === 'edit');
      if (editTasks.length > 0 && editTasks[0].scheduledStart) {
        keyDates.push({
          date: new Date(editTasks[0].scheduledStart),
          description: 'Start postprodukcji',
        });
      }
    }

    // Sprawdź każdą kluczową datę
    keyDates.forEach((keyDate) => {
      const dateStr = keyDate.date.toISOString().split('T')[0]; // YYYY-MM-DD
      
      // Sprawdź czy data jest w blockedDates (jeśli istnieje)
      if (availability.blockedDates?.includes(dateStr)) {
        conflicts.push(
          `Talent niedostępny w dniu: ${keyDate.description} (${dateStr})`
        );
      }
    });

    // Jeśli są konflikty, zwróć false
    if (conflicts.length > 0) {
      console.log(`  ⚠️ Talent ${talent.name} ma konflikty dostępności:`, conflicts);
      return { available: false, conflicts };
    }

    return { available: true };
  } catch (error) {
    // Jeśli nie udało się sparsować JSON, zakładamy dostępność
    console.warn(`⚠️ Nie można sparsować availabilityCalendar dla ${talent.name}`);
    return { available: true };
  }
}

/**
 * Główna funkcja auto-przypisywania opiekuna produkcji
 */
export async function assignProductionManager(
  order: Order,
  allTalents: TalentProfile[]
): Promise<{
  success: boolean;
  productionManagerId?: string;
  productionManagerType?: 'TALENT' | 'ADMIN';
  productionManagerName?: string;
  productionManagerAvatar?: string;
  productionManagerRole?: string;
  productionManagerEmail?: string;
  productionManagerPhone?: string;
  status: ProductionManagerAssignmentStatus;
  pmOfferSentAt?: string;
  pmOfferDeadline?: string;
  pmOfferTimezone?: string;
  productionManagerCompensation?: PMCompensation;
  pmAssignmentHistory?: PMAssignmentEvent[];
  message?: string;
  error?: string;
}> {
  try {
    console.log(`🎬 [PM Assignment] Starting for order ${order.id}`);

    // Safety check: ensure allTalents is defined and is an array
    if (!allTalents || !Array.isArray(allTalents)) {
      console.error(`🎬 [PM Assignment] Błąd: allTalents is undefined or not an array`);
      return {
        success: false,
        status: 'FAILED',
        error: 'No talents data available'
      };
    }

    // 1) Znajdź wszystkich kandydatów - talenty z rolą PRODUCTION_MANAGER
    const candidates = allTalents.filter((talent) => {
      // Sprawdź czy ma rolę production_manager
      const hasRole = talent.roles?.some(
        (role) => role.name === 'production_manager'
      );

      if (!hasRole) return false;

      // Sprawdź czy jest certyfikowany - NEW: prefer canBeProductionManager
      const isCertified = talent.canBeProductionManager ?? talent.isHitroCertified;
      if (!isCertified) {
        console.log(`  ❌ Talent ${talent.name} nie jest certyfikowany jako opiekun produkcji`);
        return false;
      }

      // Sprawdź capacity (czy nie ma za dużo projektów)
      const maxProjects = talent.maxActiveManagedProjects || 3;
      const currentProjects = talent.currentActiveManagedProjects || 0;

      if (currentProjects >= maxProjects) {
        console.log(`  ❌ Talent ${talent.name} ma pełny capacity (${currentProjects}/${maxProjects})`);
        return false;
      }

      // Sprawdź dostępność czasową w kluczowych datach projektu
      // (preprodukcja + dzień zdjęciowy + start postprodukcji)
      const availability = checkAvailability(talent, order);
      if (!availability.available) {
        console.log(`  ❌ Talent ${talent.name} ma konflikty dostępności`);
        return false;
      }
      
      console.log(`  ✅ Talent ${talent.name} jest kandydatem`);
      return true;
    });

    console.log(`🎬 [PM Assignment] Znaleziono ${candidates.length} kandydatów`);

    // 2) Jeśli są kandydaci, wybierz najlepszego
    if (candidates.length > 0) {
      // Sortuj według:
      // - najmniejsza liczba aktualnie prowadzonych projektów
      // - najwyższy reliabilityScore
      // TODO: - najbliższa lokalizacja (jeśli projekt ma zdefiniowaną lokalizację)
      
      const sortedCandidates = candidates.sort((a, b) => {
        // Priorytet 1: Najmniej aktywnych projektów
        const aProjects = a.currentActiveManagedProjects || 0;
        const bProjects = b.currentActiveManagedProjects || 0;
        
        if (aProjects !== bProjects) {
          return aProjects - bProjects;
        }

        // Priorytet 2: Najwyższy reliability score
        const aScore = a.productionManagerScore || a.reliabilityScore || 0;
        const bScore = b.productionManagerScore || b.reliabilityScore || 0;
        
        return bScore - aScore;
      });

      const selected = sortedCandidates[0];
      
      console.log(`🎬 [PM Assignment] Wybrany: ${selected.name} (czeka na akceptację)`);

      // Calculate SLA deadline
      const now = new Date();
      const sentAt = now.toISOString();
      const timezone = 'Europe/Warsaw'; // TODO: Get from talent profile
      const deadline = calculatePMOfferDeadline(sentAt, timezone);
      
      // Calculate compensation (10% of project value or fixed 2000 PLN)
      const compensation: PMCompensation = {
        type: 'PERCENTAGE',
        percentage: 10,
        amount: undefined,
        estimatedTotal: order.totalPrice ? (order.totalPrice * 0.10) : 2000,
        currency: order.currency || 'PLN',
        description: 'Koordynacja zespołu, komunikacja z klientem, zarządzanie harmonogramem i jakością'
      };
      
      // Create assignment history event
      const historyEvent = createPMAssignmentEvent(
        selected.userId,
        selected.name,
        sentAt,
        deadline
      );

      // IMPORTANT: Set status to PENDING_ACCEPTANCE instead of ASSIGNED
      // Talent needs to accept before being fully assigned!
      return {
        success: true,
        productionManagerId: selected.userId,
        productionManagerType: 'TALENT',
        productionManagerName: selected.name,
        productionManagerAvatar: selected.avatar,
        productionManagerRole: 'Opiekun produkcji',
        status: 'PENDING_ACCEPTANCE', // ← Talent must accept first!
        pmOfferSentAt: sentAt,
        pmOfferDeadline: deadline,
        pmOfferTimezone: timezone,
        productionManagerCompensation: compensation,
        pmAssignmentHistory: [historyEvent],
        message: `${selected.name} został zaproponowany jako opiekun produkcji. Czeka na akceptację (deadline: ${new Date(deadline).toLocaleString('pl-PL')}).`,
      };
    }

    // 3) Jeśli brak talentów, przypisz domyślnego admina (automatycznie ASSIGNED)
    console.log(`🎬 [PM Assignment] Brak dostępnych talentów, przypisanie domyślnego admina`);

    return {
      success: true,
      productionManagerId: DEFAULT_ADMIN_PRODUCER.id,
      productionManagerType: 'ADMIN',
      productionManagerName: DEFAULT_ADMIN_PRODUCER.name,
      productionManagerAvatar: DEFAULT_ADMIN_PRODUCER.avatar,
      productionManagerRole: DEFAULT_ADMIN_PRODUCER.role,
      productionManagerEmail: DEFAULT_ADMIN_PRODUCER.email,
      productionManagerPhone: DEFAULT_ADMIN_PRODUCER.phone,
      status: 'ASSIGNED', // Admin doesn't need to accept
      message: 'Przypisano producenta HITRO jako opiekuna projektu.',
    };

  } catch (error) {
    console.error(`🎬 [PM Assignment] Błąd:`, error);

    // 4) W przypadku błędu, ustaw status FAILED
    return {
      success: false,
      status: 'FAILED',
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

/**
 * Sprawdź czy projekt ma przypisanego opiekuna produkcji
 */
export function hasProductionManager(order: Order): boolean {
  const result = (
    !!order.productionManagerId &&
    (order.productionManagerAssignmentStatus === 'ASSIGNED' || 
     order.productionManagerAssignmentStatus === 'ACCEPTED' ||
     order.productionManagerAssignmentStatus === 'PENDING_ACCEPTANCE')
  );
  
  console.log('✅ hasProductionManager:', {
    orderId: order.id,
    pmId: order.productionManagerId,
    status: order.productionManagerAssignmentStatus,
    result
  });
  
  return result;
}

/**
 * Sprawdź czy projekt może rozpocząć planowanie (czy ma opiekuna)
 */
export function canStartProjectPlanning(order: Order): boolean {
  return (
    (order.productionManagerAssignmentStatus === 'ASSIGNED' ||
     order.productionManagerAssignmentStatus === 'ACCEPTED' ||
     order.productionManagerAssignmentStatus === 'PENDING_ACCEPTANCE') &&
    !!order.productionManagerId
  );
}

/**
 * Sprawdź czy projekt może przejść do statusu IN_PRODUCTION
 */
export function canStartProduction(order: Order): boolean {
  return canStartProjectPlanning(order);
}

/**
 * Pobierz dane opiekuna produkcji dla wyświetlenia w UI
 */
export function getProductionManagerInfo(order: Order) {
  if (!order.productionManagerId || order.productionManagerAssignmentStatus !== 'ASSIGNED') {
    return null;
  }

  return {
    id: order.productionManagerId,
    name: order.productionManagerName || 'Opiekun produkcji',
    avatar: order.productionManagerAvatar || 'https://api.dicebear.com/7.x/avataaars/svg?seed=ProductionManager',
    role: order.productionManagerRole || 'Opiekun produkcji',
    type: order.productionManagerType || 'TALENT',
    assignedAt: order.productionManagerAssignedAt,
  };
}

/**
 * Aktualizuj licznik aktywnych projektów dla talentu
 */
export function updateTalentManagedProjects(
  talent: TalentProfile,
  increment: boolean
): TalentProfile {
  const current = talent.currentActiveManagedProjects || 0;
  const updated = increment ? current + 1 : Math.max(0, current - 1);

  return {
    ...talent,
    currentActiveManagedProjects: updated,
    managedProjectsHistory: [
      ...(talent.managedProjectsHistory || []),
    ],
  };
}

/**
 * Pobierz listę dostępnych opiekunów produkcji (dla admin UI)
 */
export function getAvailableProductionManagers(
  allTalents: TalentProfile[]
): Array<{
  id: string;
  name: string;
  avatar: string;
  type: 'TALENT' | 'ADMIN';
  isCertified: boolean;
  currentProjects: number;
  maxProjects: number;
  reliabilityScore: number;
  isAvailable: boolean;
  rating?: number;
  completedProjects?: number;
  activeProjects?: number;
  location?: string;
  averageScore?: number;
  email?: string;
  phone?: string;
  role?: string;
}> {
  // 1. Znajdź wszystkich talentów z rolą production_manager
  const talentManagers = allTalents
    .filter((talent) => 
      talent.roles?.some((role) => role.name === 'production_manager')
    )
    .map((talent) => ({
      id: talent.userId,
      name: talent.name,
      avatar: talent.avatar,
      type: 'TALENT' as const,
      isCertified: talent.canBeProductionManager ?? talent.isHitroCertified ?? false,
      currentProjects: talent.currentActiveManagedProjects || 0,
      maxProjects: talent.maxActiveManagedProjects || 3,
      reliabilityScore: talent.productionManagerScore || talent.reliabilityScore || 0,
      isAvailable: (talent.currentActiveManagedProjects || 0) < (talent.maxActiveManagedProjects || 3),
      rating: talent.averageRating,
      completedProjects: talent.completedProjects,
      activeProjects: talent.currentActiveManagedProjects || 0,
      location: talent.location,
      averageScore: talent.productionManagerScore || talent.reliabilityScore || 0,
      email: talent.email,
      phone: talent.phone,
      role: talent.tagline || 'Opiekun produkcji',
    }));

  // 2. Dodaj domyślnego admina
  const adminManagers = [
    {
      id: DEFAULT_ADMIN_PRODUCER.id,
      name: DEFAULT_ADMIN_PRODUCER.name,
      avatar: DEFAULT_ADMIN_PRODUCER.avatar,
      type: 'ADMIN' as const,
      isCertified: true,
      currentProjects: 0,
      maxProjects: 999,
      reliabilityScore: 100,
      isAvailable: true,
      rating: undefined,
      completedProjects: undefined,
      activeProjects: 0,
      location: undefined,
      averageScore: 100,
      email: DEFAULT_ADMIN_PRODUCER.email,
      phone: DEFAULT_ADMIN_PRODUCER.phone,
      role: DEFAULT_ADMIN_PRODUCER.role,
    },
  ];

  // 3. Połącz i posortuj
  const allManagers = [...talentManagers, ...adminManagers];
  
  // Sortuj: certyfikowani najpierw, potem według dostępności i score
  return allManagers.sort((a, b) => {
    // Priorytet 1: Certyfikowani
    if (a.isCertified !== b.isCertified) {
      return a.isCertified ? -1 : 1;
    }
    
    // Priorytet 2: Dostępni
    if (a.isAvailable !== b.isAvailable) {
      return a.isAvailable ? -1 : 1;
    }
    
    // Priorytet 3: Najmniej projektów
    if (a.currentProjects !== b.currentProjects) {
      return a.currentProjects - b.currentProjects;
    }
    
    // Priorytet 4: Najwyższy score
    return b.reliabilityScore - a.reliabilityScore;
  });
}

/**
 * Aktualizuj opiekuna produkcji dla projektu (ręcznie przez admina)
 */
export async function updateProductionManager(
  order: Order,
  newManagerId: string,
  newManagerType: 'TALENT' | 'ADMIN',
  allTalents: TalentProfile[]
): Promise<{
  success: boolean;
  order?: Order;
  error?: string;
}> {
  try {
    let managerName = '';
    let managerAvatar = '';
    let managerRole = '';

    if (newManagerType === 'TALENT') {
      // Znajdź talent po userId
      const talent = allTalents.find((t) => t.userId === newManagerId);
      
      if (!talent) {
        return {
          success: false,
          error: 'Nie znaleziono talentu o podanym ID',
        };
      }

      managerName = talent.name;
      managerAvatar = talent.avatar;
      managerRole = 'Opiekun produkcji';
    } else {
      // Admin
      managerName = DEFAULT_ADMIN_PRODUCER.name;
      managerAvatar = DEFAULT_ADMIN_PRODUCER.avatar;
      managerRole = DEFAULT_ADMIN_PRODUCER.role;
    }

    // Zaktualizuj order
    const updatedOrder: Order = {
      ...order,
      productionManagerId: newManagerId,
      productionManagerType: newManagerType,
      productionManagerName: managerName,
      productionManagerAvatar: managerAvatar,
      productionManagerRole: managerRole,
      productionManagerAssignedAt: new Date().toISOString(),
      productionManagerAssignmentStatus: 'ASSIGNED',
      updatedAt: new Date().toISOString(),
    };

    return {
      success: true,
      order: updatedOrder,
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}