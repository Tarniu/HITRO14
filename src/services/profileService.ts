/**
 * Profile Service - Manage user profiles
 */

import { TalentProfile, ClientProfile, AdminProfile, UserProfile } from '../types/userProfile';

// In-memory stores (production: Supabase)
const talentProfiles = new Map<string, TalentProfile>();
const clientProfiles = new Map<string, ClientProfile>();
const adminProfiles = new Map<string, AdminProfile>();

// ============================================================================
// TALENT PROFILE
// ============================================================================

export function createTalentProfile(
  profile: Omit<TalentProfile, 'createdAt' | 'updatedAt'>
): TalentProfile {
  const newProfile: TalentProfile = {
    ...profile,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  talentProfiles.set(profile.userId, newProfile);
  saveToStorage();
  return newProfile;
}

export function getTalentProfile(userId: string): TalentProfile | null {
  return talentProfiles.get(userId) || null;
}

export function updateTalentProfile(
  userId: string,
  updates: Partial<TalentProfile>
): TalentProfile | null {
  const existing = talentProfiles.get(userId);
  if (!existing) return null;

  const updated: TalentProfile = {
    ...existing,
    ...updates,
    updatedAt: new Date().toISOString(),
  };

  talentProfiles.set(userId, updated);
  saveToStorage();
  return updated;
}

export function getAllTalentProfiles(): TalentProfile[] {
  return Array.from(talentProfiles.values());
}

// Get talents by role
export function getTalentsByRole(role: string): TalentProfile[] {
  return Array.from(talentProfiles.values()).filter((p) => p.roles.includes(role as any));
}

// Get talents by skill
export function getTalentsBySkill(skillName: string, minLevel: number = 1): TalentProfile[] {
  return Array.from(talentProfiles.values()).filter((p) =>
    p.skills.some((s) => s.name.toLowerCase() === skillName.toLowerCase() && s.level >= minLevel)
  );
}

// Get client-facing talents only
export function getClientFacingTalents(): TalentProfile[] {
  return Array.from(talentProfiles.values()).filter((p) => p.clientFacing === true);
}

// Get available talents (active status)
export function getAvailableTalents(): TalentProfile[] {
  return Array.from(talentProfiles.values()).filter((p) => p.status === 'active');
}

// ============================================================================
// CLIENT PROFILE
// ============================================================================

export function createClientProfile(
  profile: Omit<ClientProfile, 'createdAt' | 'updatedAt'>
): ClientProfile {
  const newProfile: ClientProfile = {
    ...profile,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  clientProfiles.set(profile.userId, newProfile);
  saveToStorage();
  return newProfile;
}

export function getClientProfile(userId: string): ClientProfile | null {
  return clientProfiles.get(userId) || null;
}

export function updateClientProfile(
  userId: string,
  updates: Partial<ClientProfile>
): ClientProfile | null {
  const existing = clientProfiles.get(userId);
  if (!existing) return null;

  const updated: ClientProfile = {
    ...existing,
    ...updates,
    updatedAt: new Date().toISOString(),
  };

  clientProfiles.set(userId, updated);
  saveToStorage();
  return updated;
}

export function getAllClientProfiles(): ClientProfile[] {
  return Array.from(clientProfiles.values());
}

// Add brand to client
export function addClientBrand(userId: string, brand: Omit<any, 'id'>): ClientProfile | null {
  const profile = clientProfiles.get(userId);
  if (!profile) return null;

  const newBrand = {
    ...brand,
    id: `brand_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
  };

  profile.brands.push(newBrand);
  profile.updatedAt = new Date().toISOString();

  clientProfiles.set(userId, profile);
  saveToStorage();
  return profile;
}

// Update brand
export function updateClientBrand(
  userId: string,
  brandId: string,
  updates: Partial<any>
): ClientProfile | null {
  const profile = clientProfiles.get(userId);
  if (!profile) return null;

  const brandIndex = profile.brands.findIndex((b) => b.id === brandId);
  if (brandIndex === -1) return null;

  profile.brands[brandIndex] = {
    ...profile.brands[brandIndex],
    ...updates,
  };
  profile.updatedAt = new Date().toISOString();

  clientProfiles.set(userId, profile);
  saveToStorage();
  return profile;
}

// Delete brand
export function deleteClientBrand(userId: string, brandId: string): ClientProfile | null {
  const profile = clientProfiles.get(userId);
  if (!profile) return null;

  profile.brands = profile.brands.filter((b) => b.id !== brandId);
  if (profile.defaultBrandId === brandId) {
    profile.defaultBrandId = profile.brands[0]?.id;
  }
  profile.updatedAt = new Date().toISOString();

  clientProfiles.set(userId, profile);
  saveToStorage();
  return profile;
}

// ============================================================================
// ADMIN PROFILE
// ============================================================================

export function createAdminProfile(
  profile: Omit<AdminProfile, 'createdAt' | 'updatedAt'>
): AdminProfile {
  const newProfile: AdminProfile = {
    ...profile,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  adminProfiles.set(profile.userId, newProfile);
  saveToStorage();
  return newProfile;
}

export function getAdminProfile(userId: string): AdminProfile | null {
  return adminProfiles.get(userId) || null;
}

export function updateAdminProfile(
  userId: string,
  updates: Partial<AdminProfile>
): AdminProfile | null {
  const existing = adminProfiles.get(userId);
  if (!existing) return null;

  const updated: AdminProfile = {
    ...existing,
    ...updates,
    updatedAt: new Date().toISOString(),
  };

  adminProfiles.set(userId, updated);
  saveToStorage();
  return updated;
}

export function getAllAdminProfiles(): AdminProfile[] {
  return Array.from(adminProfiles.values());
}

// Get admins by role
export function getAdminsByRole(role: string): AdminProfile[] {
  return Array.from(adminProfiles.values()).filter((p) => p.adminRole === role);
}

// ============================================================================
// GENERIC
// ============================================================================

export function getUserProfile(userId: string, userType: 'client' | 'talent' | 'admin'): UserProfile | null {
  switch (userType) {
    case 'talent':
      return getTalentProfile(userId);
    case 'client':
      return getClientProfile(userId);
    case 'admin':
      return getAdminProfile(userId);
  }
}

// ============================================================================
// STORAGE
// ============================================================================

function saveToStorage() {
  try {
    localStorage.setItem('talentProfiles', JSON.stringify(Array.from(talentProfiles.entries())));
    localStorage.setItem('clientProfiles', JSON.stringify(Array.from(clientProfiles.entries())));
    localStorage.setItem('adminProfiles', JSON.stringify(Array.from(adminProfiles.entries())));
  } catch (error) {
    console.error('Failed to save profiles:', error);
  }
}

export function loadProfiles() {
  try {
    const talentData = localStorage.getItem('talentProfiles');
    if (talentData) {
      const entries = JSON.parse(talentData);
      entries.forEach(([userId, profile]: [string, TalentProfile]) => {
        talentProfiles.set(userId, profile);
      });
    }

    const clientData = localStorage.getItem('clientProfiles');
    if (clientData) {
      const entries = JSON.parse(clientData);
      entries.forEach(([userId, profile]: [string, ClientProfile]) => {
        clientProfiles.set(userId, profile);
      });
    }

    const adminData = localStorage.getItem('adminProfiles');
    if (adminData) {
      const entries = JSON.parse(adminData);
      entries.forEach(([userId, profile]: [string, AdminProfile]) => {
        adminProfiles.set(userId, profile);
      });
    }

    console.log('✅ Loaded profiles:', {
      talents: talentProfiles.size,
      clients: clientProfiles.size,
      admins: adminProfiles.size,
    });
  } catch (error) {
    console.error('Failed to load profiles:', error);
  }
}

// Initialize
loadProfiles();

export default {
  // Talent
  createTalentProfile,
  getTalentProfile,
  updateTalentProfile,
  getAllTalentProfiles,
  getTalentsByRole,
  getTalentsBySkill,
  getClientFacingTalents,
  getAvailableTalents,

  // Client
  createClientProfile,
  getClientProfile,
  updateClientProfile,
  getAllClientProfiles,
  addClientBrand,
  updateClientBrand,
  deleteClientBrand,

  // Admin
  createAdminProfile,
  getAdminProfile,
  updateAdminProfile,
  getAllAdminProfiles,
  getAdminsByRole,

  // Generic
  getUserProfile,
};
