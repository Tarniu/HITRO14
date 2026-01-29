import { User } from '../App';

// ============================================================================
// SHARED USER DATA (Locations, Availability, Gear)
// ============================================================================

export type UserLocation = {
  id: string;
  label: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  postalCode?: string;
  country?: string;
  notes?: string;
  isDefaultShootLocation?: boolean;
};

export type UserAvailability = {
  weeklySlots: WeeklyAvailabilitySlot[];
  exceptions: AvailabilityException[];
};

export type GearCategory =
  | 'CAMERA'
  | 'LENS'
  | 'AUDIO'
  | 'LIGHT'
  | 'STABILIZER'
  | 'DRONE'
  | 'ACCESSORY'
  | 'OTHER';

export type TalentGearItem = {
  id: string;
  category: GearCategory;
  brand: string;
  model: string;
  description?: string;
  owned: boolean;
  createdAt: string;
};

// ============================================================================
// TALENT PROFILE
// ============================================================================

export type TalentRole =
  | 'director' // Reżyser
  | 'dop' // DOP / Camera Operator
  | 'camera_operator' // Operator kamery
  | 'gaffer' // Gaffer / Światło
  | 'sound_engineer' // Dźwiękowiec
  | 'editor' // Montażysta
  | 'colorist' // Korektor barwny
  | 'motion_designer' // Motion Designer
  | 'photographer' // Fotograf
  | 'drone_operator' // Operator drona
  | 'producer' // Producent
  | 'scriptwriter' // Scenarzysta
  | 'stylist' // Stylista
  | 'makeup_artist' // Charakteryzator
  | 'actor' // Aktor
  | 'voice_talent' // Lektor
  | 'brand_specialist' // Brand Specialist & Creative Director
  | 'other'; // Inne

export type SkillLevel = 1 | 2 | 3 | 4 | 5;

export type TalentSkill = {
  name: string;
  level: SkillLevel; // 1 = Beginner, 5 = Expert
  category?: 'technical' | 'creative' | 'soft';
  verified?: boolean; // Zweryfikowane przez HITRO
};

export type Equipment = {
  cameras?: string[]; // np. ["Sony A7S III", "Canon R5"]
  lenses?: string[]; // np. ["Canon 24-70mm f/2.8", "Sigma 50mm f/1.4"]
  lighting?: string[]; // np. ["Aputure 300d II", "Godox SL60W"]
  audio?: string[]; // np. ["Rode NTG5", "Zoom H6"]
  other?: string[]; // np. ["DJI Ronin RS3", "Gimbal"]
};

export type WorkPreferences = {
  preferredHours?: 'day' | 'night' | 'flexible'; // Preferowane godziny
  weekendsAvailable?: boolean; // Dostępny w weekendy
  remoteWork?: boolean; // Praca zdalna (dla montażystów, etc.)
  travelWillingness?: 'local' | 'national' | 'international'; // Gotowość do wyjazdów
  minProjectDuration?: number; // Minimalna długość projektu (dni)
  maxProjectDuration?: number; // Maksymalna długość projektu (dni)
};

// NEW: Weekly availability slot (for profile format)
export type WeeklyAvailabilitySlot = {
  dayOfWeek: 0 | 1 | 2 | 3 | 4 | 5 | 6; // 0 = Sunday, 6 = Saturday
  from: string; // Time in HH:mm format (e.g., "09:00")
  to: string; // Time in HH:mm format (e.g., "17:00")
};

// NEW: Availability exception (blackout dates or special availability)
export type AvailabilityException = {
  date: string; // ISO date string (e.g., "2025-01-15")
  type: 'unavailable' | 'limited' | 'available'; // Exception type
  from?: string; // Time in HH:mm format (optional for limited/available)
  to?: string; // Time in HH:mm format (optional for limited/available)
  reason?: string; // Optional reason/note
};

export type TalentReputation = {
  totalProjects: number; // Liczba projektów w HITRO
  completedProjects: number; // Ukończone projekty
  averageRating: number; // Średnia ocena (0-5)
  highlights?: string[]; // np. ["5 teledysków", "10 reklam", "Współpraca z X"]
  badges?: Array<{
    // Odznaki
    id: string;
    name: string; // np. "Reliable Pro", "Fast Turnaround"
    icon: string;
    earnedAt: string;
  }>;
};

export type TalentProfile = {
  // Podstawowe dane
  userId: string;
  profilePicture?: string; // URL zdjęcia
  firstName: string;
  lastName: string;
  pseudonym?: string; // Pseudonim artystyczny
  city?: string;
  country?: string;
  languages?: string[]; // np. ["Polish", "English", "German"]
  bio?: string; // Krótkie bio

  // Umiejętności i role
  roles: TalentRole[]; // Główne role
  skills: TalentSkill[]; // Umiejętności z poziomem
  clientFacing: boolean; // Czy może pracować bezpośrednio z klientem

  // Sprzęt
  equipment?: Equipment;

  // Dostępność i tryb pracy
  workPreferences?: WorkPreferences;
  availabilityCalendar?: string; // Link do kalendarza lub JSON z dostępnością

  // Historia i reputacja
  reputation?: TalentReputation;

  // Portfolio
  portfolioUrl?: string;
  showreelUrl?: string;
  socialMedia?: {
    instagram?: string;
    linkedin?: string;
    vimeo?: string;
    youtube?: string;
  };

  // System fields
  createdAt: string;
  updatedAt: string;
  verified?: boolean; // Zweryfikowany przez HITRO
  status?: 'active' | 'inactive' | 'on_break';
  
  // NEW: Reliability metrics dla Brand Consultations
  reliabilityMetrics?: TalentReliabilityMetrics;
  reliabilityBadge?: ReliabilityBadge;
  
  // NEW: Scheduled consultations (for Brand Specialists)
  scheduledConsultations?: Array<ConsultationStatus & { brandId: string; clientId: string }>;
  
  // NEW: PM CAPACITY SETTINGS
  pmMaxUnits?: number; // Admin override for max capacity (if null, uses preference)
  pmCapacityPreference?: 'CONSERVATIVE' | 'BALANCED' | 'AGGRESSIVE'; // PM's workload preference
  pmCurrentUnitsCache?: number; // Cached current units (recalculated on project changes)
  pmActiveProjectCount?: number; // Cached active project count
  pmLastCapacityUpdateAt?: string; // ISO timestamp of last capacity recalculation
};

// ============================================================================
// CLIENT PROFILE
// ============================================================================

export type ClientBrand = {
  id: string;
  name: string;
  logo?: string; // URL logo
  description?: string;
  brandVoice: {
    tone:
      | 'formal' // Formalny
      | 'casual' // Luźny
      | 'ironic' // Ironiczny
      | 'luxury' // Luksusowy
      | 'friendly' // Przyjazny
      | 'professional' // Profesjonalny
      | 'playful' // Zabawny
      | 'serious'; // Poważny
    keywords?: string[]; // Słowa kluczowe marki
  };
  colors?: string[]; // Brand colors (hex)
  links?: {
    website?: string;
    instagram?: string;
    facebook?: string;
    linkedin?: string;
    tiktok?: string;
  };
  industry?: string; // Branża (np. "Tech", "Fashion", "Food")
};

export type BrandAssetType = 
  | 'logo'
  | 'photos'
  | 'graphics'
  | 'fonts'
  | 'brandbook'
  | 'reference_videos'
  | 'other';

export type BrandAsset = {
  id: string;
  name: string;
  type: BrandAssetType;
  url: string; // Direct link to asset
  notes?: string; // How to use this asset
  tags?: string[]; // Tags for searching
  addedBy: string; // User ID who added this
  createdAt: string; // ISO timestamp
  updatedAt?: string;
};

export type BrandDirectory = {
  // Main directory link (Google Drive / Notion / Dropbox / OneDrive / Frame.io)
  directoryUrl?: string; // Optional if assets are provided
  directoryType?: 'google_drive' | 'notion' | 'dropbox' | 'onedrive' | 'frameio' | 'other';
  
  // Brand book
  brandBookUrl?: string;
  brandBookInDirectory?: boolean; // If true, brand book is in directory
  
  // Individual assets (optional, can be empty if directoryUrl is provided)
  assets?: BrandAsset[];
  
  // Usage guidelines
  usageGuidelines?: string; // Rich text / markdown - dos/donts, tone, forbidden things
  
  // Metadata
  lastUpdatedAt?: string;
  lastUpdatedBy?: string; // User ID
};

export type ContentPreference = {
  preferredTypes?: Array<
    | 'commercial' // Reklamy
    | 'explainer' // Explainer video
    | 'social_media' // Social media
    | 'corporate' // Korporacyjny
    | 'event' // Eventowy
    | 'product' // Produktowy
    | 'testimonial' // Testimonial
    | 'educational' // Edukacyjny
  >;
  visualStyle?:
    | 'classic' // Klasyczny
    | 'cinematic' // Filmowy
    | 'social' // Social media style
    | 'experimental' // Eksperymentalny
    | 'documentary' // Dokumentalny
    | 'modern'; // Nowoczesny
  qualityVsBudget?: number; // 0-100 (0 = budżet, 100 = jakość)
  averageBudget?: {
    min: number;
    max: number;
    currency: string;
  };
};

export type ClientAvailability = {
  phoneCallsAvailable?: Array<{
    day: 'monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday' | 'saturday' | 'sunday';
    timeFrom: string; // HH:mm
    timeTo: string; // HH:mm
  }>;
  reviewResponseTime?: '24h' | '48h' | '1week' | 'flexible'; // Czas odpowiedzi na review
  canAttendShooting?: boolean; // Może uczestniczyć w nagraniach
  preferredCommunication?: 'email' | 'phone' | 'whatsapp' | 'slack' | 'teams';
};

export type ClientEngagementLevel =
  | 'hands_on' // Chcę decydować o większości rzeczy
  | 'balanced' // Balans - decyduję o kluczowych rzeczach
  | 'hands_off'; // Chcę tylko akceptować kluczowe etapy

export type ClientProfile = {
  // Podstawowe dane
  userId: string;
  profilePicture?: string;
  companyName?: string;
  firstName: string;
  lastName: string;
  position?: string; // Stanowisko
  phone?: string; // Numer telefonu
  city?: string;
  country?: string;
  languages?: string[];

  // Moje marki
  brands: ClientBrand[];
  defaultBrandId?: string; // Domyślna marka

  // Preferencje i styl
  contentPreferences?: ContentPreference;

  // Dostępność
  availability?: ClientAvailability;

  // Poziom zaangażowania
  engagementLevel: ClientEngagementLevel;

  // Historia
  totalOrders?: number;
  activeOrders?: number;
  completedOrders?: number;
  totalSpent?: number;
  currency?: string;

  // NEW: Credit System (for consultation no-show compensation)
  creditBalance?: {
    totalMinutes: number;        // Total credit minutes available
    transactions: Array<{
      id: string;
      type: 'EARNED' | 'USED' | 'EXPIRED';
      minutes: number;
      reason: string;
      consultationId?: string;
      createdAt: string;
      expiresAt?: string;
    }>;
    lastUpdated: string;
  };

  // System fields
  createdAt: string;
  updatedAt: string;
  verified?: boolean;
  status?: 'active' | 'inactive';
};

// ============================================================================
// ADMIN PROFILE
// ============================================================================

export type AdminRole =
  | 'owner' // Właściciel
  | 'producer' // Producent
  | 'coordinator' // Koordynator
  | 'account_manager' // Account Manager
  | 'finance' // Finanse
  | 'operations'; // Operacje

export type AdminResponsibility = {
  projectTypes?: string[]; // Typy projektów którymi się zajmuje
  clients?: string[]; // ID klientów pod opieką
  talents?: string[]; // ID talentów pod opieką
  maxConcurrentProjects?: number; // Max jednoczesnych projektów
};

export type AdminProfile = {
  // Podstawowe dane
  userId: string;
  profilePicture?: string;
  firstName: string;
  lastName: string;

  // Rola w strukturze
  adminRole: AdminRole;
  responsibilities?: AdminResponsibility;

  // Kontakt
  phone?: string;
  email: string;
  languages?: string[];

  // Statystyki
  totalProjectsManaged?: number;
  activeProjects?: number;
  averageProjectRating?: number;

  // System fields
  createdAt: string;
  updatedAt: string;
  status?: 'active' | 'inactive' | 'on_leave';
};

// ============================================================================
// UNIFIED PROFILE TYPE
// ============================================================================

export type UserProfile = TalentProfile | ClientProfile | AdminProfile;

// ============================================================================
// LABELS & CONFIGS
// ============================================================================

export const TALENT_ROLE_LABELS: Record<TalentRole, { pl: string; en: string; icon: string }> = {
  director: { pl: 'Reżyser', en: 'Director', icon: '🎬' },
  dop: { pl: 'DOP / Operator kamery', en: 'DOP / Camera Operator', icon: '📹' },
  camera_operator: { pl: 'Operator kamery', en: 'Camera Operator', icon: '🎥' },
  gaffer: { pl: 'Gaffer / Światło', en: 'Gaffer / Lighting', icon: '💡' },
  sound_engineer: { pl: 'Dźwiękowiec', en: 'Sound Engineer', icon: '🎙️' },
  editor: { pl: 'Montażysta', en: 'Editor', icon: '✂️' },
  colorist: { pl: 'Korektor barwny', en: 'Colorist', icon: '🎨' },
  motion_designer: { pl: 'Motion Designer', en: 'Motion Designer', icon: '🎞️' },
  photographer: { pl: 'Fotograf', en: 'Photographer', icon: '📸' },
  drone_operator: { pl: 'Operator drona', en: 'Drone Operator', icon: '🚁' },
  producer: { pl: 'Producent', en: 'Producer', icon: '🎯' },
  scriptwriter: { pl: 'Scenarzysta', en: 'Scriptwriter', icon: '📝' },
  stylist: { pl: 'Stylista', en: 'Stylist', icon: '👗' },
  makeup_artist: { pl: 'Charakteryzator', en: 'Makeup Artist', icon: '💄' },
  actor: { pl: 'Aktor', en: 'Actor', icon: '🎭' },
  voice_talent: { pl: 'Lektor', en: 'Voice Talent', icon: '🎤' },
  brand_specialist: { pl: 'Brand Specialist & Creative Director', en: 'Brand Specialist & Creative Director', icon: '💼' },
  other: { pl: 'Inne', en: 'Other', icon: '⭐' },
};

export const SKILL_LEVEL_LABELS: Record<SkillLevel, { pl: string; en: string; color: string }> = {
  1: { pl: 'Początkujący', en: 'Beginner', color: 'bg-gray-100 text-gray-800' },
  2: { pl: 'Podstawowy', en: 'Basic', color: 'bg-blue-100 text-blue-800' },
  3: { pl: 'Średniozaawansowany', en: 'Intermediate', color: 'bg-green-100 text-green-800' },
  4: { pl: 'Zaawansowany', en: 'Advanced', color: 'bg-orange-100 text-orange-800' },
  5: { pl: 'Ekspert', en: 'Expert', color: 'bg-purple-100 text-purple-800' },
};

export const ENGAGEMENT_LEVEL_LABELS: Record<
  ClientEngagementLevel,
  { pl: string; en: string; description: { pl: string; en: string } }
> = {
  hands_on: {
    pl: 'Zaangażowany',
    en: 'Hands-on',
    description: {
      pl: 'Chcę decydować o większości rzeczy i być aktywnie zaangażowany',
      en: 'I want to decide on most things and be actively involved',
    },
  },
  balanced: {
    pl: 'Zbalansowany',
    en: 'Balanced',
    description: {
      pl: 'Chcę decydować o kluczowych etapach, reszta może iść automatycznie',
      en: 'I want to decide on key stages, the rest can go automatically',
    },
  },
  hands_off: {
    pl: 'Delegujący',
    en: 'Hands-off',
    description: {
      pl: 'Chcę tylko akceptować kluczowe etapy, prowadźcie projekt',
      en: 'I only want to approve key stages, you lead the project',
    },
  },
};

// Helper: Check if talent is suitable for client-facing role
export function isTalentClientFacing(profile: TalentProfile): boolean {
  return profile.clientFacing === true;
}

// Helper: Get talent skill level
export function getTalentSkillLevel(
  profile: TalentProfile,
  skillName: string
): SkillLevel | null {
  const skill = profile.skills.find((s) => s.name.toLowerCase() === skillName.toLowerCase());
  return skill ? skill.level : null;
}

// Helper: Check if talent has role
export function talentHasRole(profile: TalentProfile, role: TalentRole): boolean {
  return profile.roles.includes(role);
}

// Helper: Get client's default brand
export function getDefaultBrand(profile: ClientProfile): ClientBrand | null {
  if (profile.defaultBrandId) {
    return profile.brands.find((b) => b.id === profile.defaultBrandId) || null;
  }
  return profile.brands[0] || null;
}

// Helper: Check if client prefers high quality over budget
export function isClientQualityFocused(profile: ClientProfile): boolean {
  return (profile.contentPreferences?.qualityVsBudget || 50) > 60;
}

// Helper: Get recommended task count based on engagement level
export function getRecommendedClientTaskCount(level: ClientEngagementLevel): number {
  switch (level) {
    case 'hands_on':
      return 15; // Dużo tasków klienta
    case 'balanced':
      return 8; // Średnio tasków
    case 'hands_off':
      return 3; // Tylko kluczowe approvals
  }
}

// ============================================================================
// BRAND TYPE ALIAS (for compatibility)
// ============================================================================

// Consultation Status Type
export type ConsultationSessionStatus = 
  | 'Scheduled'           // Zaplanowana, talent jeszcze nie zaakceptował
  | 'TalentAccepted'      // Talent zaakceptował (nieodwołalnie)
  | 'StartingSoon'        // 15 min przed startem
  | 'InProgress'          // Trwa
  | 'Completed'           // Zakończona sukcesem
  | 'TalentLate'          // Talent się spóźnia (5-10 min)
  | 'TalentNoShow'        // Talent nie pojawił się (>10 min)
  | 'ClientNoShow'        // Klient nie pojawił się
  | 'Rescheduled'         // Przełożona
  | 'RecoveredWithBackup' // Uratowana zastępstwem
  | 'Cancelled';          // Anulowana

export type ConsultationStatus = {
  isBooked: boolean;
  type?: 'short' | 'full';
  scheduledDate?: string; // "poniedziałek, 6 stycznia 2025"
  scheduledTime?: string; // "10:00"
  scheduledDateTime?: string; // ISO datetime dla logiki czasowej
  isPaid?: boolean;
  isCompleted?: boolean;
  wasNoShow?: boolean;
  brandId?: string;
  brandName?: string;
  specialistName?: string;
  specialistAvatar?: string;
  specialistRole?: string;
  specialistId?: string; // ID konsultanta/talenta
  meetingLink?: string; // Link do Google Meet / Zoom / Teams
  summary?: string; // Post-consultation summary
  recommendations?: string[]; // List of recommendations
  completedAt?: string; // ISO datetime
  noShowAt?: string; // ISO datetime
  
  // NEW: Pricing & booking details
  price?: number;
  duration?: number; // Duration in minutes
  currency?: string;
  status?: 
    | 'SCHEDULED_AWAITING_CONFIRMATION' 
    | 'CONFIRMED' 
    | 'IN_PROGRESS'                    // Call started (both joined) - NEW
    | 'COMPLETED' 
    | 'NO_SHOW'                         // Legacy - use granular below
    | 'MISSED_CLIENT_NO_SHOW'           // Client didn't join - NEW
    | 'MISSED_CONSULTANT_NO_SHOW'       // Consultant didn't join - NEW
    | 'MISSED_BOTH_ABSENT'              // Neither joined - NEW
    | 'DISPUTED'                        // Conflicting claims - NEW
    | 'TECHNICAL_FAILURE'               // Tech issues - NEW
    | 'CANCELLED' 
    | 'RESCHEDULED';
  bookingDate?: string; // ISO datetime when booking was made
  bookingId?: string;
  assignedSpecialistId?: string;
  assignedSpecialistName?: string;
  location?: string;
  
  // NEW: Attendance tracking (for no-show detection & evidence)
  attendance?: {
    clientJoinedAt?: string;           // ISO timestamp when client joined
    consultantJoinedAt?: string;       // ISO timestamp when consultant joined
    clientLeftAt?: string;             // ISO timestamp when client left
    consultantLeftAt?: string;         // ISO timestamp when consultant left
    actualDurationMinutes?: number;    // Actual call duration
    joinedVia?: 'web' | 'mobile';      // How they joined
    clientRunningLate?: boolean;       // Client clicked "I'm running late"
    consultantRunningLate?: boolean;   // Consultant clicked "I'm running late"
    runningLateNotifiedAt?: string;    // ISO timestamp of late notification
    gracePeriodExtended?: boolean;     // Grace period extended to 15 min
  };
  
  // NEW: Production Manager (who oversees the consultation)
  productionManagerId?: string;
  productionManagerName?: string;
  productionManagerAvatar?: string;
  productionManagerRole?: string;
  productionManagerPhone?: string;
  productionManagerEmail?: string;
  
  // NEW: Reschedule Proposal (Admin → Client approval workflow)
  rescheduleProposal?: {
    proposedBy: 'ADMIN' | 'CLIENT' | 'TALENT'; // Who initiated the proposal
    proposedByUserId?: string; // User ID of proposer
    proposedByUserName?: string; // Name of proposer
    proposedDate: string; // New proposed date (ISO format "2026-01-10")
    proposedTime: string; // New proposed time ("14:00")
    proposedDateTime: string; // Full ISO datetime
    reason?: string; // Reason for rescheduling
    status: 'PENDING_CLIENT_APPROVAL' | 'PENDING_TALENT_APPROVAL' | 'PENDING_ADMIN_APPROVAL' | 'ACCEPTED' | 'REJECTED';
    proposedAt: string; // ISO datetime when proposal was created
    respondedAt?: string; // ISO datetime when client responded
  };
};

// NEW: Talent Reliability Metrics
export type TalentReliabilityMetrics = {
  onTimeRate: number; // Procent punktualnych sesji (0-100)
  noShowCount: number; // Liczba no-show w ostatnich 90 dniach
  lateCount: number; // Liczba spóźnień w ostatnich 90 dniach
  totalConsultations: number; // Łączna liczba konsultacji
  emergencyCount: number; // Liczba zgłoszonych emergency
  averageLateMinutes: number; // Średnie spóźnienie w minutach
  lastNoShowDate?: string; // Data ostatniego no-show
  probationUntil?: string; // Data końca probation (jeśli aktywna)
  isOnProbation: boolean; // Czy jest na probation
  qualityReviewRequired: boolean; // Czy wymaga quality review
  canTakeConsultations: boolean; // Czy może brać nowe konsultacje
};

// NEW: Reliability Badge (widoczne dla klientów)
export type ReliabilityBadge = 
  | 'Wysoka'        // On-time rate > 95%
  | 'Średnia'       // On-time rate 85-95%
  | 'Weryfikowana'  // On-time rate < 85% lub probation
  | 'Nowy';         // < 5 konsultacji

// Brand extends ClientBrand with additional fields for creative compass
export type Brand = ClientBrand & {
  tagline?: string; // Brand tagline / slogan
  targetAudience?: string; // Description of target audience
  coreValues?: string[]; // Brand core values (e.g., ["Innovation", "Quality", "Trust"])
  brandColors?: string[]; // Alias for colors (for compatibility)
  website?: string; // Alias for links.website (for quick access)
  
  // BRAND DIRECTORY (NEW)
  directory?: BrandDirectory; // Brand assets vault
  
  // CONSULTATION STATUS (NEW - Commerce Intelligence)
  consultationStatus?: ConsultationStatus; // Brand consultation booking state
};

// ============================================================================
// BRAND DIRECTORY LABELS & HELPERS
// ============================================================================

export const BRAND_ASSET_TYPE_LABELS: Record<BrandAssetType, { pl: string; en: string; icon: string }> = {
  logo: { pl: 'Logo', en: 'Logo', icon: '🎨' },
  photos: { pl: 'Zdjęcia', en: 'Photos', icon: '📸' },
  graphics: { pl: 'Grafiki', en: 'Graphics', icon: '🖼️' },
  fonts: { pl: 'Fonty', en: 'Fonts', icon: '✍️' },
  brandbook: { pl: 'Brandbook', en: 'Brandbook', icon: '📖' },
  reference_videos: { pl: 'Filmy referencyjne', en: 'Reference Videos', icon: '🎬' },
  other: { pl: 'Inne', en: 'Other', icon: '📁' },
};

export const BRAND_DIRECTORY_TYPE_LABELS: Record<string, { name: string; icon: string }> = {
  google_drive: { name: 'Google Drive', icon: '📁' },
  notion: { name: 'Notion', icon: '📝' },
  dropbox: { name: 'Dropbox', icon: '📦' },
  onedrive: { name: 'OneDrive', icon: '☁️' },
  frameio: { name: 'Frame.io', icon: '🎞️' },
  other: { name: 'Other', icon: '🔗' },
};

// Helper: Check if brand has valid directory/assets
export function brandHasAssets(brand: Brand): boolean {
  const hasDirectory = !!brand.directory?.directoryUrl;
  const hasAssets = (brand.directory?.assets?.length || 0) > 0;
  return hasDirectory || hasAssets;
}

// Helper: Check if brand is ready for production
export function brandIsReadyForProduction(brand: Brand): boolean {
  return brandHasAssets(brand);
}

// Helper: Get brand asset count
export function getBrandAssetCount(brand: Brand): number {
  return brand.directory?.assets?.length || 0;
}

// Helper: Get key brand assets (top 5 most important)
export function getKeyBrandAssets(brand: Brand): BrandAsset[] {
  if (!brand.directory?.assets) return [];
  
  // Priority order: logo > brandbook > fonts > photos > graphics > others
  const priorityOrder: BrandAssetType[] = ['logo', 'brandbook', 'fonts', 'photos', 'graphics', 'reference_videos', 'other'];
  
  const sorted = [...brand.directory.assets].sort((a, b) => {
    const aPriority = priorityOrder.indexOf(a.type);
    const bPriority = priorityOrder.indexOf(b.type);
    return aPriority - bPriority;
  });
  
  return sorted.slice(0, 5);
}

// Helper: Validate directory URL format
export function isValidDirectoryUrl(url: string): boolean {
  if (!url || url.trim() === '') return false;
  
  try {
    const parsed = new URL(url);
    // Check if it's a valid URL with http/https protocol
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

// Helper: Detect directory type from URL
export function detectDirectoryType(url: string): BrandDirectory['directoryType'] {
  if (!url) return 'other';
  
  const lowerUrl = url.toLowerCase();
  
  if (lowerUrl.includes('drive.google.com') || lowerUrl.includes('docs.google.com')) {
    return 'google_drive';
  }
  if (lowerUrl.includes('notion.so') || lowerUrl.includes('notion.site')) {
    return 'notion';
  }
  if (lowerUrl.includes('dropbox.com')) {
    return 'dropbox';
  }
  if (lowerUrl.includes('onedrive.live.com') || lowerUrl.includes('sharepoint.com')) {
    return 'onedrive';
  }
  if (lowerUrl.includes('frame.io')) {
    return 'frameio';
  }
  
  return 'other';
}

// Helper: Get brandbook status
export type BrandbookStatus = 'AVAILABLE_SEPARATE' | 'AVAILABLE_IN_DIRECTORY' | 'MISSING';

export function getBrandbookStatus(brand: Brand): BrandbookStatus {
  const hasBrandbook = !!brand.directory?.brandBookUrl;
  const hasDirectory = !!brand.directory?.directoryUrl;
  const brandbookInDirectory = brand.directory?.brandBookInDirectory === true;
  
  if (hasBrandbook && !brandbookInDirectory) {
    return 'AVAILABLE_SEPARATE';
  }
  
  if (hasDirectory && brandbookInDirectory) {
    return 'AVAILABLE_IN_DIRECTORY';
  }
  
  return 'MISSING';
}

// Helper: Get brandbook completeness score (0-100)
export function getBrandCompletenessScore(brand: Brand): number {
  let score = 0;
  
  // Brand Voice (25 points)
  if (brand.brandVoice?.tone) score += 10;
  if (brand.brandVoice?.keywords && brand.brandVoice.keywords.length > 0) score += 5;
  if (brand.tagline) score += 5;
  if (brand.coreValues && brand.coreValues.length > 0) score += 5;
  
  // Brand Directory (25 points)
  if (brand.directory?.directoryUrl) score += 15;
  if (brand.directory?.assets && brand.directory.assets.length > 0) score += 10;
  
  // Brandbook (25 points)
  const brandbookStatus = getBrandbookStatus(brand);
  if (brandbookStatus !== 'MISSING') score += 25;
  
  // Brand Assets (25 points)
  if (brand.logo) score += 5;
  if (brand.brandColors && brand.brandColors.length > 0) score += 5;
  if (brand.website || brand.links?.website) score += 5;
  if (brand.description) score += 5;
  if (brand.targetAudience) score += 5;
  
  return Math.min(score, 100);
}

// ============================================================================
// EXTENDED USER PROFILE (for compatibility with App.tsx)
// ============================================================================

export type ExtendedUserProfile = {
  phone?: string;
  preferredLanguage?: string;
  preferredCurrency?: string;
  myBrands?: Brand[]; // List of brands user owns/manages
  preferences?: {
    language?: 'pl' | 'en';
    currency?: 'PLN' | 'USD' | 'EUR';
    notifications?: {
      email?: boolean;
      push?: boolean;
      sms?: boolean;
    };
  };
};