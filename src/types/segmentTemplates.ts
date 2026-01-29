/**
 * SEGMENT TEMPLATES
 * 
 * Pre-configured templates for common segment types
 * PM can use these to quickly add segments to a session plan
 */

import { SegmentType, ResourceType, ParticipantRole } from './sessionPlanning';

export interface SegmentTemplate {
  id: string;
  type: SegmentType;
  name: {
    pl: string;
    en: string;
  };
  description: {
    pl: string;
    en: string;
  };
  
  // Default timing
  defaultDurationMinutes: number;
  defaultSetupMinutes: number;
  defaultTeardownMinutes: number;
  
  // Typical participants
  typicalParticipants: {
    role: ParticipantRole;
    count: number;
    isRequired: boolean;
  }[];
  
  // Typical resources
  typicalResources: {
    type: ResourceType;
    quantity: number;
    isRequired: boolean;
  }[];
  
  // Icon for UI
  icon: string; // Lucide icon name
  color: string; // Tailwind color class
  
  // Hints
  tips: {
    pl: string[];
    en: string[];
  };
}

export const SEGMENT_TEMPLATES: SegmentTemplate[] = [
  // =====================
  // CONTENT SEGMENTS
  // =====================
  {
    id: 'podcast-2p',
    type: 'PODCAST',
    name: {
      pl: 'Podcast 2 osoby',
      en: 'Podcast 2 People',
    },
    description: {
      pl: 'Standardowy podcast z dwoma uczestnikami (host + gość)',
      en: 'Standard podcast with two participants (host + guest)',
    },
    defaultDurationMinutes: 60,
    defaultSetupMinutes: 15,
    defaultTeardownMinutes: 10,
    typicalParticipants: [
      { role: 'HOST', count: 1, isRequired: true },
      { role: 'GUEST', count: 1, isRequired: true },
    ],
    typicalResources: [
      { type: 'STUDIO_ROOM', quantity: 1, isRequired: true },
      { type: 'CAMERA_KIT', quantity: 2, isRequired: true },
      { type: 'AUDIO_KIT', quantity: 1, isRequired: true },
    ],
    icon: 'Mic',
    color: 'bg-purple-500',
    tips: {
      pl: [
        'Upewnij się, że obaj goście mają osobne mikrofony',
        'Zaplanuj 5-10 min na rozgrzewkę przed nagraniem',
        'Przygotuj backup audio recorder',
      ],
      en: [
        'Make sure both guests have separate microphones',
        'Plan 5-10 min warmup before recording',
        'Prepare backup audio recorder',
      ],
    },
  },
  {
    id: 'podcast-3p',
    type: 'PODCAST',
    name: {
      pl: 'Podcast 3+ osoby',
      en: 'Podcast 3+ People',
    },
    description: {
      pl: 'Podcast panelowy z trzema lub więcej uczestnikami',
      en: 'Panel podcast with three or more participants',
    },
    defaultDurationMinutes: 90,
    defaultSetupMinutes: 20,
    defaultTeardownMinutes: 15,
    typicalParticipants: [
      { role: 'HOST', count: 1, isRequired: true },
      { role: 'GUEST', count: 2, isRequired: true },
    ],
    typicalResources: [
      { type: 'STUDIO_ROOM', quantity: 1, isRequired: true },
      { type: 'CAMERA_KIT', quantity: 3, isRequired: true },
      { type: 'AUDIO_KIT', quantity: 1, isRequired: true },
      { type: 'LIGHTING_KIT', quantity: 1, isRequired: false },
    ],
    icon: 'Users',
    color: 'bg-purple-600',
    tips: {
      pl: [
        'Panel wymaga więcej kamer - jedna na każdą osobę + master shot',
        'Dłuższy setup ze względu na większą liczbę mikrofonów',
        'Rozważ moderatora poza kamerą',
      ],
      en: [
        'Panel requires more cameras - one per person + master shot',
        'Longer setup due to more microphones',
        'Consider off-camera moderator',
      ],
    },
  },
  {
    id: 'solo-qa',
    type: 'SOLO_QA',
    name: {
      pl: 'Solo Q&A / Straight-to-camera',
      en: 'Solo Q&A / Straight-to-camera',
    },
    description: {
      pl: 'Indywidualne nagranie prosto do kamery',
      en: 'Individual recording straight to camera',
    },
    defaultDurationMinutes: 30,
    defaultSetupMinutes: 10,
    defaultTeardownMinutes: 5,
    typicalParticipants: [
      { role: 'TALENT', count: 1, isRequired: true },
    ],
    typicalResources: [
      { type: 'STUDIO_ROOM', quantity: 1, isRequired: true },
      { type: 'CAMERA_KIT', quantity: 1, isRequired: true },
      { type: 'TELEPROMPTER', quantity: 1, isRequired: false },
      { type: 'AUDIO_KIT', quantity: 1, isRequired: true },
    ],
    icon: 'Video',
    color: 'bg-blue-500',
    tips: {
      pl: [
        'Przygotuj pytania z wyprzedzeniem',
        'Teleprompter znacząco przyspiesza nagranie',
        'Zaplanuj przerwę między ujęciami',
      ],
      en: [
        'Prepare questions in advance',
        'Teleprompter significantly speeds up recording',
        'Plan breaks between takes',
      ],
    },
  },
  {
    id: 'interview-1on1',
    type: 'INTERVIEW',
    name: {
      pl: 'Wywiad 1-na-1',
      en: 'Interview 1-on-1',
    },
    description: {
      pl: 'Wywiad z jednym gościem, prowadzący poza kadrem',
      en: 'Interview with one guest, interviewer off-camera',
    },
    defaultDurationMinutes: 45,
    defaultSetupMinutes: 15,
    defaultTeardownMinutes: 10,
    typicalParticipants: [
      { role: 'GUEST', count: 1, isRequired: true },
      { role: 'HOST', count: 1, isRequired: false }, // Off-camera interviewer
    ],
    typicalResources: [
      { type: 'STUDIO_ROOM', quantity: 1, isRequired: true },
      { type: 'CAMERA_KIT', quantity: 2, isRequired: true },
      { type: 'AUDIO_KIT', quantity: 1, isRequired: true },
      { type: 'LIGHTING_KIT', quantity: 1, isRequired: true },
    ],
    icon: 'MessageCircle',
    color: 'bg-green-500',
    tips: {
      pl: [
        'Dwie kamery pozwalają na dynamiczny montaż',
        'Mikrofon krawatowy dla gościa + boom dla pytającego',
        'Przygotuj listę pytań backup',
      ],
      en: [
        'Two cameras allow for dynamic editing',
        'Lapel mic for guest + boom for interviewer',
        'Prepare backup question list',
      ],
    },
  },
  {
    id: 'broll',
    type: 'BROLL',
    name: {
      pl: 'B-roll / Ujęcia dodatkowe',
      en: 'B-roll / Cutaway shots',
    },
    description: {
      pl: 'Dodatkowe ujęcia do montażu (hands, environment, details)',
      en: 'Additional shots for editing (hands, environment, details)',
    },
    defaultDurationMinutes: 30,
    defaultSetupMinutes: 5,
    defaultTeardownMinutes: 5,
    typicalParticipants: [
      { role: 'TALENT', count: 1, isRequired: false },
    ],
    typicalResources: [
      { type: 'CAMERA_KIT', quantity: 1, isRequired: true },
    ],
    icon: 'Film',
    color: 'bg-orange-500',
    tips: {
      pl: [
        'Zaplanuj shot listę z góry',
        'Można nagrać bez głównego talentu jeśli to close-upy',
        'Wykorzystaj naturalne światło jeśli to możliwe',
      ],
      en: [
        'Plan shot list in advance',
        'Can record without main talent if close-ups',
        'Use natural light if possible',
      ],
    },
  },
  {
    id: 'photo-session',
    type: 'PHOTO_SESSION',
    name: {
      pl: 'Sesja zdjęciowa',
      en: 'Photo Session',
    },
    description: {
      pl: 'Profesjonalna sesja zdjęciowa (portrety, produkty, etc.)',
      en: 'Professional photo session (portraits, products, etc.)',
    },
    defaultDurationMinutes: 60,
    defaultSetupMinutes: 20,
    defaultTeardownMinutes: 15,
    typicalParticipants: [
      { role: 'TALENT', count: 1, isRequired: true },
    ],
    typicalResources: [
      { type: 'STUDIO_ROOM', quantity: 1, isRequired: true },
      { type: 'CAMERA_KIT', quantity: 1, isRequired: true },
      { type: 'LIGHTING_KIT', quantity: 1, isRequired: true },
      { type: 'BACKDROP', quantity: 1, isRequired: false },
    ],
    icon: 'Camera',
    color: 'bg-pink-500',
    tips: {
      pl: [
        'Przygotuj moodboard z góry',
        'Zaplanuj czas na przebieranie się',
        'Backup karty pamięci są kluczowe',
      ],
      en: [
        'Prepare moodboard in advance',
        'Plan time for wardrobe changes',
        'Backup memory cards are crucial',
      ],
    },
  },
  {
    id: 'rehearsal',
    type: 'REHEARSAL',
    name: {
      pl: 'Próba / Run-through',
      en: 'Rehearsal / Run-through',
    },
    description: {
      pl: 'Próba przed właściwym nagraniem',
      en: 'Practice run before actual recording',
    },
    defaultDurationMinutes: 30,
    defaultSetupMinutes: 0,
    defaultTeardownMinutes: 0,
    typicalParticipants: [
      { role: 'TALENT', count: 1, isRequired: true },
      { role: 'DIRECTOR', count: 1, isRequired: false },
    ],
    typicalResources: [],
    icon: 'Play',
    color: 'bg-yellow-500',
    tips: {
      pl: [
        'Może odbywać się bez pełnego setupu technicznego',
        'Skupienie na flow i timingu',
        'Nagrywaj audio jako backup',
      ],
      en: [
        'Can happen without full technical setup',
        'Focus on flow and timing',
        'Record audio as backup',
      ],
    },
  },
  
  // =====================
  // OPERATIONAL SEGMENTS
  // =====================
  {
    id: 'setup',
    type: 'SETUP',
    name: {
      pl: 'Setup techniczny',
      en: 'Technical Setup',
    },
    description: {
      pl: 'Czas na rozstawienie sprzętu i testy',
      en: 'Time for equipment setup and testing',
    },
    defaultDurationMinutes: 30,
    defaultSetupMinutes: 0,
    defaultTeardownMinutes: 0,
    typicalParticipants: [
      { role: 'CAMERA_OP', count: 1, isRequired: true },
      { role: 'SOUND_OP', count: 1, isRequired: false },
    ],
    typicalResources: [],
    icon: 'Settings',
    color: 'bg-gray-500',
    tips: {
      pl: [
        'Uwzględnij czas na problemy techniczne',
        'Zawsze testuj audio przed nagraniem',
        'Sprawdź backup power',
      ],
      en: [
        'Account for technical issues',
        'Always test audio before recording',
        'Check backup power',
      ],
    },
  },
  {
    id: 'break-short',
    type: 'BREAK',
    name: {
      pl: 'Krótka przerwa',
      en: 'Short Break',
    },
    description: {
      pl: 'Przerwa na kawę / telefon (15 min)',
      en: 'Coffee / phone break (15 min)',
    },
    defaultDurationMinutes: 15,
    defaultSetupMinutes: 0,
    defaultTeardownMinutes: 0,
    typicalParticipants: [],
    typicalResources: [],
    icon: 'Coffee',
    color: 'bg-amber-400',
    tips: {
      pl: [
        'Zaplanuj przerwy co 2-3 godziny',
        'Poinformuj wszystkich o długości przerwy',
      ],
      en: [
        'Plan breaks every 2-3 hours',
        'Inform everyone about break duration',
      ],
    },
  },
  {
    id: 'break-lunch',
    type: 'BREAK',
    name: {
      pl: 'Przerwa obiadowa',
      en: 'Lunch Break',
    },
    description: {
      pl: 'Przerwa na lunch (45-60 min)',
      en: 'Lunch break (45-60 min)',
    },
    defaultDurationMinutes: 45,
    defaultSetupMinutes: 0,
    defaultTeardownMinutes: 0,
    typicalParticipants: [],
    typicalResources: [],
    icon: 'UtensilsCrossed',
    color: 'bg-amber-500',
    tips: {
      pl: [
        'Zamów catering z wyprzedzeniem',
        'Uwzględnij restrykcje dietetyczne',
        'Przerwa obiadowa jest wymagana prawnie po 6h pracy',
      ],
      en: [
        'Order catering in advance',
        'Account for dietary restrictions',
        'Lunch break is legally required after 6h of work',
      ],
    },
  },
  {
    id: 'travel-buffer',
    type: 'TRAVEL_BUFFER',
    name: {
      pl: 'Bufor na dojazd',
      en: 'Travel Buffer',
    },
    description: {
      pl: 'Czas na przejazd między lokalizacjami',
      en: 'Time for travel between locations',
    },
    defaultDurationMinutes: 30,
    defaultSetupMinutes: 0,
    defaultTeardownMinutes: 0,
    typicalParticipants: [],
    typicalResources: [
      { type: 'VEHICLE', quantity: 1, isRequired: false },
    ],
    icon: 'Car',
    color: 'bg-slate-500',
    tips: {
      pl: [
        'Dodaj 20% buforu na korki',
        'Sprawdź trasę w Google Maps',
        'Zaplanuj transport sprzętu',
      ],
      en: [
        'Add 20% buffer for traffic',
        'Check route on Google Maps',
        'Plan equipment transport',
      ],
    },
  },
];

/**
 * Get template by ID
 */
export function getSegmentTemplate(templateId: string): SegmentTemplate | undefined {
  return SEGMENT_TEMPLATES.find(t => t.id === templateId);
}

/**
 * Get templates by type
 */
export function getTemplatesByType(type: SegmentType): SegmentTemplate[] {
  return SEGMENT_TEMPLATES.filter(t => t.type === type);
}

/**
 * Get content templates only (no operational)
 */
export function getContentTemplates(): SegmentTemplate[] {
  const operationalTypes: SegmentType[] = ['SETUP', 'BREAK', 'TRAVEL_BUFFER'];
  return SEGMENT_TEMPLATES.filter(t => !operationalTypes.includes(t.type));
}

/**
 * Get operational templates only
 */
export function getOperationalTemplates(): SegmentTemplate[] {
  const operationalTypes: SegmentType[] = ['SETUP', 'BREAK', 'TRAVEL_BUFFER'];
  return SEGMENT_TEMPLATES.filter(t => operationalTypes.includes(t.type));
}
