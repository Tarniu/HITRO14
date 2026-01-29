import { TalentProfile } from '../App';
import { generateDefaultAvailability } from '../utils/availabilityUtils';

/**
 * Extended talent pool with realistic Polish talents
 * Each talent has flexible availability with custom time blocks
 */

const baseDate = new Date('2025-12-10');

export const mockTalents: TalentProfile[] = [
  // 1. Universal Talent - Multi-disciplinary (Wrocław) - CERTIFIED PRODUCTION MANAGER
  {
    id: 'talent1',
    userId: 'talent1',
    name: 'Universal Talent',
    role: 'Multi-Disciplinary Creative (All Roles)',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=UniversalTalent',
    rate: 175,
    skills: [
      'Director',
      'Camera Operator / DoP',
      'Editor',
      'Colorist',
      'Sound Engineer',
      'Photographer',
      'Motion Designer',
      'Gaffer',
      'Grip',
      'Producer'
    ],
    rating: 5.0,
    completedJobs: 250,
    location: {
      lat: 51.1079,
      lng: 17.0385,
      address: 'Wrocław, Poland'
    },
    maxDistance: 500,
    availability: generateDefaultAvailability(baseDate, 8, [1, 2, 3, 4, 5]),
    defaultWorkingHours: 8,
    
    // Contact information
    email: 'universal.talent@hitro.app',
    phone: '+48 601 234 567',
    
    // Performance & Reliability metrics (EXAMPLE DATA)
    tasksTotal: 45,
    tasksDoneOnTime: 42,
    tasksDoneLate: 3,
    avgLatenessHours: 4.5,
    avgClientRating: 4.8,
    avgAdminRating: 4.9,
    reliabilityScore: 92.5, // Excellent
    performanceHistory: [
      {
        taskId: 'task-001',
        orderId: 'order-001',
        taskName: 'Montaż video promocyjnego',
        projectName: 'Standard Video - Brand X',
        completedAt: '2025-12-05T16:00:00Z',
        wasOnTime: true,
        clientRating: 5,
        adminRating: 5,
        feedback: 'Świetna robota, zgodnie z briefem'
      },
      {
        taskId: 'task-002',
        orderId: 'order-002',
        taskName: 'Color grading',
        projectName: 'Advanced Video - Brand Y',
        completedAt: '2025-11-28T14:30:00Z',
        wasOnTime: true,
        clientRating: 5,
        adminRating: 5,
      },
      {
        taskId: 'task-003',
        orderId: 'order-003',
        taskName: 'Screenplay development',
        projectName: 'Mini Video - Brand Z',
        completedAt: '2025-11-20T18:00:00Z',
        wasOnTime: false,
        lateByHours: 6,
        clientRating: 4,
        adminRating: 4,
        feedback: 'Dobra jakość ale przekroczony termin'
      },
    ],
    
    // NEW: Extended talent profile for katalog talentów
    roles: [
      { name: 'director', displayName: 'Director', level: 5, isPrimary: true },
      { name: 'camera_operator', displayName: 'Camera Operator / DoP', level: 5, isPrimary: true },
      { name: 'editor', displayName: 'Editor', level: 4, isPrimary: false },
      { name: 'colorist', displayName: 'Colorist', level: 4, isPrimary: false },
      { name: 'production_manager', displayName: 'Production Manager / Opiekun produkcji', level: 5, isPrimary: true }, // NEW
    ],
    skillsExtended: [
      { name: 'Teledyski', category: 'genre', level: 5, verified: true, verifiedAt: '2025-01-15' },
      { name: 'Reklamy TV', category: 'genre', level: 5, verified: true, verifiedAt: '2025-01-15' },
      { name: 'Social content', category: 'genre', level: 5, verified: true },
      { name: 'Documentary', category: 'genre', level: 4 },
      { name: 'Dark, moody look', category: 'style', level: 5, verified: true },
      { name: 'Bright & airy', category: 'style', level: 4 },
      { name: 'Handheld', category: 'technical', level: 5 },
      { name: 'Gimbal', category: 'technical', level: 5 },
      { name: 'DaVinci Resolve', category: 'technical', level: 5 },
      { name: 'Premiere Pro', category: 'technical', level: 5 },
      { name: 'Client-facing', category: 'soft', level: 5, verified: true },
    ],
    clientFacing: true,
    travelRadiusKm: 500,
    gear: [
      { id: 'g1', category: 'camera', name: 'RED Komodo 6K', description: 'Cinema camera with RF mount', isOwned: true },
      { id: 'g2', category: 'camera', name: 'Sony A7S III', description: 'Full-frame mirrorless', isOwned: true },
      { id: 'g3', category: 'lens', name: 'Sigma Art Cine Primes', description: 'Full set 18-135mm', isOwned: true },
      { id: 'g4', category: 'lighting', name: 'Aputure 300d II', description: 'LED daylight', isOwned: true },
      { id: 'g5', category: 'lighting', name: 'Aputure 120d', description: 'LED compact', isOwned: true },
      { id: 'g6', category: 'audio', name: 'Sennheiser MKH 416', description: 'Shotgun microphone', isOwned: true },
      { id: 'g7', category: 'grip', name: 'DJI Ronin RS3', description: 'Gimbal stabilizer', isOwned: true },
    ],
    portfolioLinks: [
      { platform: 'instagram', url: 'https://instagram.com/universaltalent' },
      { platform: 'vimeo', url: 'https://vimeo.com/universaltalent' },
      { platform: 'youtube', url: 'https://youtube.com/@universaltalent' },
    ],
    bio: 'Multi-dyscyplinowy filmowiec z 10-letnim doświadczeniem. Specjalizuję się w filmach o ciemnym, nastrojowym charakterze oraz w dynamicznym social content. Obsługuję pełen proces produkcji - od koncepcji po dostawę.',
    adminNotes: 'Absolutnie najlepszy talent w bazie. Niezawodny, szybki, świetny kontakt z klientem. Można mu powierzyć każdy projekt.',
    verifiedAt: '2025-01-15',
    verifiedBy: 'admin1',
    
    // ============================================
    // PRODUCTION MANAGER CERTIFICATION (NEW)
    // ============================================
    canBeProductionManager: true, // MOŻE być opiekunem produkcji - ma certyfikację
    isHitroCertified: true, // Certyfikowany jako opiekun produkcji
    maxActiveManagedProjects: 5, // Może prowadzić 5 projektów jednocześnie
    currentActiveManagedProjects: 2, // Aktualnie prowadzi 2 projekty
    managedProjectsHistory: ['order-001', 'order-002', 'order-003', 'order-004'],
    productionManagerScore: 94.5, // Bardzo wysoka ocena jako PM
    productionManagerCertifiedAt: '2024-11-01',
    productionManagerCertifiedBy: 'admin1',
  },

  // 2. Marek Kowalski - Director/DoP (Wrocław)
  {
    id: 'talent3',
    userId: 'talent3',
    name: 'Marek Kowalski',
    role: 'Director / Director of Photography',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=MarekKowalski',
    rate: 250,
    skills: [
      'Director',
      'Camera Operator / DoP',
      'Producer'
    ],
    rating: 4.9,
    completedJobs: 145,
    location: {
      lat: 51.1097,
      lng: 17.0314,
      address: 'Wrocław, Poland'
    },
    maxDistance: 300,
    availability: generateDefaultAvailability(baseDate, 10, [1, 2, 3, 4, 5]),
    defaultWorkingHours: 10,
    
    // Contact information
    email: 'marek.kowalski@hitro.app',
    phone: '+48 602 345 678',
    
    // NEW: Extended profile
    roles: [
      { name: 'director', displayName: 'Director', level: 5, isPrimary: true },
      { name: 'camera_operator', displayName: 'Camera Operator / DoP', level: 5, isPrimary: true },
      { name: 'producer', displayName: 'Producer', level: 4, isPrimary: false },
    ],
    skillsExtended: [
      { name: 'Reklamy TV', category: 'genre', level: 5, verified: true },
      { name: 'Corporate', category: 'genre', level: 5, verified: true },
      { name: 'Teledyski', category: 'genre', level: 4 },
      { name: 'Cinematic storytelling', category: 'style', level: 5, verified: true },
      { name: 'Steadicam', category: 'technical', level: 5 },
      { name: 'Drone operator', category: 'technical', level: 4 },
      { name: 'Client workshops', category: 'soft', level: 5, verified: true },
    ],
    clientFacing: true,
    travelRadiusKm: 300,
    gear: [
      { id: 'g8', category: 'camera', name: 'ARRI Alexa Mini', description: 'Cinema camera (rental)', isOwned: false },
      { id: 'g9', category: 'camera', name: 'Canon C300 Mark III', description: 'Cinema EOS', isOwned: true },
      { id: 'g10', category: 'lens', name: 'Canon CN-E Cine Primes', description: 'Cinema lenses', isOwned: true },
      { id: 'g11', category: 'grip', name: 'Steadicam', description: 'Professional stabilization', isOwned: true },
      { id: 'g12', category: 'other', name: 'DJI Inspire 3', description: 'Cinema drone', isOwned: true },
    ],
    portfolioLinks: [
      { platform: 'vimeo', url: 'https://vimeo.com/marekkowalski' },
      { platform: 'website', url: 'https://marekkowalski.pl' },
    ],
    bio: 'Specjalizuję się w reklamach TV i filmach korporacyjnych dla dużych marek. Łączę kinematograficzną estetykę z efektywnym procesem produkcji. Prowadzę warsztaty dla zespołów klienta.',
    adminNotes: 'Świetny w dużych projektach korporacyjnych. Czasami przekracza budżet, ale zawsze dostarcza wysoką jakość.',
    verifiedAt: '2024-11-20',
    verifiedBy: 'admin1',
  },

  // 3. Anna Nowak - Editor (Wrocław)
  {
    id: 'talent4',
    userId: 'talent4',
    name: 'Anna Nowak',
    role: 'Video Editor',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=AnnaNowak',
    rate: 150,
    skills: [
      'Editor',
      'Motion Designer'
    ],
    rating: 4.8,
    completedJobs: 220,
    location: {
      lat: 51.1102,
      lng: 17.0294,
      address: 'Wrocław, Poland'
    },
    maxDistance: 200,
    availability: generateDefaultAvailability(baseDate, 8, [1, 2, 3, 4, 5]),
    defaultWorkingHours: 8,
    
    // Contact information
    email: 'anna.nowak@hitro.app',
    phone: '+48 603 456 789',
    
    // NEW: Extended profile
    roles: [
      { name: 'editor', displayName: 'Editor', level: 5, isPrimary: true },
      { name: 'motion_designer', displayName: 'Motion Designer', level: 4, isPrimary: false },
    ],
    skillsExtended: [
      { name: 'Social content', category: 'genre', level: 5, verified: true },
      { name: 'Reklamy online', category: 'genre', level: 5, verified: true },
      { name: 'Teledyski', category: 'genre', level: 4 },
      { name: 'Fast-paced editing', category: 'style', level: 5 },
      { name: 'Premiere Pro', category: 'technical', level: 5, verified: true },
      { name: 'After Effects', category: 'technical', level: 4 },
      { name: 'Quick turnaround', category: 'soft', level: 5 },
    ],
    clientFacing: false,
    travelRadiusKm: 200,
    gear: [
      { id: 'g13', category: 'other', name: 'Mac Studio M2 Ultra', description: 'Editing workstation', isOwned: true },
      { id: 'g14', category: 'other', name: 'Wacom Cintiq Pro', description: 'Graphics tablet', isOwned: true },
    ],
    portfolioLinks: [
      { platform: 'instagram', url: 'https://instagram.com/annanowak.edit' },
      { platform: 'behance', url: 'https://behance.net/annanowak' },
    ],
    bio: 'Edytor wideo specjalizujący się w szybkich, dynamicznych formatach social media i reklam online. 220+ ukończonych projektów z terminowością 95%.',
    adminNotes: 'Super szybka, świetna w social content. Nie najlepsza w długich formach.',
  },

  // 4. Katarzyna Wiśniewska - Production Manager (Warszawa) - DEDICATED PM
  {
    id: 'talent5',
    userId: 'talent5',
    name: 'Katarzyna Wiśniewska',
    role: 'Production Manager',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=KatarzynaWisniewska',
    rate: 200,
    skills: [
      'Producer',
      'Production Manager'
    ],
    rating: 5.0,
    completedJobs: 180,
    location: {
      lat: 52.2297,
      lng: 21.0122,
      address: 'Warszawa, Poland'
    },
    maxDistance: 400,
    availability: generateDefaultAvailability(baseDate, 10, [1, 2, 3, 4, 5]),
    defaultWorkingHours: 10,
    
    // Contact information
    email: 'katarzyna.wisniewska@hitro.app',
    phone: '+48 604 567 890',
    
    tasksTotal: 52,
    tasksDoneOnTime: 51,
    tasksDoneLate: 1,
    avgLatenessHours: 2.0,
    avgClientRating: 5.0,
    avgAdminRating: 5.0,
    reliabilityScore: 98.5, // Exceptional
    
    roles: [
      { name: 'production_manager', displayName: 'Production Manager / Opiekun produkcji', level: 5, isPrimary: true },
      { name: 'producer', displayName: 'Producer', level: 5, isPrimary: true },
    ],
    skillsExtended: [
      { name: 'Project management', category: 'soft', level: 5, verified: true, verifiedAt: '2024-10-01' },
      { name: 'Client communication', category: 'soft', level: 5, verified: true, verifiedAt: '2024-10-01' },
      { name: 'Budget management', category: 'soft', level: 5, verified: true },
      { name: 'Team coordination', category: 'soft', level: 5, verified: true },
      { name: 'Conflict resolution', category: 'soft', level: 5, verified: true },
      { name: 'All production types', category: 'genre', level: 5, verified: true },
    ],
    clientFacing: true,
    travelRadiusKm: 400,
    gear: [],
    portfolioLinks: [
      { platform: 'linkedin', url: 'https://linkedin.com/in/katarzynawisniewska' },
    ],
    bio: 'Specjalizuję się w zarządzaniu projektami filmowymi od A do Z. Dbam o terminy, budżet i jakość komunikacji. Ponad 180 ukończonych projektów z najwyższą oceną klienta.',
    adminNotes: 'Absolutna gwiazda w zarządzaniu projektami. Idealna jako opiekun produkcji - zawsze na czas, świetny kontakt z klientem, rozwiązuje konflikty zanim się pojawią.',
    verifiedAt: '2024-10-01',
    verifiedBy: 'admin1',
    
    // PRODUCTION MANAGER CERTIFICATION
    canBeProductionManager: true, // MOŻE być opiekunem produkcji - ma certyfikację
    isHitroCertified: true,
    maxActiveManagedProjects: 8, // Może prowadzić nawet 8 projektów równolegle
    currentActiveManagedProjects: 4,
    managedProjectsHistory: ['order-005', 'order-006', 'order-007', 'order-008', 'order-009'],
    productionManagerScore: 98.5,
    productionManagerCertifiedAt: '2024-10-01',
    productionManagerCertifiedBy: 'admin1',
  },

  // 5. Kamil Nowak - Universal Talent (Wrocław) - NOT CERTIFIED AS PRODUCTION MANAGER
  {
    id: 'talent2',
    userId: 'talent2',
    name: 'Kamil Nowak',
    role: 'Multi-Disciplinary Creative',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=KamilNowak',
    rate: 160,
    skills: [
      'Director',
      'Camera Operator / DoP',
      'Editor',
      'Sound Engineer',
      'Photographer',
      'Motion Designer'
    ],
    rating: 4.6,
    completedJobs: 85,
    location: {
      lat: 51.1079,
      lng: 17.0385,
      address: 'Wrocław, Poland'
    },
    maxDistance: 300,
    availability: generateDefaultAvailability(baseDate, 8, [1, 2, 3, 4, 5]),
    defaultWorkingHours: 8,
    
    // Contact information
    email: 'kamil@hitro.cc',
    phone: '+48 502 345 678',
    
    // Performance & Reliability metrics
    tasksTotal: 28,
    tasksDoneOnTime: 26,
    tasksDoneLate: 2,
    avgLatenessHours: 1.2,
    avgClientRating: 4.5,
    avgAdminRating: 4.6,
    reliabilityScore: 90.0,
    performanceHistory: [
      {
        taskId: 'task-k01',
        orderId: 'order-k01',
        taskName: 'Reżyseria spot reklamowy',
        projectName: 'Standard Video - Brand A',
        completedAt: '2025-12-03T14:00:00Z',
        wasOnTime: true,
        clientRating: 5,
        adminRating: 5,
        feedback: 'Świetna energia na planie i dobra komunikacja z klientem'
      },
      {
        taskId: 'task-k02',
        orderId: 'order-k02',
        taskName: 'Montaż i koloryzacja',
        projectName: 'Mini Video - Brand B',
        completedAt: '2025-11-25T16:30:00Z',
        wasOnTime: true,
        clientRating: 4,
        adminRating: 5,
      },
      {
        taskId: 'task-k03',
        orderId: 'order-k03',
        taskName: 'Zdjęcia video',
        projectName: 'Standard Video - Brand C',
        completedAt: '2025-11-15T19:00:00Z',
        wasOnTime: false,
        lateByHours: 3,
        clientRating: 4,
        adminRating: 4,
        feedback: 'Dobra jakość, lekkie opóźnienie przez pogodę'
      },
    ],
    
    // Extended talent profile for katalog talentów
    roles: [
      { name: 'director', displayName: 'Director', level: 4, isPrimary: true },
      { name: 'camera_operator', displayName: 'Camera Operator / DoP', level: 4, isPrimary: true },
      { name: 'editor', displayName: 'Editor', level: 4, isPrimary: false },
      { name: 'sound_engineer', displayName: 'Sound Engineer', level: 3, isPrimary: false },
      // NOTE: NO production_manager role - NOT CERTIFIED
    ],
    skillsExtended: [
      { name: 'Reklamy', category: 'genre', level: 4, verified: true, verifiedAt: '2025-02-10' },
      { name: 'Social Media', category: 'genre', level: 5, verified: true, verifiedAt: '2025-02-10' },
      { name: 'Corporate', category: 'genre', level: 4, verified: false },
      { name: 'Dynamic editing', category: 'style', level: 4, verified: true, verifiedAt: '2025-03-15' },
      { name: 'Color grading', category: 'technical', level: 4, verified: false },
      { name: 'Motion graphics', category: 'technical', level: 3, verified: false },
      { name: 'DaVinci Resolve', category: 'software', level: 4, verified: true, verifiedAt: '2025-02-10' },
      { name: 'Adobe Premiere', category: 'software', level: 5, verified: true, verifiedAt: '2025-02-10' },
      { name: 'After Effects', category: 'software', level: 3, verified: false },
    ],
    clientFacing: true,
    travelRadiusKm: 300,
    gear: [
      { id: 'gk1', category: 'camera', name: 'Sony FX3', description: 'Cinema line camera', isOwned: true },
      { id: 'gk2', category: 'lens', name: 'Sony G Master 24-70mm', description: 'Professional zoom', isOwned: true },
      { id: 'gk3', category: 'audio', name: 'Rode NTG3', description: 'Shotgun microphone', isOwned: true },
      { id: 'gk4', category: 'grip', name: 'DJI Ronin RS3', description: 'Gimbal stabilizer', isOwned: true },
      { id: 'gk5', category: 'lighting', name: 'Aputure 300d II', description: 'LED light', isOwned: true },
    ],
    portfolioLinks: [
      { platform: 'instagram', url: 'https://instagram.com/kamilnowak.creative' },
      { platform: 'vimeo', url: 'https://vimeo.com/kamilnowak' },
    ],
    bio: 'Universal talent z doświadczeniem w reklamach i social media. Specjalizuję się w szybkich produkcjach i dynamicznym montażu. Pracuję z małymi i średnimi markami.',
    adminNotes: 'Solidny uniwersalny talent. Dobry w quick-turnaround projektach. Nie ma certyfikacji production manager - świetny wykonawca ale nie do zarządzania całym projektem.',
    verifiedAt: '2025-02-10',
    verifiedBy: 'admin1',
    
    // NOT CERTIFIED AS PRODUCTION MANAGER
    canBeProductionManager: false,
    // No productionManagerScore, productionManagerCertifiedAt, etc.
  },

  // Brand Specialist - Anna Wiśniewska
  {
    id: 'talent-brand-specialist-1',
    userId: 'talent-brand-specialist-1',
    name: 'Anna Wiśniewska',
    role: 'Brand Specialist & Creative Director',
    avatar: 'https://i.pravatar.cc/150?img=47',
    rate: 250,
    skills: [
      'Brand Strategy',
      'Creative Direction',
      'Content Strategy',
      'Brand Voice Development',
      'Marketing Consultation',
      'Visual Identity',
      'Storytelling',
      'Client Relations'
    ],
    rating: 4.9,
    completedJobs: 89,
    location: {
      lat: 52.2297,
      lng: 21.0122,
      address: 'Warszawa, Poland'
    },
    maxDistance: 300,
    availability: generateDefaultAvailability(baseDate, 6, [1, 2, 3, 4, 5]),
    defaultWorkingHours: 6,
    
    // Contact information
    email: 'anna.wisniewska@hitro.app',
    phone: '+48 602 987 654',
    
    // Performance & Reliability metrics
    tasksTotal: 67,
    tasksDoneOnTime: 65,
    tasksDoneLate: 2,
    tasksCancelled: 0,
    avgDelayDays: 0.2,
    
    // PRODUCTION MANAGER CERTIFICATION - NOT CERTIFIED (specialist role only)
    canBeProductionManager: false,
    
    // Portfolio
    portfolioUrl: 'https://annawisniewska.com',
    showreelUrl: 'https://vimeo.com/annawisniewska',
    
    bio: 'Brand Specialist z 10-letnim doświadczeniem w budowaniu strategii brandowych dla firm z sektora tech, e-commerce i lifestyle. Specjalizuję się w definiowaniu brand voice, tworzeniu spójnych narracji wizualnych oraz prowadzeniu konsultacji kreatywnych. Pomagam klientom odkryć unikalność ich marki i przełożyć ją na skuteczną komunikację.',
    adminNotes: 'Ekspert od strategii brandowych. Prowadzi konsultacje Brand Specialist dla nowych klientów HITRO. Wysoka jakość obsługi klienta i umiejętność wyciągania kluczowych insights z rozmów. Idealna do onboardingu premium klientów.',
    verifiedAt: '2024-11-15',
    verifiedBy: 'admin1',
    
    // Brand Specialist specific data
    specialistType: 'brand_consultation',
    consultationAvailability: {
      daysAvailable: [1, 2, 3, 4, 5], // Monday-Friday
      timeSlots: [
        { from: '09:00', to: '10:30' },
        { from: '11:00', to: '12:30' },
        { from: '14:00', to: '15:30' },
        { from: '16:00', to: '17:30' }
      ]
    }
  }
];

/**
 * Helper function to find talent by ID
 */
export function getTalentById(id: string): TalentProfile | undefined {
  return mockTalents.find(t => t.id === id);
}

/**
 * Helper function to find talents by role
 */
export function getTalentsByRole(role: string): TalentProfile[] {
  const normalizedRole = role.toLowerCase().replace(/[_\s-]/g, '');
  return mockTalents.filter(t => 
    t.skills.some(skill => 
      skill.toLowerCase().replace(/[_\s-]/g, '').includes(normalizedRole) ||
      normalizedRole.includes(skill.toLowerCase().replace(/[_\s-]/g, ''))
    )
  );
}

/**
 * Helper function to find talents near location
 */
export function getTalentsNearLocation(
  lat: number,
  lng: number,
  maxDistance: number = 100
): TalentProfile[] {
  return mockTalents.filter(t => {
    const distance = calculateDistance(t.location.lat, t.location.lng, lat, lng);
    return distance <= maxDistance && distance <= t.maxDistance;
  });
}

// Haversine formula
function calculateDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}