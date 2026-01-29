import { Order, OrderTask, TaskAssignment, RoleName, Role } from '../App';

/**
 * Walidacja zasad unikalności ról "owner"
 * 
 * Zgodnie z dokumentacją: role editor, director, colorist są typu "owner"
 * i mogą występować tylko RAZ (jako isOwnerRole=true) na poziomie całego projektu.
 */

export type OwnerRoleValidationError = {
  code: 'DUPLICATE_OWNER_ROLE' | 'INVALID_ROLE' | 'MISSING_REQUIRED_ROLE';
  message: string;
  severity: 'critical' | 'warning' | 'info';
  conflictingAssignments?: TaskAssignment[];
};

/**
 * Sprawdza czy dana rola jest typu "owner"
 */
export function isOwnerRoleType(roleName: RoleName): boolean {
  const ownerRoles: RoleName[] = ['editor', 'director', 'colorist'];
  return ownerRoles.includes(roleName);
}

/**
 * Sprawdza czy w zamówieniu istnieje już owner dla danej roli
 */
export function findExistingOwner(
  order: Order,
  roleName: RoleName
): TaskAssignment | null {
  if (!order.tasks) return null;
  
  for (const task of order.tasks) {
    const ownerAssignment = task.assignments.find(
      a => a.role === roleName && a.isOwnerRole === true
    );
    if (ownerAssignment) {
      return ownerAssignment;
    }
  }
  
  return null;
}

/**
 * Waliduje próbę dodania nowego assignment dla roli owner
 */
export function validateOwnerRoleAssignment(
  order: Order,
  newAssignment: Partial<TaskAssignment>
): OwnerRoleValidationError | null {
  // Jeśli to nie jest owner role, lub isOwnerRole=false, nie ma problemu
  if (!newAssignment.role || !newAssignment.isOwnerRole) {
    return null;
  }
  
  // Sprawdź czy ta rola jest typu owner
  if (!isOwnerRoleType(newAssignment.role)) {
    return null;
  }
  
  // Znajdź istniejącego ownera dla tej roli
  const existingOwner = findExistingOwner(order, newAssignment.role);
  
  // Jeśli istnieje i to nie jest ten sam talent, zwróć błąd
  if (existingOwner && existingOwner.talentId !== newAssignment.talentId) {
    return {
      code: 'DUPLICATE_OWNER_ROLE',
      message: `Rola ${getRoleDisplayName(newAssignment.role)} jest już obsadzona przez ${existingOwner.talentName} w tym projekcie. Nie możesz dodać kolejnego owner dla tej roli. Sugestia: Zmień przypisaną osobę ALBO ustaw isOwnerRole=false dla pomocniczego ${getRoleDisplayName(newAssignment.role)}.`,
      severity: 'critical',
      conflictingAssignments: [existingOwner]
    };
  }
  
  return null;
}

/**
 * Waliduje cały projekt pod kątem duplikatów owner roles
 */
export function validateOrderOwnerRoles(order: Order): OwnerRoleValidationError[] {
  const errors: OwnerRoleValidationError[] = [];
  
  if (!order.tasks) return errors;
  
  // Dla każdej roli owner, sprawdź czy nie ma duplikatów
  const ownerRoles: RoleName[] = ['editor', 'director', 'colorist'];
  
  for (const roleName of ownerRoles) {
    const ownerAssignments: TaskAssignment[] = [];
    
    // Zbierz wszystkie assignments z isOwnerRole=true dla tej roli
    for (const task of order.tasks) {
      const owners = task.assignments.filter(
        a => a.role === roleName && a.isOwnerRole === true
      );
      ownerAssignments.push(...owners);
    }
    
    // Jeśli jest więcej niż jeden owner (różni talenci), to błąd
    if (ownerAssignments.length > 1) {
      const uniqueTalents = new Set(ownerAssignments.map(a => a.talentId));
      if (uniqueTalents.size > 1) {
        errors.push({
          code: 'DUPLICATE_OWNER_ROLE',
          message: `Znaleziono ${uniqueTalents.size} różnych talentów przypisanych jako owner dla roli ${getRoleDisplayName(roleName)}. Tylko jeden talent może być owner w tej roli.`,
          severity: 'critical',
          conflictingAssignments: ownerAssignments
        });
      }
    }
  }
  
  return errors;
}

/**
 * Sprawdza czy dany talent może zostać przypisany do wielu tasków jako owner
 * (to jest DOZWOLONE - ten sam owner editor w wielu taskach montażowych)
 */
export function canTalentBeOwnerInMultipleTasks(
  order: Order,
  talentId: string,
  roleName: RoleName
): boolean {
  // TAK - ten sam talent może być ownerem w wielu taskach
  // (np. główny editor w task montażu, task poprawek, task finalnego exportu)
  
  // Sprawdź tylko czy nie ma INNEGO talentu jako owner dla tej roli
  const existingOwner = findExistingOwner(order, roleName);
  
  if (!existingOwner) {
    return true; // Brak ownera, może zostać
  }
  
  return existingOwner.talentId === talentId; // OK jeśli to ten sam talent
}

/**
 * Pomocnicza funkcja do wyświetlania nazw ról
 */
export function getRoleDisplayName(roleName: RoleName): string {
  const displayNames: Record<RoleName, string> = {
    'director': 'DIRECTOR',
    'camera_operator': 'Camera Operator',
    'editor': 'EDITOR',
    'colorist': 'COLORIST',
    'sound_engineer': 'Sound Engineer',
    'photographer': 'Photographer',
    'motion_designer': 'Motion Designer',
    'gaffer': 'Gaffer',
    'grip': 'Grip',
    'producer': 'Producer'
  };
  
  return displayNames[roleName] || roleName;
}

/**
 * Zwraca listę wszystkich owner assignments w projekcie
 */
export function getOrderOwnerAssignments(order: Order): Map<RoleName, TaskAssignment> {
  const owners = new Map<RoleName, TaskAssignment>();
  
  if (!order.tasks) return owners;
  
  for (const task of order.tasks) {
    for (const assignment of task.assignments) {
      if (assignment.isOwnerRole && isOwnerRoleType(assignment.role)) {
        // Jeśli jeszcze nie ma ownera dla tej roli, dodaj
        if (!owners.has(assignment.role)) {
          owners.set(assignment.role, assignment);
        }
      }
    }
  }
  
  return owners;
}

/**
 * Przykładowe użycie w UI - przed dodaniem nowego assignment:
 * 
 * const newAssignment = {
 *   role: 'editor',
 *   talentId: 'talent_123',
 *   isOwnerRole: true,
 *   ...
 * };
 * 
 * const error = validateOwnerRoleAssignment(order, newAssignment);
 * if (error) {
 *   alert(error.message);
 *   return;
 * }
 * 
 * // Dodaj assignment...
 */
