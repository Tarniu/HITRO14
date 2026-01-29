import { Quote, QuoteVariant, QuoteParticipant, QuoteAddOn, QuoteDeliverable } from '../types/quote';

/**
 * Mock Quotes Data
 * Example quotes for testing Quote Portal UI
 */

// ============================================================================
// HELPER: Generate shareable token
// ============================================================================

const generateToken = (id: string): string => {
  return `qt_${id}_${Math.random().toString(36).substr(2, 9)}`;
};

// ============================================================================
// EXAMPLE 1: Q&A 4K Production (3 people, variants A/B/C)
// ============================================================================

const QA_4K_VARIANTS: QuoteVariant[] = [
  {
    id: 'var-qa-a',
    label: 'A',
    name: {
      pl: 'Podstawowy',
      en: 'Basic'
    },
    description: {
      pl: 'Gotowe wideo w 7 dni, podstawowy montaż',
      en: 'Ready video in 7 days, basic editing'
    },
    pricePerPerson: 790,
    currency: 'PLN',
    deliverables: ['del-qa-video', 'del-qa-thumbnail'],
    features: {
      pl: [
        'Nagranie 4K',
        'Podstawowy montaż',
        'Korekcja kolorów (basic)',
        'Gotowe w 7 dni',
        'Jeden feedback round'
      ],
      en: [
        '4K recording',
        'Basic editing',
        'Basic color correction',
        'Ready in 7 days',
        'One feedback round'
      ]
    },
    bestFor: {
      pl: 'Szybkie Q&A, content dla social media',
      en: 'Quick Q&A, social media content'
    },
    isAvailable: true
  },
  {
    id: 'var-qa-b',
    label: 'B',
    name: {
      pl: 'Standard',
      en: 'Standard'
    },
    description: {
      pl: 'Gotowe w 5 dni, profesjonalny montaż + napisy',
      en: 'Ready in 5 days, professional editing + subtitles'
    },
    pricePerPerson: 950,
    currency: 'PLN',
    deliverables: ['del-qa-video', 'del-qa-thumbnail', 'del-qa-subtitles', 'del-qa-social'],
    features: {
      pl: [
        'Nagranie 4K',
        'Profesjonalny montaż',
        'Korekcja kolorów (advanced)',
        'Napisy PL + EN',
        'Gotowe w 5 dni',
        'Dwa feedback rounds',
        '1 wersja social media (15-30 sek)'
      ],
      en: [
        '4K recording',
        'Professional editing',
        'Advanced color correction',
        'PL + EN subtitles',
        'Ready in 5 days',
        'Two feedback rounds',
        '1 social media version (15-30 sec)'
      ]
    },
    bestFor: {
      pl: 'Content marketingowy, YouTube, LinkedIn',
      en: 'Marketing content, YouTube, LinkedIn'
    },
    isRecommended: true,
    isAvailable: true
  },
  {
    id: 'var-qa-c',
    label: 'C',
    name: {
      pl: 'Premium',
      en: 'Premium'
    },
    description: {
      pl: 'Express (3 dni), premium montaż + graphics + 3 wersje social',
      en: 'Express (3 days), premium editing + graphics + 3 social versions'
    },
    pricePerPerson: 1450,
    currency: 'PLN',
    deliverables: ['del-qa-video', 'del-qa-thumbnail', 'del-qa-subtitles', 'del-qa-social', 'del-qa-graphics', 'del-qa-project-file'],
    features: {
      pl: [
        'Nagranie 4K',
        'Premium montaż z animacjami',
        'Korekcja kolorów (cinematic)',
        'Napisy PL + EN',
        'Custom graphics',
        'Gotowe w 3 dni (express)',
        'Nieograniczone feedbacki',
        '3 wersje social media',
        'Project file (Premiere/DaVinci)'
      ],
      en: [
        '4K recording',
        'Premium editing with animations',
        'Cinematic color correction',
        'PL + EN subtitles',
        'Custom graphics',
        'Ready in 3 days (express)',
        'Unlimited feedback rounds',
        '3 social media versions',
        'Project file (Premiere/DaVinci)'
      ]
    },
    bestFor: {
      pl: 'Kampanie premium, launch events, ważne announcements',
      en: 'Premium campaigns, launch events, important announcements'
    },
    isAvailable: true
  }
];

const QA_4K_PARTICIPANTS: QuoteParticipant[] = [
  {
    id: 'part-1',
    name: 'Gaweł Zawadzki',
    role: 'CEO',
    email: 'gawel@company.com',
    selectedVariantId: 'var-qa-b', // Wybrano Standard
    notes: 'Preferuje prompter'
  },
  {
    id: 'part-2',
    name: 'Piotr Nowak',
    role: 'CTO',
    email: 'piotr@company.com',
    selectedVariantId: 'var-qa-b',
  },
  {
    id: 'part-3',
    name: 'Justyna Kowalska',
    role: 'CMO',
    email: 'justyna@company.com',
    selectedVariantId: 'var-qa-a', // Wybrała Basic
  }
];

const QA_4K_ADDONS: QuoteAddOn[] = [
  {
    id: 'addon-shorts-10',
    type: 'SHORTS_PACKAGE',
    name: {
      pl: 'Shortsy 10',
      en: 'Shorts Pack 10'
    },
    description: {
      pl: '10 shortów po 15-30 sek z Twojego materiału',
      en: '10 shorts of 15-30 sec from your footage'
    },
    price: 500,
    currency: 'PLN',
    scope: {
      pl: '10 shortów gotowych na TikTok, IG Reels, YT Shorts',
      en: '10 shorts ready for TikTok, IG Reels, YT Shorts'
    },
    isSelected: false,
    isAvailable: true
  },
  {
    id: 'addon-shorts-30',
    type: 'SHORTS_PACKAGE',
    name: {
      pl: 'Shortsy 30',
      en: 'Shorts Pack 30'
    },
    description: {
      pl: '30 shortów po 15-30 sek z Twojego materiału',
      en: '30 shorts of 15-30 sec from your footage'
    },
    price: 1200,
    currency: 'PLN',
    scope: {
      pl: '30 shortów z subtitrami + hashtags suggestions',
      en: '30 shorts with subtitles + hashtags suggestions'
    },
    isSelected: true, // Wybrany
    isAvailable: true
  },
  {
    id: 'addon-teleprompter',
    type: 'TELEPROMPTER',
    name: {
      pl: 'Prompter',
      en: 'Teleprompter'
    },
    description: {
      pl: 'Profesjonalny prompter na planie',
      en: 'Professional teleprompter on set'
    },
    price: 300,
    currency: 'PLN',
    isSelected: true, // Wybrany
    isAvailable: true
  }
];

const QA_4K_DELIVERABLES: QuoteDeliverable[] = [
  {
    id: 'del-qa-video',
    name: {
      pl: 'Gotowe wideo',
      en: 'Final video'
    },
    description: {
      pl: 'Pełne wideo Q&A zmontowane i skompresowane',
      en: 'Full Q&A video edited and compressed'
    },
    fileFormat: 'MP4',
    resolution: '4K (3840×2160)',
    duration: '2-5 min per person',
    includedInVariants: ['var-qa-a', 'var-qa-b', 'var-qa-c'],
    deliveryMethod: 'CLOUD_LINK',
    estimatedDeliveryDays: 7
  },
  {
    id: 'del-qa-thumbnail',
    name: {
      pl: 'Miniatura',
      en: 'Thumbnail'
    },
    description: {
      pl: 'Custom thumbnail do YT/LinkedIn',
      en: 'Custom thumbnail for YT/LinkedIn'
    },
    fileFormat: 'PNG',
    resolution: '1920×1080',
    includedInVariants: ['var-qa-a', 'var-qa-b', 'var-qa-c'],
    deliveryMethod: 'CLOUD_LINK',
    estimatedDeliveryDays: 7
  },
  {
    id: 'del-qa-subtitles',
    name: {
      pl: 'Napisy PL + EN',
      en: 'Subtitles PL + EN'
    },
    description: {
      pl: 'Plik SRT z napisami w dwóch językach',
      en: 'SRT file with subtitles in two languages'
    },
    fileFormat: 'SRT',
    includedInVariants: ['var-qa-b', 'var-qa-c'],
    deliveryMethod: 'CLOUD_LINK',
    estimatedDeliveryDays: 7
  },
  {
    id: 'del-qa-social',
    name: {
      pl: 'Wersja social media',
      en: 'Social media version'
    },
    description: {
      pl: 'Skrócona wersja 15-30 sek (9:16)',
      en: 'Short version 15-30 sec (9:16)'
    },
    fileFormat: 'MP4',
    resolution: '1080×1920',
    duration: '15-30 sec',
    includedInVariants: ['var-qa-b', 'var-qa-c'],
    deliveryMethod: 'CLOUD_LINK',
    estimatedDeliveryDays: 7
  },
  {
    id: 'del-qa-graphics',
    name: {
      pl: 'Custom grafiki',
      en: 'Custom graphics'
    },
    description: {
      pl: 'Animowane napisy, lower thirds, intro/outro',
      en: 'Animated titles, lower thirds, intro/outro'
    },
    fileFormat: 'Embedded in video',
    includedInVariants: ['var-qa-c'],
    deliveryMethod: 'CLOUD_LINK',
    estimatedDeliveryDays: 3
  },
  {
    id: 'del-qa-project-file',
    name: {
      pl: 'Project file',
      en: 'Project file'
    },
    description: {
      pl: 'Surowy projekt do edycji (Premiere/DaVinci)',
      en: 'Raw project for editing (Premiere/DaVinci)'
    },
    fileFormat: 'PRPROJ / DRP',
    includedInVariants: ['var-qa-c'],
    deliveryMethod: 'CLOUD_LINK',
    estimatedDeliveryDays: 3
  }
];

export const MOCK_QUOTE_QA_4K: Quote = {
  id: 'quote-001',
  clientId: 'client-123',
  brandId: 'brand-techcorp',
  projectName: 'Q&A 4K - Leadership Team',
  createdByPMId: 'pm-001',
  createdByPMName: 'Anna Wiśniewska',
  createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(), // 2 days ago
  updatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(), // 1 day ago
  
  status: 'VIEWED',
  validUntil: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(), // 5 days from now
  
  shareableToken: generateToken('001'),
  publicUrl: 'https://hitro.app/offers/qt_001_abc123def',
  
  variants: QA_4K_VARIANTS,
  defaultVariantId: 'var-qa-b', // Recommended: Standard
  
  participants: QA_4K_PARTICIPANTS,
  
  addOns: QA_4K_ADDONS,
  
  logistics: {
    locationType: 'CLIENT_LOCATION',
    locationId: 'loc-techcorp-hq',
    locationName: 'TechCorp HQ',
    locationAddress: 'ul. Marszałkowska 115, Warszawa',
    sameDay: true,
    separateDayFeePerPerson: 500,
    travelRequired: false,
    totalLogisticsCost: 0 // Same day, client location = no extra cost
  },
  
  creditsApplied: [],
  
  deliverables: QA_4K_DELIVERABLES,
  deliveryPolicy: {
    downloadWindowDays: 15,
    cloudProvider: 'Google Drive',
    fileRetentionDays: 90,
    redeliveryFee: 200,
    instructions: {
      pl: 'Pliki będą dostępne przez 15 dni od dostawy. Po tym czasie możliwa ponowna dostawa za 200 zł.',
      en: 'Files will be available for 15 days from delivery. After that, redelivery is possible for 200 PLN.'
    }
  },
  
  pricingSummary: {
    baseSubtotal: 2530, // (Gaweł 950 + Piotr 950 + Justyna 790)
    addOnsSubtotal: 1500, // (Shorts 30: 1200 + Teleprompter: 300)
    logisticsSubtotal: 0,
    creditsDiscount: 0,
    subtotal: 4030,
    vatRate: 23,
    vatAmount: 927,
    total: 4957,
    currency: 'PLN',
    lineItems: [
      {
        id: 'li-1',
        type: 'VARIANT',
        label: { pl: 'Gaweł Zawadzki - Standard (B)', en: 'Gaweł Zawadzki - Standard (B)' },
        quantity: 1,
        unitPrice: 950,
        totalPrice: 950
      },
      {
        id: 'li-2',
        type: 'VARIANT',
        label: { pl: 'Piotr Nowak - Standard (B)', en: 'Piotr Nowak - Standard (B)' },
        quantity: 1,
        unitPrice: 950,
        totalPrice: 950
      },
      {
        id: 'li-3',
        type: 'VARIANT',
        label: { pl: 'Justyna Kowalska - Podstawowy (A)', en: 'Justyna Kowalska - Basic (A)' },
        quantity: 1,
        unitPrice: 790,
        totalPrice: 790
      },
      {
        id: 'li-4',
        type: 'ADD_ON',
        label: { pl: 'Shortsy 30', en: 'Shorts Pack 30' },
        quantity: 1,
        unitPrice: 1200,
        totalPrice: 1200
      },
      {
        id: 'li-5',
        type: 'ADD_ON',
        label: { pl: 'Prompter', en: 'Teleprompter' },
        quantity: 1,
        unitPrice: 300,
        totalPrice: 300
      },
      {
        id: 'li-6',
        type: 'TAX',
        label: { pl: 'VAT 23%', en: 'VAT 23%' },
        totalPrice: 927
      }
    ]
  },
  
  selectedVariantId: 'var-qa-b',
  selectedAddOnIds: ['addon-shorts-30', 'addon-teleprompter'],
  
  viewedAt: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(), // 12h ago
  viewCount: 3,
  lastViewedAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), // 2h ago
};

// ============================================================================
// EXAMPLE 2: Podcast Session (2 people, add-ons, separate days)
// ============================================================================

export const MOCK_QUOTE_PODCAST: Quote = {
  id: 'quote-002',
  clientId: 'client-456',
  brandId: 'brand-podcastpro',
  projectName: 'Podcast Session - Season 2',
  createdByPMId: 'pm-002',
  createdByPMName: 'Michał Kowalski',
  createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
  updatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
  
  status: 'SENT',
  validUntil: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
  
  shareableToken: generateToken('002'),
  publicUrl: 'https://hitro.app/offers/qt_002_xyz789ghi',
  
  variants: [
    {
      id: 'var-pod-a',
      label: 'A',
      name: { pl: 'Audio Only', en: 'Audio Only' },
      description: { pl: 'Tylko audio, gotowe w 3 dni', en: 'Audio only, ready in 3 days' },
      pricePerPerson: 600,
      currency: 'PLN',
      deliverables: ['del-pod-audio'],
      features: {
        pl: ['Nagranie audio', 'Basic mix', 'Gotowe w 3 dni'],
        en: ['Audio recording', 'Basic mix', 'Ready in 3 days']
      },
      bestFor: { pl: 'Podcast audio-only', en: 'Audio-only podcast' },
      isAvailable: true
    },
    {
      id: 'var-pod-b',
      label: 'B',
      name: { pl: 'Audio + Video', en: 'Audio + Video' },
      description: { pl: 'Audio + wideo, gotowe w 5 dni', en: 'Audio + video, ready in 5 days' },
      pricePerPerson: 1100,
      currency: 'PLN',
      deliverables: ['del-pod-audio', 'del-pod-video'],
      features: {
        pl: ['Nagranie audio + wideo', 'Professional mix', 'Basic montaż wideo', 'Gotowe w 5 dni'],
        en: ['Audio + video recording', 'Professional mix', 'Basic video editing', 'Ready in 5 days']
      },
      bestFor: { pl: 'Podcast na YT/Spotify', en: 'Podcast on YT/Spotify' },
      isRecommended: true,
      isAvailable: true
    }
  ],
  defaultVariantId: 'var-pod-b',
  
  participants: [
    {
      id: 'part-pod-1',
      name: 'Kamil Testowy',
      role: 'Host',
      email: 'kamil@podcast.com',
      selectedVariantId: 'var-pod-b'
    },
    {
      id: 'part-pod-2',
      name: 'Ewa Gość',
      role: 'Guest',
      email: 'ewa@guest.com',
      selectedVariantId: 'var-pod-b'
    }
  ],
  
  addOns: [],
  
  logistics: {
    locationType: 'STUDIO',
    studioName: 'Studio Podcast Pro',
    studioCity: 'Warszawa',
    studioPriceRange: { min: 800, max: 1500 },
    sameDay: false, // Osobne dni!
    separateDayFeePerPerson: 500,
    travelRequired: false,
    totalLogisticsCost: 1300 // Studio 800 + separate day 500
  },
  
  creditsApplied: [
    {
      id: 'credit-1',
      type: 'FREE_SESSION',
      name: { pl: 'Gratis - kolejna sesja', en: 'Free - next session' },
      description: { pl: 'Bonus za consultant no-show', en: 'Bonus for consultant no-show' },
      value: 100, // 100% discount na jedną osobę
      appliedTo: 'part-pod-2',
      reason: 'Consultant no-show compensation',
      grantedByUserId: 'admin-001',
      grantedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString()
    }
  ],
  
  deliverables: [
    {
      id: 'del-pod-audio',
      name: { pl: 'Audio master', en: 'Audio master' },
      description: { pl: 'Zmasterowany plik audio WAV + MP3', en: 'Mastered audio WAV + MP3' },
      fileFormat: 'WAV, MP3',
      includedInVariants: ['var-pod-a', 'var-pod-b'],
      deliveryMethod: 'CLOUD_LINK',
      estimatedDeliveryDays: 3
    },
    {
      id: 'del-pod-video',
      name: { pl: 'Wideo podcast', en: 'Video podcast' },
      description: { pl: 'Zmontowane wideo 1080p', en: 'Edited video 1080p' },
      fileFormat: 'MP4',
      resolution: '1080p',
      includedInVariants: ['var-pod-b'],
      deliveryMethod: 'CLOUD_LINK',
      estimatedDeliveryDays: 5
    }
  ],
  
  deliveryPolicy: {
    downloadWindowDays: 15,
    cloudProvider: 'Dropbox',
    fileRetentionDays: 60,
    redeliveryFee: 150,
    instructions: {
      pl: 'Pliki dostępne przez 15 dni. Redelivery: 150 zł.',
      en: 'Files available for 15 days. Redelivery: 150 PLN.'
    }
  },
  
  pricingSummary: {
    baseSubtotal: 1100, // Tylko Kamil (Ewa = gratis)
    addOnsSubtotal: 0,
    logisticsSubtotal: 1300,
    creditsDiscount: -1100, // Ewa gratis
    subtotal: 2400,
    vatRate: 23,
    vatAmount: 552,
    total: 2952,
    currency: 'PLN',
    lineItems: [
      {
        id: 'li-pod-1',
        type: 'VARIANT',
        label: { pl: 'Kamil Testowy - Audio + Video (B)', en: 'Kamil Testowy - Audio + Video (B)' },
        quantity: 1,
        unitPrice: 1100,
        totalPrice: 1100
      },
      {
        id: 'li-pod-2',
        type: 'VARIANT',
        label: { pl: 'Ewa Gość - Audio + Video (B)', en: 'Ewa Gość - Audio + Video (B)' },
        quantity: 1,
        unitPrice: 1100,
        totalPrice: 1100
      },
      {
        id: 'li-pod-3',
        type: 'CREDIT',
        label: { pl: 'Gratis - kolejna sesja (Ewa)', en: 'Free - next session (Ewa)' },
        totalPrice: -1100,
        isDiscount: true
      },
      {
        id: 'li-pod-4',
        type: 'LOGISTICS',
        label: { pl: 'Studio Podcast Pro', en: 'Studio Podcast Pro' },
        quantity: 1,
        unitPrice: 800,
        totalPrice: 800
      },
      {
        id: 'li-pod-5',
        type: 'LOGISTICS',
        label: { pl: 'Osobny dzień - dopłata', en: 'Separate day - surcharge' },
        quantity: 1,
        unitPrice: 500,
        totalPrice: 500
      },
      {
        id: 'li-pod-6',
        type: 'TAX',
        label: { pl: 'VAT 23%', en: 'VAT 23%' },
        totalPrice: 552
      }
    ]
  },
  
  viewedAt: undefined,
  viewCount: 0,
};

// ============================================================================
// EXPORT ALL
// ============================================================================

export const MOCK_QUOTES: Quote[] = [
  MOCK_QUOTE_QA_4K,
  MOCK_QUOTE_PODCAST
];
